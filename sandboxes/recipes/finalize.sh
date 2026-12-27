#!/usr/bin/env bash
set -euo pipefail
[[ $(uname -s) == Linux && $(uname -m) == aarch64 && $(id -u) == 0 ]] || {
  echo "finalize recipe must run as root inside a Linux ARM64 guest" >&2
  exit 1
}
. /etc/os-release
[[ ${ID:-} == ubuntu && ${VERSION_ID:-} == 24.04 ]] || {
  echo "finalize recipe requires Ubuntu 24.04 ARM64" >&2
  exit 1
}
role=${1:?image name required}
install -d /opt/image-manifests
printf '%s\n' "$role" >/opt/image-manifests/image-name
printf '%s\n' "$(date -u +%FT%TZ)" >/opt/image-manifests/built-at
cp /etc/os-release /opt/image-manifests/os-release
dpkg-query -W -f='${binary:Package}\t${Version}\n' | sort >/opt/image-manifests/dpkg.tsv
/opt/tools/bin/pip freeze | sort >/opt/image-manifests/python.txt
sha256sum /opt/image-recipes/* >/opt/image-manifests/recipes.sha256
apt-get clean
rm -rf /var/lib/apt/lists/* /root/.cache /root/.npm /root/.bash_history /opt/image-assets /tmp/* /var/tmp/*
rm -f /etc/ssh/ssh_host_*key* /workspace/browser-proof.png
# Native language parsers are an installed runtime dependency, not browser state.
find ~agent/.cache -mindepth 1 -maxdepth 1 ! -name tree-sitter-language-pack -exec rm -rf {} +
install -d -o agent -g agent ~agent/.cache /workspace
printf '%s\n' "$role:packed-state-present" >/opt/image-manifests/packed-state
