#!/usr/bin/env bash
set -euo pipefail
[[ $(uname -s) == Linux && $(uname -m) == aarch64 && $(id -u) == 0 ]] || {
  echo "internet recipe must run as root inside a Linux ARM64 guest" >&2
  exit 1
}
. /etc/os-release
[[ ${ID:-} == ubuntu && ${VERSION_ID:-} == 24.04 ]] || {
  echo "internet recipe requires Ubuntu 24.04 ARM64" >&2
  exit 1
}
export DEBIAN_FRONTEND=noninteractive
export PATH=/opt/tools/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export PLAYWRIGHT_BROWSERS_PATH=/opt/browsers
apt-get install -y --no-install-recommends dnsutils iproute2 iputils-ping w3m openssl neovim libcap2-bin poppler-utils libatomic1
install -d /opt/web
cd /opt/web
uv init --bare --no-workspace --python 3.12
uv add playwright httpx beautifulsoup4 trafilatura pypdf rich
.venv/bin/playwright install --with-deps chromium
install -m 0755 /opt/image-recipes/browse.py /usr/local/bin/browse
cat >/usr/local/bin/internet-entry <<'EOF'
#!/bin/bash
set -euo pipefail
umask 077
ulimit -c 0
if [[ $# == 0 ]]; then set -- bash; fi
exec setpriv --no-new-privs -- "$@"
EOF
chmod 0755 /usr/local/bin/internet-entry
cat >/usr/local/sbin/internet-init <<'EOF'
#!/bin/bash
set -euo pipefail
# SmolVM's current kernel does not expose Yama ptrace_scope.
sysctl -w kernel.dmesg_restrict=1 kernel.kptr_restrict=2 fs.suid_dumpable=0
EOF
chmod 0755 /usr/local/sbin/internet-init
install -d -o agent -g agent ~agent/.config/nvim
cat >~agent/.config/nvim/init.vim <<'EOF'
set number
set mouse=a
syntax on
filetype plugin indent on
set tabstop=4 shiftwidth=4 expandtab
EOF
chown -R agent:agent ~agent/.config
# No inbound SSH service or build headers in the browsing image.
apt-get purge -y openssh-server openssh-sftp-server python3-dev python3.12-dev libpython3-dev libpython3.12-dev libssl-dev libffi-dev zlib1g-dev
apt-get autoremove -y --purge
find /usr /opt -xdev -type f -perm /6000 -exec chmod a-s {} +
getcap -r /usr /opt 2>/dev/null | while read -r path caps; do setcap -r "$path"; done
passwd -l root
printf '%s\n' 'ubuntu-internet: non-root; no setuid/capability executables; Chromium sandbox required; private-network denial must be enforced by launch policy' >/opt/image-manifests/security-policy
cp /opt/web/uv.lock /opt/image-manifests/internet-uv.lock
