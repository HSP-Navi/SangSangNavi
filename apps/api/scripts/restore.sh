#!/bin/sh
# 백업 파일로 DB를 되살린다.
#   sh scripts/restore.sh <백업 폴더>/navi_....dump           다른 이름의 DB에 풀어 보고 줄 수만 확인한다 (연습)
#   sh scripts/restore.sh <백업 폴더>/navi_....dump --apply   진짜로 바꾼다. 지금 DB는 navi_old_<시각>으로 남겨 둔다
set -eu
file="${1:-}"; [ -f "$file" ] || { sed -n 2,4p "$0"; exit 1; }
here="$(cd "$(dirname "$0")/.." && pwd)"; db=sangsang-navi-db-1; name="${DB:-navi}"; try="${name}_restore_try"
sql() { docker exec "$db" psql -U navi -d "$1" -v ON_ERROR_STOP=1 -Atqc "$2"; }
app() { [ "$name" = navi ] || return 0; docker compose --project-directory "$here" --profile full "$1" api backup; }
count="select '학생 '||(select count(*) from students)||', 과목 '||(select count(*) from courses)||', 꿀수다 '||(select count(*) from room_messages)"
clean() { docker exec "$db" dropdb -U navi --if-exists "$try" 2>/dev/null; }
clean; sql postgres "create database $try"
trap clean EXIT
docker exec -i "$db" pg_restore -U navi -d "$try" --no-owner --exit-on-error < "$file"
saved="$(sql "$try" "$count")"; now="$(sql "$name" "$count" || echo '읽을 수 없음')"  # 여기서 실패하면 멈춘다
echo "백업 파일: $saved"; echo "지금 DB : $now"
case "$saved" in *"과목 0,"*|"") echo "백업이 비어 있습니다" >&2; exit 1;; esac
if [ "${2:-}" != --apply ]; then echo "잘 풀립니다. 진짜로 바꾸려면 뒤에 --apply를 붙이세요"; exit; fi
old="${name}_old_$(date +%Y%m%d_%H%M%S)"
app stop
sql postgres "select pg_terminate_backend(pid) from pg_stat_activity where datname in ('$name', '$try') and pid <> pg_backend_pid()" >/dev/null
sql postgres "alter database $name rename to $old"; sql postgres "alter database $try rename to $name"
app start  # 백업이 옛 구조면 켜지면서 저절로 최신 구조가 된다
echo "바꿨습니다. 앞의 DB는 $old 에 있습니다"
