---
title: "DNS污染、DNS泄漏与 Fake-IP 模式原理解析（Clash / sing-box 必读）"
description: "用通俗大白话讲透代理环境下的 DNS 污染与泄漏成因，彻底对比 Redir-Host 与 Fake-IP 两种解析模式，附企业内网/打印机 fake-ip-filter 避坑配置。"
category: "knowledge"
noteId: "TN-KNOW-DNS"
keywords: ["DNS污染与泄漏是什么", "Fake-IP模式是什么", "DNS问题"]
directAnswer: "开启梯子后网页首屏慢或地区识别错乱，九成和 DNS 有关。在 Clash Verge Rev 与 sing-box 中保持默认的「Fake-IP + DoH」组合，能让本地瞬间拿到虚拟 IP 并交由远程节点完成真实解析，同时做到防污染、防泄漏、降延迟。"
updatedDate: "2026-12-07"
sources:
  - "RFC 2544 与 Mihomo / sing-box 官方 DNS 模块文档"
schemaType: "TechArticle"
relatedLinks:
  - label: "TUN模式与系统代理区别"
    href: "/knowledge/tun-vs-system-proxy/"
  - label: "梯子故障排查指南"
    href: "/troubleshooting/"
---

## 为什么梯子明明连上了，网页却要白屏两秒才开始加载？

很多人以为打开网页慢全怪节点带宽不够，其实网页加载的第一步根本不是下载图片和文字，而是 **DNS 解析**——把你输入的 `github.com`、`google.com` 翻译成真实的服务器 IP 地址。

在代理环境下，DNS 最容易出两个毛病：
1. **DNS 污染**：当你直接用普通明文 UDP 53 端口去问海外域名对应的 IP 时，中间链路可能会抢答一个假的 IP 地址，导致浏览器直接连向黑洞。
2. **DNS 泄漏**：流量明明走了日本节点，但你的电脑却悄悄把 DNS 查询发给了国内本地运营商，结果海外流媒体或风控系统一看“流量来自日本、DNS 来自国内”，直接判定你用了代理，顺手给你弹个地区不可用。

---

## 一、Fake-IP 和 Redir-Host 到底有什么区别？

打开 Clash Verge Rev 或 sing-box 的配置，最常看到的两个词就是 `fake-ip` 和 `redir-host`。用大白话对比一下，一秒就懂：

| 对比维度 | Fake-IP 模式（现代默认推荐） | Redir-Host 模式（传统模式） |
| --- | --- | --- |
| **怎么工作** | 浏览器一问域名，客户端**立刻秒回**一个保留网段假 IP（`198.18.x.x`），同时把真实域名悄悄交给海外节点去解析 | 客户端先在本地通过加密 DNS（DoH/DoT）等出真实 IP，再按规则决定直连还是走代理 |
| **首屏速度** | **极快**，几乎消除本地 DNS 等待时间 | 多一次本地等待耗时 |
| **防泄漏能力** | **极强**，海外域名根本不会在本地真实解析 | 配置不当容易出现本地解析泄漏或 CDN 调度偏差 |
| **唯一缺点** | 极少数依赖真实 IP 判断的内网软件/打印机/游戏可能认不出 `198.18.x.x` | 兼容性好，传统网络工具直接看到真实 IP |

---

## 二、实用配置与排坑指南

1. **95% 的人保持默认 `Fake-IP` 就对了**：不需要手动改成 Redir-Host，现在的 Mihomo（Clash Verge Rev）和 sing-box 订阅默认配置已经把 Fake-IP 调校得很成熟。
2. **遇到公司内网、NAS、局域网打印机连不上怎么办？** 把对应的内网域名（比如 `*.lan`、`*.local`、公司内网域名）加到客户端配置的 `fake-ip-filter` 列表里，或者在公司内网时段临时切换为系统代理。
3. **怎么验证有没有 DNS 泄漏？** 连上节点后打开 `ipleak.net` 或 `browserleaks.com/dns`，如果检测到的 DNS 服务器所在地与你选的海外节点一致（或为 Cloudflare / Google 公共加密 DNS），没有出现国内本地运营商 DNS，就说明配置非常干净。


---

## 三、进阶实战：Clash Verge Rev 中一套干净稳健的 DNS 配置参考

如果你喜欢自己动手微调配置文件，或者发现默认订阅在局域网/公司内网下偶发解析慢，可以在 Clash Verge Rev 的「全局扩展覆写（Merge）」里参考下面这段标准 `Fake-IP + DoH` 配置思路：

```yaml
dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fallback:
    - https://1.1.1.1/dns-query
    - https://dns.google/dns-query
```

- **核心原理**：国内域名走加密 DoH（阿里/腾讯公共 DNS）秒出就近 CDN 节点，海外域名交给远端节点或 Cloudflare/Google DoH 解析，同时通过 `fake-ip-filter` 放行局域网设备与 Windows 网络连通性检测，既快又干净。


---

## 四、改完 DNS 配置不生效？各系统一键刷新 DNS 缓存命令

很多时候你已经在客户端里改好了 `Fake-IP` 或 `fake-ip-filter`，但浏览器依然记着刚才那个错误的旧 IP。按系统运行下面一条命令清掉本地 DNS 缓存，立刻生效：

- **Windows（PowerShell / CMD）**：
  ```powershell
  ipconfig /flushdns
  ```
- **macOS（终端）**：
  ```bash
  sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
  ```
- **Chrome / Edge 浏览器内部缓存**：在地址栏打开 `chrome://net-internals/#dns`，点击 **Clear host cache** 按钮。
