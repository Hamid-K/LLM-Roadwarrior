#!/usr/bin/env bash
set -euo pipefail
[[ $(uname -s) == Linux && $(uname -m) == aarch64 && $(id -u) == 0 ]] || {
  echo "dev recipe must run as root inside a Linux ARM64 guest" >&2
  exit 1
}
. /etc/os-release
[[ ${ID:-} == ubuntu && ${VERSION_ID:-} == 24.04 ]] || {
  echo "dev recipe requires Ubuntu 24.04 ARM64" >&2
  exit 1
}
export DEBIAN_FRONTEND=noninteractive
export PATH=/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:/opt/bun/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export CARGO_HOME=/opt/cargo RUSTUP_HOME=/opt/rustup

ASSETS=/opt/image-assets
MANIFEST=/opt/image-manifests/dev
NVIM_ROOT=/opt/nvim
PLUGIN_ROOT=$NVIM_ROOT/plugins
mkdir -p "$MANIFEST" "$NVIM_ROOT" "$PLUGIN_ROOT" /opt/node /opt/go /opt/cargo /opt/bun
[[ $(uname -m) == aarch64 ]] || { echo "dev layer requires Ubuntu ARM64 (aarch64); found $(uname -m)" >&2; exit 1; }

# Ubuntu 24.04 ARM64 packages are preferred for compiler and native-library support.
apt-get update
apt-get install -y --no-install-recommends \
  gcc g++ clang llvm lldb clangd cmake ninja-build meson pkg-config \
  libssl-dev libffi-dev zlib1g-dev libsqlite3-dev libxml2-dev libncurses-dev \
  libreadline-dev libbz2-dev liblzma-dev libzstd-dev libtree-sitter-dev \
  shellcheck shfmt just direnv pandoc clang-format libatomic1

install -d /usr/local/bin
install -m 0755 "$ASSETS/dev-omp-linux-arm64" /usr/local/bin/omp
printf '%s\n' 'can1357/oh-my-pi v19.8.14 linux-arm64 443d295404a20375635343310c8d74aa1edb95f807e10b70ff26416da48a2432' >"$MANIFEST/omp"

# The staged official upstream ARM64 archives keep the guest independent of GitHub API access.
sha256sum -c <(printf '%s  %s\n' \
  443d295404a20375635343310c8d74aa1edb95f807e10b70ff26416da48a2432 "$ASSETS/dev-omp-linux-arm64" \
  2b7008f7f7dbf794b5d9e9a21422d629b4e46df98954b67eca1e0700c21f98b8 "$ASSETS/dev-nvim-linux-arm64-v0.13.0.tar.gz")
tar -xzf "$ASSETS/dev-nvim-linux-arm64-v0.13.0.tar.gz" -C /opt
ln -sfn /opt/nvim-linux-arm64 /opt/nvim/current
ln -sfn /opt/nvim/current/bin/nvim /usr/local/bin/nvim
printf '%s\n' 'neovim v0.13.0 linux-arm64 sha256=2b7008f7f7dbf794b5d9e9a21422d629b4e46df98954b67eca1e0700c21f98b8' >"$MANIFEST/neovim"

