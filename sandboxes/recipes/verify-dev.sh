#!/usr/bin/env bash
set -euo pipefail
[[ $(uname -s) == Linux && $(uname -m) == aarch64 && $(id -u) == 1000 ]] || {
  echo "dev verifier must run as the guest agent on Linux ARM64" >&2
  exit 1
}
. /etc/os-release
[[ ${ID:-} == ubuntu && ${VERSION_ID:-} == 24.04 ]] || {
  echo "dev verifier requires Ubuntu 24.04 ARM64" >&2
  exit 1
}
export HOME=~agent
export PATH="$HOME/.local/bin:/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:/opt/bun/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
export CARGO_HOME=/opt/cargo RUSTUP_HOME=/opt/rustup
export NODE_PATH=/opt/node/global/lib/node_modules

fail() { echo "FAIL: $*" >&2; exit 1; }
for command in omp nvim node npm bun go gopls rustc cargo gcc g++ clang clangd cmake ninja meson shellcheck shfmt just direnv pandoc pytest ruff mypy tree-sitter tsc eslint prettier markdownlint-cli2 typescript-language-server pyright-langserver; do
  command -v "$command" >/dev/null || fail "missing command: $command"
done
[[ $(omp --version 2>&1) == *19.8.14* ]] || fail "OMP version is not 19.8.14"
node --version
bun --version
go version
rustc +stable --version
rustc +nightly --version

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
cat >"$TMP/probe.c" <<'EOF'
#include <stdio.h>
int main(void) { puts("c-ok"); return 0; }
EOF
cat >"$TMP/probe.cpp" <<'EOF'
#include <iostream>
int main() { std::cout << "cpp-ok\n"; }
EOF
gcc "$TMP/probe.c" -o "$TMP/probe-c"
g++ "$TMP/probe.cpp" -o "$TMP/probe-cpp"
[[ $($TMP/probe-c) == c-ok ]] || fail "gcc runtime test"
[[ $($TMP/probe-cpp) == cpp-ok ]] || fail "g++ runtime test"
printf 'console.log("node-ok")\n' >"$TMP/probe.js"
[[ $(node "$TMP/probe.js") == node-ok ]] || fail "Node runtime test"
[[ $(bun "$TMP/probe.js") == node-ok ]] || fail "Bun runtime test"
cat >"$TMP/main.go" <<'EOF'
package main
import "fmt"
func main() { fmt.Println("go-ok") }
EOF
go run "$TMP/main.go" | grep -qx go-ok
cat >"$TMP/main.rs" <<'EOF'
fn main() { println!("rust-ok"); }
EOF
rustc "$TMP/main.rs" -o "$TMP/probe-rust"
[[ $($TMP/probe-rust) == rust-ok ]] || fail "Rust runtime test"

/opt/tools/bin/python - <<'PY'
import pytest, ruff, mypy, tree_sitter, tree_sitter_python, tree_sitter_javascript
assert tree_sitter.Language(tree_sitter_python.language()).abi_version > 0
assert tree_sitter.Language(tree_sitter_javascript.language()).abi_version > 0
print("python-and-tree-sitter-ok")
PY
node -e 'if (!require("fast-check")) process.exit(1); console.log("fast-check-ok")'
cat >"$TMP/proptest.rs" <<'EOF'
use proptest::strategy::{Strategy, ValueTree};
fn main() {
    let mut runner = proptest::test_runner::TestRunner::deterministic();
    let value = (0u8..=10).new_tree(&mut runner).unwrap().current();
    assert!(value <= 10);
    println!("offline-proptest-ok");
}
EOF
cat >"$TMP/proptest-Cargo.toml" <<'EOF'
[package]
name = "offline-proptest-check"
version = "0.1.0"
edition = "2021"
[dependencies]
proptest = "1"
EOF
mkdir -p "$TMP/proptest-src/src"
cp "$TMP/proptest.rs" "$TMP/proptest-src/src/main.rs"
cp "$TMP/proptest-Cargo.toml" "$TMP/proptest-src/Cargo.toml"
cargo generate-lockfile --offline --manifest-path "$TMP/proptest-src/Cargo.toml"
cargo run --quiet --offline --manifest-path "$TMP/proptest-src/Cargo.toml" | grep -Fx offline-proptest-ok

# Keep all Neovim state under the test user; offline config must load already-installed plugins.
export XDG_CONFIG_HOME="$HOME/.config"
export XDG_DATA_HOME="$HOME/.local/share"
export XDG_CACHE_HOME="$HOME/.cache"
timeout 15s nvim --headless -u "$XDG_CONFIG_HOME/nvim/init.lua" -i NONE -c 'luafile /opt/image-recipes/verify-editor.lua'

printf 'PASS: compiler/runtime, language tooling, and headless Neovim parser checks.\n'
printf 'PTY handoff: launch `nvim /workspace` as agent and confirm screen redraw, file navigation with <leader>ff, diagnostics/LSP attachment, and syntax highlighting; this script does not claim an interactive UI proof.\n'
