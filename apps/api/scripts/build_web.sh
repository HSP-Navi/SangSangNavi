#!/bin/sh
# 팀 저장소의 화면을 빌드해서 web/에 넣는다. 쓰기 전에 타입 검사와 테스트를 먼저 지난다.
#   sh scripts/build_web.sh [팀 저장소 폴더]     비우면 이 폴더가 든 저장소, 아니면 ../team-repo
set -e
here=$(cd "$(dirname "$0")/.." && pwd)
[ -f "$here/../web/package.json" ] && near=$here/../.. || near=$here/../team-repo
repo=$(cd "${1:-$near}" && pwd)
cd "$repo"
[ -d node_modules ] || npm ci
npm run typecheck
npm test
npm run build
rm -rf "$here/web.new" && cp -r dist "$here/web.new"
rm -rf "$here/web.old" && { [ ! -d "$here/web" ] || mv "$here/web" "$here/web.old"; }
mv "$here/web.new" "$here/web" && rm -rf "$here/web.old"
echo "web/에 넣었다. 올리려면: docker compose --profile full up -d --build api"
