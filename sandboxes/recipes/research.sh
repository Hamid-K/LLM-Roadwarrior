#!/usr/bin/env bash
# Research and reverse-engineering tool layer. Runs as root after dev.sh.
set -Eeuo pipefail
[[ $(id -u) == 0 && $(uname -sm) == "Linux aarch64" && -d /opt/image-recipes ]]
. /etc/os-release
[[ $ID == ubuntu && $VERSION_ID == 24.04 ]]
export HOME=~agent
export DEBIAN_FRONTEND=noninteractive

ASSETS=/opt/image-assets
MANIFEST=/opt/image-manifests/research.txt
mkdir -p /opt/image-manifests /opt/tools/bin /opt/tools/share
: > "$MANIFEST"
record() { printf '%-28s %s\n' "$1" "$2" | tee -a "$MANIFEST"; }
need_asset() { [[ -s "$ASSETS/$1" ]] || { echo "Missing staged asset: $ASSETS/$1" >&2; exit 1; }; }

# Ubuntu 24.04 base repositories provide these ARM64 packages. Keep separate
# groups so a missing optional repository package is diagnosable, not hidden.
apt-get update
apt-get install -y --no-install-recommends \
  openjdk-25-jdk-headless binutils binutils-x86-64-linux-gnu \
  llvm llvm-dev llvm-runtime llvm-18-tools clang clang-tools lld lldb graphviz \
  gcc-x86-64-linux-gnu g++-x86-64-linux-gnu \
  libfuzzer-18-dev libclang-rt-18-dev \
  gdb strace ltrace lcov gcovr patchelf checksec \
  nmap dnsutils iproute2 tcpdump tshark socat netcat-openbsd openssl \
  qemu-user qemu-user-static \
  cmake ninja-build make pkg-config libcapstone-dev libunicorn-dev \
  git ca-certificates xz-utils unzip zip
# Rizin and radare2 are separate requested tools, not aliases. Install both.
apt-get install -y --no-install-recommends radare2
RIZIN_VERSION=v0.9.1
git clone --depth 1 --branch "$RIZIN_VERSION" https://github.com/rizinorg/rizin.git /tmp/rizin
meson setup /tmp/rizin/build /tmp/rizin -Duse_sys_capstone=enabled -Duse_sys_magic=disabled
ninja -C /tmp/rizin/build
ninja -C /tmp/rizin/build install
ldconfig
rm -rf /tmp/rizin

# Ghidra (official release) and Zword (official prebuilt Linux/aarch64 release).
need_asset research-ghidra-12.2-public.zip
need_asset research-zword-v0.2.4-aarch64-unknown-linux-gnu.tar.gz
printf '%s  %s\n' \
  '2c2cd776db3c1f6a097ba418922378ac3649cadd5e844a6f5f088ae628a7be67' "$ASSETS/research-ghidra-12.2-public.zip" \
  '73d9cfb1f8e43dd7cb5b670102c50aa26209a4f20406b695c98caf1044e86610' "$ASSETS/research-zword-v0.2.4-aarch64-unknown-linux-gnu.tar.gz" | sha256sum -c -
mkdir -p /opt/ghidra /opt/zword
unzip -q "$ASSETS/research-ghidra-12.2-public.zip" -d /opt/ghidra
GHIDRA_DIR=$(find /opt/ghidra -mindepth 1 -maxdepth 1 -type d -name 'ghidra_*' -print -quit)
[[ -n "$GHIDRA_DIR" ]] || { echo 'Ghidra archive has no ghidra_* directory' >&2; exit 1; }
ln -sfn "$GHIDRA_DIR" /opt/ghidra/current
# Official binary distributions omit Decompiler/buildNatives.gradle. Build
# only that native component from the matching official Ghidra source tag.
GHIDRA_SOURCE=/tmp/ghidra-source
git clone --depth 1 --branch Ghidra_12.2_build https://github.com/NationalSecurityAgency/ghidra.git "$GHIDRA_SOURCE"
# Upstream's native-only Makefile avoids building the Java application.
# Its legacy Linux CPU auto-detection assumes x86; explicitly clear -m32.
mkdir -p "$GHIDRA_SOURCE/Ghidra/Features/Decompiler/src/decompile/cpp/ghi_opt" \
  "$GHIDRA_SOURCE/Ghidra/Features/Decompiler/src/decompile/cpp/sla_opt"
make -C "$GHIDRA_SOURCE/Ghidra/Features/Decompiler/src/decompile/cpp" \
  -j"$(nproc)" ARCH_TYPE= OSDIR=linux_arm_64 ghidra_opt sleigh_opt