# Node's LTS stream is selected at provision time and its exact artifact/version is recorded.
NODE_VERSION=$(curl -fsSL https://nodejs.org/dist/index.json | jq -er '[.[] | select(.lts != false and (.version | startswith("v24.")))] | first | .version')
NODE_VERSION=${NODE_VERSION#v}
NODE_ARCHIVE="node-v${NODE_VERSION}-linux-arm64.tar.xz"
NODE_URL="https://nodejs.org/dist/v${NODE_VERSION}/${NODE_ARCHIVE}"
curl --retry 4 --retry-all-errors --retry-delay 2 -fsSL "$NODE_URL" -o "/tmp/$NODE_ARCHIVE"
tar -xJf "/tmp/$NODE_ARCHIVE" -C /opt
rm -f "/tmp/$NODE_ARCHIVE"
ln -sfn "/opt/node-v${NODE_VERSION}-linux-arm64" /opt/node/current
ln -sfn /opt/node/current/bin/node /usr/local/bin/node
ln -sfn /opt/node/current/bin/npm /usr/local/bin/npm
ln -sfn /opt/node/current/bin/npx /usr/local/bin/npx
printf 'node v%s %s\n' "$NODE_VERSION" "$NODE_URL" >"$MANIFEST/node"

# Install and verify the host-staged official Bun ARM64 release.
BUN_VERSION=1.5.0
echo '24f0230bcb70747cf48920197a22ba4e057d67636381a3a764b6a77f7062f159  '"$ASSETS/dev-bun-linux-aarch64-v1.5.0.zip" | sha256sum -c -
install -d /opt/bun/bin
unzip -oq "$ASSETS/dev-bun-linux-aarch64-v1.5.0.zip" -d /tmp/dev-bun
install -m 0755 /tmp/dev-bun/bun-linux-aarch64/bun /opt/bun/bin/bun
rm -rf /tmp/dev-bun
ln -sfn /opt/bun/bin/bun /usr/local/bin/bun
printf 'oven-sh/bun v%s linux-aarch64-baseline\n' "$BUN_VERSION" >"$MANIFEST/bun"

# Current stable Go release, selected and recorded at image build time.
GO_VERSION=$(curl -fsSL https://go.dev/dl/?mode=json | jq -er '[.[] | select(.stable == true)] | first | .version')
GO_TARBALL="${GO_VERSION}.linux-arm64.tar.gz"
curl --retry 4 --retry-all-errors --retry-delay 2 -fsSL "https://go.dev/dl/${GO_TARBALL}" -o "/tmp/$GO_TARBALL"
tar -xzf "/tmp/$GO_TARBALL" -C /opt
rm -f "/tmp/$GO_TARBALL"
ln -sfn /opt/go /opt/go-current
ln -sfn /opt/go/bin/go /usr/local/bin/go
ln -sfn /opt/go/bin/gofmt /usr/local/bin/gofmt
GOPATH=/opt/go-work /opt/go/bin/go install golang.org/x/tools/gopls@latest
ln -sfn /opt/go-work/bin/gopls /usr/local/bin/gopls
printf '%s; gopls=golang.org/x/tools/gopls@latest\n' "$GO_VERSION" >"$MANIFEST/go"

# Rust toolchains and tools live in shared, root-managed paths; user cargo cache/state remains private.
curl --retry 4 --retry-all-errors --retry-delay 2 -fsSL https://static.rust-lang.org/rustup/dist/aarch64-unknown-linux-gnu/rustup-init -o /tmp/rustup-init
chmod 0755 /tmp/rustup-init
/tmp/rustup-init -y --no-modify-path --default-toolchain stable --profile minimal --component rustfmt,clippy,rust-analyzer
rm -f /tmp/rustup-init
rustup toolchain install nightly --profile minimal --component rustfmt,clippy,rust-analyzer
rustup default stable
cargo install --locked stylua
stylua --version >"$MANIFEST/stylua"
ln -sfn /opt/cargo/bin/rust-analyzer /usr/local/bin/rust-analyzer
rustc +stable --version >"$MANIFEST/rust"
rustc +nightly --version >>"$MANIFEST/rust"
rustup component list --toolchain stable --installed >>"$MANIFEST/rust"
rustup component list --toolchain nightly --installed >>"$MANIFEST/rust"

# Resolve exact package versions once; stage the selected fast-check JS API globally.
NPM_GLOBAL=/opt/node/global
install -d "$NPM_GLOBAL"
npm config set prefix "$NPM_GLOBAL"
for package in pnpm typescript eslint prettier markdownlint-cli2 fast-check tree-sitter-cli typescript-language-server tree-sitter tree-sitter-javascript pyright; do
  version=$(npm view "$package" version)
  npm install --global --no-audit --no-fund "$package@$version"
  printf '%s@%s\n' "$package" "$version" >>"$MANIFEST/npm-global"
done
ln -sfn "$NPM_GLOBAL/bin/pnpm" /usr/local/bin/pnpm
for tool in tsc eslint prettier markdownlint-cli2 tree-sitter typescript-language-server pyright pyright-langserver; do
  ln -sfn "$NPM_GLOBAL/bin/$tool" "/usr/local/bin/$tool"
done
cat >/etc/profile.d/dev-node.sh <<'EOF'
export NODE_PATH=/opt/node/global/lib/node_modules
EOF

# Python tooling and explicit Tree-sitter Python/JavaScript bindings are shared in /opt/tools.
PIP=/opt/tools/bin/pip
"$PIP" install --disable-pip-version-check --upgrade pytest ruff mypy tree-sitter tree-sitter-python tree-sitter-javascript
"$PIP" freeze | grep -E '^(pytest|ruff|mypy|tree-sitter|tree-sitter-python|tree-sitter-javascript)==' >"$MANIFEST/python"

# Keep an offline Cargo source cache containing proptest and its dependency graph.
install -d /opt/cargo-seed
cat >/opt/cargo-seed/Cargo.toml <<'EOF'
[package]
name = "dev-offline-proptest-seed"
version = "0.1.0"
edition = "2021"

[dependencies]
proptest = "1"
EOF
cat >/opt/cargo-seed/src.rs <<'EOF'
fn main() {}
EOF
mkdir -p /opt/cargo-seed/src
mv /opt/cargo-seed/src.rs /opt/cargo-seed/src/main.rs
cargo generate-lockfile --manifest-path /opt/cargo-seed/Cargo.toml
cargo fetch --manifest-path /opt/cargo-seed/Cargo.toml
printf 'proptest offline seed; ' >"$MANIFEST/proptest"
grep -A2 '^name = "proptest"' /opt/cargo-seed/Cargo.lock | tr '\n' ' ' >>"$MANIFEST/proptest"
printf '\n' >>"$MANIFEST/proptest"

# Pin plugin source commits, install them under a root-owned shared directory, and never update at editor startup.
clone_at() {
  local repo=$1 commit=$2 name=$3 dest="$PLUGIN_ROOT/$3"
  if [[ ! -d "$dest/.git" ]]; then git clone --quiet "https://github.com/$repo.git" "$dest"; fi
  git -C "$dest" fetch --quiet --depth 1 origin "$commit"
  git -C "$dest" checkout --quiet --detach "$commit"
  printf '%s %s\n' "$repo" "$commit" >>"$MANIFEST/plugins"
}
: >"$MANIFEST/plugins"
clone_at folke/lazy.nvim bd97f99410c0297f142a22fed82620876ac78a49 lazy.nvim
clone_at nvim-treesitter/nvim-treesitter e5761b293d91875585ff3d96b60fb9d7d778d30a nvim-treesitter
clone_at neovim/nvim-lspconfig 7a253809d86cb404ca0d9047882fef8f5254350e nvim-lspconfig
clone_at saghen/blink.lib e53ebc7dbb1794c97788c85c7c6100c0403ff586 blink.lib
clone_at saghen/blink.cmp 450825b13c2a0053ce045c7401593e55343aa8db blink.cmp
clone_at nvim-telescope/telescope.nvim 1e1bab730218eaf97fce743be3f56e51075928ac telescope.nvim
clone_at nvim-lua/plenary.nvim 74b06c6c75e4eeb3108ec01852001636d85a932b plenary.nvim
clone_at lewis6991/gitsigns.nvim af9d944f1975414b5642cc189fb80af65f04d547 gitsigns.nvim
clone_at stevearc/conform.nvim d016443b1275c990cb7b278777e1129ee403191f conform.nvim
cargo build --release --manifest-path "$PLUGIN_ROOT/blink.cmp/Cargo.toml"
install -d "$NVIM_ROOT/lib"
install -m 0644 "$PLUGIN_ROOT/blink.cmp/target/release/libblink_cmp_fuzzy.so" "$NVIM_ROOT/lib/libblink_cmp_fuzzy.so"

# Build the requested native grammars into a shared parser directory; editor startup never invokes installers.
PARSER_ROOT="$NVIM_ROOT/parser"
GRAMMAR_ROOT=/opt/tree-sitter-grammars
install -d "$PARSER_ROOT" "$GRAMMAR_ROOT"
# Grammar revisions and query files must come from the same nvim-treesitter
# lock. HEAD grammars can make otherwise valid highlight patterns impossible.
nvim --headless -u NONE -i NONE --cmd "set rtp+=$PLUGIN_ROOT/nvim-treesitter" \
  -c "lua vim.fn.writefile({vim.json.encode(require('nvim-treesitter.parsers'))}, '$MANIFEST/parser-lock.json')" -c 'qa!'
: >"$MANIFEST/grammars"
for language in c cpp rust go python javascript typescript tsx java c_sharp bash solidity lua; do
  name=$language
  case "$language" in tsx) name=typescript;; c_sharp) name=c-sharp;; esac
  url=$(jq -er --arg lang "$language" '.[$lang].install_info.url' "$MANIFEST/parser-lock.json")
  revision=$(jq -er --arg lang "$language" '.[$lang].install_info.revision' "$MANIFEST/parser-lock.json")
  location=$(jq -r --arg lang "$language" '.[$lang].install_info.location // "."' "$MANIFEST/parser-lock.json")
  dest="$GRAMMAR_ROOT/$name"
  if [[ ! -d "$dest/.git" ]]; then git clone --quiet --no-checkout "$url" "$dest"; fi
  git -C "$dest" remote set-url origin "$url"
  git -C "$dest" fetch --quiet --depth 1 origin "$revision"
  git -C "$dest" checkout --quiet --detach FETCH_HEAD
  (cd "$dest/$location" && tree-sitter build --output "$PARSER_ROOT/$language.so")
  printf '%s %s %s\n' "$language" "$url" "$(git -C "$dest" rev-parse HEAD)" >>"$MANIFEST/grammars"
done
chown -R root:root /opt/nvim /opt/rustup /opt/node /opt/go /opt/bun /opt/tree-sitter-grammars
chown -R agent:agent /opt/cargo
chmod -R a+rX /opt/nvim/plugins /opt/nvim/parser /opt/rustup /opt/node /opt/go /opt/bun /opt/tools
install -d -o agent -g agent ~agent/.config/nvim ~agent/.cache/nvim ~agent/.local/state/nvim
install -m 0644 /opt/image-recipes/editor.lua ~agent/.config/nvim/init.lua
cat >"$NVIM_ROOT/lazy-lock.json" <<'EOF'
{
  "blink.lib": {"branch":"main","commit":"e53ebc7dbb1794c97788c85c7c6100c0403ff586"},
  "blink.cmp": {"branch":"main","commit":"450825b13c2a0053ce045c7401593e55343aa8db"},
  "conform.nvim": {"branch":"master","commit":"d016443b1275c990cb7b278777e1129ee403191f"},
  "gitsigns.nvim": {"branch":"main","commit":"af9d944f1975414b5642cc189fb80af65f04d547"},
  "lazy.nvim": {"branch":"stable","commit":"bd97f99410c0297f142a22fed82620876ac78a49"},
  "nvim-lspconfig": {"branch":"master","commit":"7a253809d86cb404ca0d9047882fef8f5254350e"},
  "nvim-treesitter": {"branch":"master","commit":"e5761b293d91875585ff3d96b60fb9d7d778d30a"},
  "plenary.nvim": {"branch":"master","commit":"74b06c6c75e4eeb3108ec01852001636d85a932b"},
  "telescope.nvim": {"branch":"master","commit":"1e1bab730218eaf97fce743be3f56e51075928ac"}
}
EOF
chown root:root "$NVIM_ROOT/lazy-lock.json" "$MANIFEST"/*
chmod -R a+rX "$MANIFEST"
printf 'dev layer provisioned; node=%s go=%s rust=%s\n' "$NODE_VERSION" "$GO_VERSION" "$(rustc +stable --version | awk '{print $2}')"
