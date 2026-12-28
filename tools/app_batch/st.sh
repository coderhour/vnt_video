#!/bin/bash
# st.sh <stills.mjs args…>: studio/stills.mjs with at most $ST_SLOTS (default 4) running at once on this machine (many agents share it)
cd "$(dirname "$(readlink -f "$0")")/../../studio" || exit 1
mkdir -p out/app_batch
while :; do for i in $(seq "${ST_SLOTS:-4}"); do exec 9>out/app_batch/slot$i; if flock -n 9; then nice -n 10 node stills.mjs "$@" < /dev/null; exit $?; fi; done; sleep 1; done