GHIDRA_NATIVE="$GHIDRA_DIR/Ghidra/Features/Decompiler/os/linux_arm_64"
install -D -m 0755 "$GHIDRA_SOURCE/Ghidra/Features/Decompiler/src/decompile/cpp/ghidra_opt" "$GHIDRA_NATIVE/decompile"
install -D -m 0755 "$GHIDRA_SOURCE/Ghidra/Features/Decompiler/src/decompile/cpp/sleigh_opt" "$GHIDRA_NATIVE/sleigh"
rm -rf "$GHIDRA_SOURCE"
ln -sfn /opt/ghidra/current/support/analyzeHeadless /usr/local/bin/ghidra-analyzeHeadless
tar -xzf "$ASSETS/research-zword-v0.2.4-aarch64-unknown-linux-gnu.tar.gz" -C /opt/zword
ZWORD_BIN=$(find /opt/zword -type f -name zword -perm -u+x -print -quit)
ZWORD_MCP=$(find /opt/zword -type f -name zword-mcp -perm -u+x -print -quit)
[[ -n "$ZWORD_BIN" && -n "$ZWORD_MCP" ]] || { echo 'Zword release missing CLI or MCP binary' >&2; exit 1; }
ln -sfn "$ZWORD_BIN" /usr/local/bin/zword
ln -sfn "$ZWORD_MCP" /usr/local/bin/zword-mcp
record ghidra "12.2; official archive sha256 verified; JDK 25"
record ghidra-decompiler "12.2 native decompiler built from pinned official source tag Ghidra_12.2_build for linux_arm_64"
record zword "0.2.4; official aarch64 GNU/Linux release sha256 verified; CLI + MCP"

# CodeQL official ARM64 CLI. Query packs are downloaded explicitly below.
# GitHub CodeQL licensing terms apply; review before use.
need_asset research-codeql-v2.27.7-linux-arm64.zip
printf '%s  %s\n' '124892b1434a922e32f47af6a96307bf2d7d1a65cc4bc8e2e0bc832ea01b70a4' \
  "$ASSETS/research-codeql-v2.27.7-linux-arm64.zip" | sha256sum -c -
mkdir -p /opt/codeql
unzip -q "$ASSETS/research-codeql-v2.27.7-linux-arm64.zip" -d /opt/codeql
CODEQL_BIN=$(find /opt/codeql -type f -path '*/codeql/codeql' -perm -u+x -print -quit)
[[ -n "$CODEQL_BIN" ]] || { echo 'CodeQL archive does not contain executable codeql CLI' >&2; exit 1; }
ln -sfn "$(dirname "$CODEQL_BIN")" /opt/codeql/current
# Resolve directly to the real distribution, not through an intermediate
# directory symlink: extractor discovery treats the latter as a different root.
ln -sfn "$CODEQL_BIN" /usr/local/bin/codeql
# Match the eight query packs recorded in the original research image.
for spec in cpp@1.10.2 csharp@1.11.2 go@1.6.16 java@1.12.2 javascript@2.5.2 python@1.9.2 ruby@1.7.2 rust@0.1.48; do
  language=${spec%@*}
  codeql pack download --format=json "codeql/$language-queries@${spec#*@}" >"/opt/image-manifests/codeql-$language.json"
done
record codeql "2.27.7 ARM64; official CLI; resolved query/library versions in codeql-*.json; licensing terms apply"

# Source-based tools: pin exact upstream tags. Build output goes to /opt/tools.
export CARGO_HOME=${CARGO_HOME:-/opt/cargo}
export PATH="/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:/opt/bun/bin:$CARGO_HOME/bin:$PATH"
if command -v cargo >/dev/null 2>&1; then
  cargo install --locked cargo-fuzz --version 0.13.2
  record cargo-fuzz 0.13.2
else
  echo 'Rust/Cargo missing despite dev.sh prerequisite' >&2; exit 1
fi

# Python tooling in the shared venv, including binary analysis, emulation,
# fuzzing, protocol, static-analysis, and source-graph packages.
PY=/opt/tools/bin/python
UV=/opt/tools/bin/uv
[[ -x "$PY" && -x "$UV" ]] || { echo 'dev.sh /opt/tools Python + uv prerequisites missing' >&2; exit 1; }
# Keystone 0.9.2 incorrectly labels native ARM64 builds manylinux1_aarch64.
# Build it locally and use the truthful host-specific linux_aarch64 wheel tag.
"$UV" pip install --python "$PY" wheel
mkdir -p /tmp/keystone-wheel
"$PY" -m pip wheel --no-deps --no-binary keystone-engine keystone-engine==0.9.2 -w /tmp/keystone-wheel
"$PY" -m wheel tags --platform-tag linux_aarch64 --remove /tmp/keystone-wheel/keystone_engine-0.9.2-*.whl
"$UV" pip install --python "$PY" /tmp/keystone-wheel/keystone_engine-0.9.2-*.whl
rm -rf /tmp/keystone-wheel
"$UV" pip install --python "$PY" \
  'capstone==5.0.6' 'unicorn==2.1.3' \
  'lief==0.16.6' 'pyelftools==0.32' 'hypothesis==6.151.9' \
  'boofuzz==0.4.2' 'scapy==2.6.1' 'mitmproxy==12.1.2' \
  'atheris==3.0.0' 'semgrep==1.144.0' 'networkx==3.6.1' \
  'tree-sitter==0.25.2' 'tree-sitter-language-pack==1.10.9' 'trailmark==0.5.0'
