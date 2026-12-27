#!/usr/bin/env bash
set -euo pipefail
[[ $(uname -s) == Linux && $(uname -m) == aarch64 && $(id -u) == 0 ]] || {
  echo "base recipe must run as root inside a Linux ARM64 guest" >&2
  exit 1
}
. /etc/os-release
[[ ${ID:-} == ubuntu && ${VERSION_ID:-} == 24.04 ]] || {
  echo "base recipe requires Ubuntu 24.04 ARM64" >&2
  exit 1
}
export DEBIAN_FRONTEND=noninteractive
ROLE=${1:?image role required}
apt-get update
apt-get -y upgrade
apt-get install -y --no-install-recommends ca-certificates curl wget git git-lfs gh openssh-client openssh-server bash zsh bash-completion vim-tiny nano tmux less htop ripgrep fd-find fzf tree bat rsync file unzip zip xz-utils zstd jq yq sqlite3 coreutils findutils procps util-linux time locales python3 python3-venv python3-pip python3-dev libssl-dev libffi-dev zlib1g-dev
if [[ "$ROLE" != internet ]]; then
  apt-get install -y --no-install-recommends build-essential pkg-config
fi
if id ubuntu >/dev/null 2>&1; then
  # The bootstrap sleep already runs as UID 1000. Replace the stock account
  # without touching that process or retaining a second login for the same UID.
  userdel --force ubuntu
  if getent group ubuntu >/dev/null; then
    groupmod -n agent ubuntu
  else
    groupadd -g 1000 agent
  fi
  useradd -m -u 1000 -g 1000 -s /bin/bash agent
elif ! id agent >/dev/null 2>&1; then
  groupadd -g 1000 agent
  useradd -m -u 1000 -g 1000 -s /bin/bash agent
fi
usermod -s /bin/bash agent
usermod -G '' agent
passwd -l agent
install -d -o agent -g agent /workspace ~agent/.cache ~agent/.config ~agent/.local/bin
install -d /opt/image-manifests /opt/image-assets /opt/image-recipes
python3 -m venv /opt/tools
/opt/tools/bin/pip install --disable-pip-version-check uv
ln -sf /opt/tools/bin/uv /usr/local/bin/uv
ln -sf /usr/bin/fdfind /usr/local/bin/fd
ln -sf /usr/bin/batcat /usr/local/bin/bat
cat >/etc/profile.d/image-path.sh <<'EOF'
export PATH="$HOME/.local/bin:/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:/opt/bun/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
export CARGO_HOME=/opt/cargo
export RUSTUP_HOME=/opt/rustup
export PLAYWRIGHT_BROWSERS_PATH=/opt/browsers
EOF
cat >>~agent/.bashrc <<'EOF'
source /etc/profile.d/image-path.sh
umask 077
EOF
cat >/etc/ssh/sshd_config.d/00-image.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AuthenticationMethods publickey
AllowUsers agent
AllowAgentForwarding no
X11Forwarding no
PermitTunnel no
GatewayPorts no
AllowTcpForwarding local
PermitEmptyPasswords no
UsePAM yes
EOF
# Every derived machine generates its own server identity when SSH is requested.
rm -f /etc/ssh/ssh_host_*key*
cat >/usr/local/sbin/image-start-ssh <<'EOF'
#!/bin/bash
set -euo pipefail
[[ $(id -u) == 0 ]] || { echo 'Run via machine exec --user root' >&2; exit 1; }
[[ -s ~agent/.ssh/authorized_keys ]] || { echo 'Install an authorized public key first' >&2; exit 1; }
install -d -m 0755 /run/sshd
ssh-keygen -A
/usr/sbin/sshd -t
exec /usr/sbin/sshd -D -e
EOF
chmod 0755 /usr/local/sbin/image-start-ssh
printf '%s\n' 'LANG=C.UTF-8' > /etc/default/locale
printf 'Ubuntu 24.04 ARM64 %s\n' "$ROLE" >/opt/image-manifests/role
chown -R agent:agent ~agent /workspace
