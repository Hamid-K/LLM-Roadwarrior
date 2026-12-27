#!/usr/bin/env bash
set -euo pipefail
[[ $(id -u) == 0 && $(uname -sm) == 'Linux aarch64' && -d /opt/image-recipes ]]
. /etc/os-release
[[ $ID == ubuntu && $VERSION_ID == 24.04 ]]
export DEBIAN_FRONTEND=noninteractive
apt-get install -y --no-install-recommends graphviz pandoc poppler-utils python3-numpy python3-pandas python3-matplotlib python3-scipy
printf '%s\n' 'Offline document, table, graph and numerical analysis' >/opt/image-manifests/research
