#!/usr/bin/env bash
# Dựng + kiểm thử + ghép với bản mới nhất + đẩy. Nhiều cuộc cùng sửa vẫn không đè nhau.
#   bash cong-cu/day.sh "Beta: mô tả ngắn"        (chỉ beta)
#   UP=1 bash cong-cu/day.sh "1.20.0: mô tả"      (thay bản chính thức – chỉ khi cô nhắn "up")
# Trùng sửa cùng một chỗ: dừng, in tên tệp. Sửa tệp đó, `git add`, `git commit --no-edit`, chạy lại lệnh này.
set -uo pipefail
cd "$(dirname "$0")/.."
LOI() { echo "DỪNG: $*" >&2; exit 1; }
MOTA="${1:-}"; [ -n "$MOTA" ] || LOI 'thiếu mô tả: bash cong-cu/day.sh "Beta: ..."'
[ "$(git branch --show-current)" = main ] || LOI "phải ở nhánh main"
[ -f test/du-lieu/test.json ] && [ -f ban-giao/test/du-lieu/test.json ] || LOI "thiếu dữ liệu thử: giải nén claude/app/rieng-tu.b64 (xem CLAUDE.md)"
[ -d node_modules ] || npm install --silent --no-audit --no-fund || LOI "npm install"
[ -z "$(git ls-files -u)" ] || LOI "còn tệp chưa ghép xong"

# tệp do máy dựng ra: trùng thì bỏ qua, dựng lại từ mã nguồn
la_dung() { case "$1" in docs/beta/index.html|docs/gs.js|docs/may-chu.js|docs/demo*.js|docs/quan-tri.html|docs/sw.js|docs/manifest.webmanifest) return 0;; esac; return 1; }
dung() {
  python3 ban-giao/cong-cu/phat_hanh.py > /tmp/dung.log 2>&1 || { tail -20 /tmp/dung.log; LOI "dựng giao diện lỗi"; }
  grep -q '^LỖI\|^LOI' /tmp/dung.log && { grep '^LỖI\|^LOI' /tmp/dung.log; LOI "mẫu thay() không khớp"; }
  UP="${UP:-}" node cong-cu/dung.mjs > /tmp/dung2.log 2>&1 || { tail -20 /tmp/dung2.log; LOI "dung.mjs lỗi"; }
}
thu() {
  local t
  for t in test/kiem-thu*.mjs; do timeout 180 node "$t" > /tmp/thu.log 2>&1 || { grep -i 'sai' /tmp/thu.log | tail; LOI "$t không đạt"; }; tail -1 /tmp/thu.log; done
  python3 ban-giao/cong-cu/chay_test.py > /tmp/thu.log 2>&1 || python3 ban-giao/cong-cu/chay_test.py > /tmp/thu.log 2>&1 || { grep -v '^ĐẠT' /tmp/thu.log; LOI "chay_test.py không đạt"; }
  echo "chay_test: TẤT CẢ ĐẠT"
}
luu() { git add -A; git diff --cached --quiet || git commit -q -m "$1" -m "Co-Authored-By: Claude <noreply@anthropic.com>"; }

dung; luu "$MOTA"
for lan in 1 2 3 4 5 6; do
  git fetch -q origin main || LOI "không tải được bản mới nhất"
  if ! git merge-base --is-ancestor origin/main HEAD; then
    echo "Có bản mới từ cuộc khác, đang ghép:"; git log --format='  %h %s' HEAD..origin/main
    if ! git merge -q --no-edit origin/main > /tmp/ghep.log 2>&1; then
      TRUNG=""
      while IFS= read -r f; do if la_dung "$f"; then git checkout -q --theirs -- "$f" 2>/dev/null; git add -- "$f"; else TRUNG="$TRUNG $f"; fi; done < <(git -c core.quotePath=false diff --name-only --diff-filter=U)
      [ -z "$TRUNG" ] || LOI "hai cuộc sửa cùng một chỗ, tự ghép tay rồi chạy lại:$TRUNG"
      git commit -q --no-edit || LOI "không lưu được bản ghép"
    fi
    dung; luu "Dựng lại sau khi ghép"
  fi
  if [ "${UP:-}" != 1 ] && ! git diff --quiet origin/main HEAD -- docs/index.html docs/phien-ban.md; then LOI "bản chính thức bị đổi mà không có UP=1"; fi
  git diff --name-only origin/main HEAD | grep -E '(^|/)(du-lieu|ngan-hang)/|NHAT-KY' && LOI "có tệp riêng tư trong lần đẩy này"
  git diff --quiet origin/main HEAD && { echo "Không có gì mới để đẩy."; exit 0; }
  [ "${DA_THU:-}" = "$(git rev-parse HEAD)" ] || { thu; DA_THU=$(git rev-parse HEAD); }
  if git -c push.negotiate=true push -q origin main 2> /tmp/day.log; then echo "ĐÃ ĐẨY $(git log -1 --format='%h %s')"; exit 0; fi
  grep -qE 'rejected|fetch first|non-fast' /tmp/day.log || { cat /tmp/day.log; LOI "không đẩy được"; }
  echo "Có cuộc khác vừa đẩy trước, ghép lại (lần $lan)…"
done
LOI "thử 6 lần vẫn chưa đẩy được"
