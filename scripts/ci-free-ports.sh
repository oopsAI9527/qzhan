#!/usr/bin/env bash
# CI 用：试装以前先看 80、443 有没有空着。GitHub 的机器偶尔一开机就有自带的 Nginx / Apache 占着，install.sh 会照规矩改用面板方式装，
# 后面的检查去 443 上找网站就找不到了。占着就写明是谁、停掉自带的；还空不出来就在这里停下，不往下装。
set -euo pipefail
[ "${GITHUB_ACTIONS:-}" = true ] || { echo "只在 GitHub 的机器上用：它会停掉 Nginx 和 Apache" >&2; exit 1; }
busy() { sudo ss -ltnpH '( sport = :80 or sport = :443 )'; }
if [ -z "$(busy)" ]; then echo "80 和 443 空着"; exit 0; fi
echo "80 或 443 已经有程序在用："
busy
sudo systemctl stop nginx apache2 2>/dev/null || true
for _ in $(seq 1 10); do
  if [ -z "$(busy)" ]; then echo "停掉了，现在空着"; exit 0; fi
  sleep 1
done
echo "80 或 443 空不出来，还占着的是：" >&2
busy >&2
exit 1
