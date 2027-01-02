#!/bin/sh
# DB를 하루에 한 번 /backup에 남기고, 읽히는지 확인하고, 오래된 것은 지운다 (KEEP개만 둔다). docker-compose.yml의 backup이 부른다.
#   sh backup.sh once   지금 한 번만
umask 077
save() {
  name="navi_$(date -u +%Y%m%d_%H%M%S).dump"
  # 다 쓰고 확인한 뒤에만 제 이름을 준다. 도중에 멈춘 파일을 백업으로 착각하지 않게
  if pg_dump -Fc -f "/backup/.$name" && pg_restore --list "/backup/.$name" >/dev/null; then
    mv "/backup/.$name" "/backup/$name" && echo "백업했습니다: $name ($(wc -c < "/backup/$name")바이트)"
    ls -1 /backup/navi_*.dump | sort -r | tail -n "+$((KEEP + 1))" | while read -r old; do rm -- "$old"; done
  else
    rm -f "/backup/.$name"; echo "백업하지 못했습니다" >&2; return 1
  fi
}
[ "$1" = once ] && { save; exit; }
while true; do
  if save; then sleep 86400 & else sleep 300 & fi  # 못 했으면 5분 뒤 다시
  trap 'exit 0' TERM INT; wait $!
done