record python-packages 'capstone 5.0.6; keystone-engine 0.9.2; unicorn 2.1.3; lief 0.16.6; pyelftools 0.32; hypothesis 6.151.9; boofuzz 0.4.2; scapy 2.6.1; mitmproxy 12.1.2; atheris 3.0.0; semgrep 1.144.0; networkx 3.6.1; tree-sitter 0.25.2; tree-sitter-language-pack 1.10.9; trailmark 0.5.0'
# The Python language pack downloads native parsers on first use. Materialize
# Trailmark's supported parser dependencies now so graph analysis works offline.
"$PY" - <<'PY'
import tree_sitter_language_pack as pack
languages = [
    "c", "cairo", "cpp", "csharp", "dart", "erlang", "func", "go", "graphql",
    "haskell", "java", "javascript", "kotlin", "move", "objc", "php", "proto",
    "python", "rego", "ruby", "rust", "solidity", "sway", "swift", "tact",
    "thrift", "typescript",
]
pack.download(languages)
for language in languages:
    pack.get_language(language)
import json
from pathlib import Path
Path("/opt/image-manifests/graph-parsers.json").write_text(json.dumps(languages))
print("OFFLINE_GRAPH_PARSERS_READY", pack.cache_dir())
PY

# Native fuzzing and C/C++ analysis packages. AFL++ is apt-provided; Clang's
# libFuzzer is supplied by the compiler-rt package above. honggfuzz is pinned.
apt-get install -y --no-install-recommends afl++ cppcheck clang-tidy binutils-dev libunwind-dev libclang-rt-17-dev lld-17
# pwndbg is a pinned upstream GDB extension; setup is non-interactive.
git clone --depth 1 --branch 2026.10.28 https://github.com/pwndbg/pwndbg.git /opt/pwndbg
(cd /opt/pwndbg && ./setup.sh)
cat >~agent/.gdbinit <<'EOF'
python
import os
os.environ["PWNDBG_NO_AUTOUPDATE"] = "1"
end
source /opt/pwndbg/gdbinit.py
EOF
chown agent:agent ~agent/.gdbinit
record pwndbg "2026.10.28; upstream setup; automatic dependency updates disabled"
HONGGFUZZ_VERSION=2.6
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
 git clone --depth 1 --branch "$HONGGFUZZ_VERSION" https://github.com/google/honggfuzz.git "$work/honggfuzz"
make -C "$work/honggfuzz" -j"$(nproc)"
make -C "$work/honggfuzz" install PREFIX=/usr/local
record honggfuzz "$HONGGFUZZ_VERSION; source tag"
record afl++ "$(afl-fuzz -h 2>&1 | head -n 1 || true)"
record compiler-runtimes "clang/LLVM $(clang --version | head -n 1); GCC $(gcc -dumpfullversion); ASan/UBSan via clang runtime; libFuzzer 18"
record coverage "llvm-cov $(llvm-cov --version | head -n 1); gcov $(gcov --version | head -n 1); lcov $(lcov --version | head -n 1)"
record reverse-tools "rizin $RIZIN_VERSION; radare2 $(r2 -v | head -n 1); GDB $(gdb --version | head -n 1); binutils; patchelf; checksec; Graphviz $(dot -V 2>&1)"
record networking "nmap; dnsutils; iproute2; tcpdump; tshark; mitmproxy; socat; netcat; OpenSSL"
record cross-qemu "$(x86_64-linux-gnu-gcc --version | head -n 1); $(qemu-x86_64 --version | head -n 1)"
record tree-sitter-languages "tree-sitter-language-pack 1.10.9 includes packaged language grammars"

# Make generated Python and Rust executables discoverable to login shells.
cat >/etc/profile.d/research-tools.sh <<'EOF'
export PATH="/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:/opt/bun/bin:$PATH"
EOF
chmod 0644 /etc/profile.d/research-tools.sh
# Provisioning runs as root with the agent's HOME; runtime caches must remain
# writable by the non-root workload (notably CodeQL's query compiler).
chown -R agent:agent ~agent/.codeql ~agent/.cache /opt/cargo
install -d -o agent -g agent ~agent/.omp/agent ~agent/zword/store
"$PY" - <<'PY'
import json
from pathlib import Path
home = Path.home()
config = {"mcpServers": {"zword": {
    "command": "/usr/local/bin/zword-mcp",
    "args": ["--store", str(home / "zword/store"), "--import-root", "/workspace", "--tools", "compact"],
}}}
(home / ".omp/agent/mcp.json").write_text(json.dumps(config, indent=2) + "\n")
PY
chown -R agent:agent ~agent/.omp ~agent/zword
