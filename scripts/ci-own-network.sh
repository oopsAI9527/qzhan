#!/usr/bin/env bash
# CI 用：给「真的装一遍」单独一个网络，像一台新服务器那样 80、443 都空着。
# GitHub 的机器有时自己占着 443（例如 127.0.0.2:443 上的 outbound-proxy）：install.sh 会照规矩改用面板方式装，后面去 443 上就找不到网站。
# 机器自己的程序不去动它。Docker 改在这个网络里跑，试装也在里面：sudo ip netns exec shop <命令>
set -euo pipefail
[ "${GITHUB_ACTIONS:-}" = true ] || { echo "只在 GitHub 的机器上用：它会改 Docker 和这台机器的网络设置" >&2; exit 1; }
[ "$(id -u)" = 0 ] || { echo "请用 root 运行" >&2; exit 1; }
echo "这台机器自己占着的 80、443（没有就是空的，不影响下面）："
ss -ltnpH '( sport = :80 or sport = :443 )'

ip netns add shop
ip link add shop-out type veth peer name eth0 netns shop
ip addr add 10.213.0.1/24 dev shop-out
ip link set shop-out up
ip -n shop link set lo up
ip -n shop addr add 10.213.0.2/24 dev eth0
ip -n shop link set eth0 up
ip -n shop route add default via 10.213.0.1
sysctl -qw net.ipv4.ip_forward=1
iptables -I FORWARD -i shop-out -j ACCEPT
iptables -I FORWARD -o shop-out -j ACCEPT
iptables -t nat -A POSTROUTING -s 10.213.0.0/24 ! -o shop-out -j MASQUERADE
# 里面连不到本机的 127.0.0.53，域名直接问上游
ln -sf /run/systemd/resolve/resolv.conf /etc/resolv.conf

# PrivateMounts=no：Docker 挂的盘要让 containerd 也看得到（设了 NetworkNamespacePath 默认会分开）
mkdir -p /etc/systemd/system/docker.service.d
printf '[Service]\nNetworkNamespacePath=/run/netns/shop\nPrivateMounts=no\n' > /etc/systemd/system/docker.service.d/shop.conf
systemctl daemon-reload
if command -v docker >/dev/null; then systemctl restart docker; fi # 还没装 Docker 的，装好以后自己就在里面

ip netns exec shop curl -fsS --retry 3 -o /dev/null https://github.com
[ -z "$(ip netns exec shop ss -ltnH '( sport = :80 or sport = :443 )')" ] || { echo "单独的网络里 80、443 也有人占着" >&2; exit 1; }
echo "单独的网络好了：80、443 空着，连得到外面"
