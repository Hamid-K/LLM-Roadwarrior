#!/usr/bin/env bash
set -euo pipefail
[[ $(id -u) == 1000 && $(uname -sm) == 'Linux aarch64' ]]
printf 'digraph { data -> result; }' | dot -Tsvg | grep '<svg'
[[ $(sqlite3 :memory: 'select sum(column1) from (values (17), (25));') == 42 ]]
/usr/bin/python3 - <<'PY'
import numpy as np
import pandas as pd
from scipy.stats import linregress
x = pd.Series([1, 2, 3])
assert np.isclose(linregress(x, [2, 4, 6]).slope, 2)
PY
printf 'RESEARCH_OK\n'
