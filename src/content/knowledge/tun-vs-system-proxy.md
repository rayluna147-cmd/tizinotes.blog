---
title: "TUN模式与系统代理有什么区别？开发者、IDE 与全局接管配置全解"
description: "用大白话彻底讲透系统代理（HTTP/SOCKS5）与 TUN 虚拟网卡模式的工作层级差异，解决终端、Git、npm、Docker、Cursor/IDE 明明开了梯子却依然连接超时的问题。"
category: "knowledge"
noteId: "TN-KNOW-TUN"
keywords: ["TUN模式是什么", "系统代理是什么", "GitHub克隆慢怎么用梯子", "Cursor不走梯子怎么办"]
directAnswer: "系统代理只在应用层告诉浏览器本地有个代理端口，轻量但终端/CLI/游戏经常直接无视它；TUN 模式在系统网络层建了一张虚拟网卡，能把几乎所有软件的 TCP/UDP 流量统一接管并按规则分流，是开发者与多软件用户的终极解法。"
updatedDate: "2026-12-07"
sources:
  - "Mihomo / sing-box 官方 TUN 架构与路由文档"
schemaType: "TechArticle"
relatedLinks:
  - label: "DNS污染与Fake-IP解析"
    href: "/knowledge/dns-guide/"
  - label: "Windows梯子客户端指南"
    href: "/platform/windows/"
  - label: "AI工具网络访问指南"
    href: "/knowledge/ai-network-guide/"
---

## 为什么浏览器能秒开 Google，终端一敲 `git clone` 却卡死？

几乎每个程序员或者重度电脑用户都遇到过这个让人血压升高的瞬间：
Clash Verge Rev 右下角亮着灯，Chrome 里刷 Google、YouTube 丝般顺滑；结果切回 PowerShell 或 macOS Terminal，敲一句 `git clone https://github.com/...`、`npm install`、`pip install`，或者在 Cursor / VS Code 里点一下 AI 补全，直接给你甩回来一个 `Connection timed out` 或者 `Failed to connect to github.com port 443`。

这真不是梯子坏了，也不是节点断了——**问题出在「系统代理」和「TUN 模式」的工作方式完全不同**。

---

## 一、用大白话讲透：系统代理 vs TUN 模式

### 1. 什么是系统代理（System Proxy）？
你可以把系统代理想象成**在小区门口贴了张告示**：“各位软件注意，本机 `127.0.0.1:7897` 有个代理出口，想出国的请自觉从这里走。”
- **听话的软件**：Chrome、Edge、Safari、Firefox 等浏览器，以及部分遵守系统设置的桌面 App，看到告示就会乖乖把请求发给 `7897` 端口。
- **不看告示的软件**：Windows PowerShell、macOS 终端、Git、Python、Docker、很多基于 Electron 或原生 C++/Go 写的 CLI 工具、以及绝大多数 PC 游戏，压根不读操作系统的 HTTP 代理设置，直接头铁往公网硬冲，结果当然是超时。

### 2. 什么是 TUN 模式（虚拟网卡）？
TUN 模式不贴告示，它直接在你的操作系统底层**插了一张“虚拟网卡”**，并且修改系统路由表，把所有准备发出去的 IP 数据包（无论 TCP 还是 UDP，无论软件听不听话）全部先拦截进代理内核，再由内核按你的「规则模式（Rule）」决定：国内直连、海外走梯子。

| 对比维度 | 系统代理（System Proxy） | TUN 模式（虚拟网卡） |
| --- | --- | --- |
| **工作层级** | 应用层（HTTP / SOCKS5 端口） | 网络层（虚拟网卡驱动） |
| **接管能力** | 仅浏览器和主动读取系统代理的软件 | 几乎全部桌面软件、终端 CLI、Git、IDE、UWP 应用、游戏 |
| **UDP 协议支持** | 弱（HTTP 代理不支持 UDP） | 完整支持 TCP + UDP（语音/视频/游戏友好） |
| **权限要求** | 普通用户权限 | 需管理员权限 / 安装 Service Mode 服务模式 |
| **是否需要同时开** | **不需要**，开了 TUN 就把系统代理关掉 | 开启 TUN 后单开它自己即可 |

---

## 二、两种实用解法：什么时候开 TUN，什么时候配环境变量？

### 方案 A：一键开 TUN 模式（90% 开发者最省心的选择）
在 **Clash Verge Rev** 中的操作非常简单：
1. 点击左侧 **设置（Settings）**。
2. 找到 **服务模式（Service Mode）**，点击右侧小盾牌图标完成安装（Windows 会弹 UAC 管理员确认，Mac 会输一次开机密码）。
3. 服务模式变成绿色激活状态后，直接打开 **TUN 模式** 开关。
4. **顺手把「系统代理」关掉**，避免浏览器流量被重复处理。

开启后，你的浏览器、Cursor、VS Code、Git、npm、pip、Homebrew、Telegram 全部自动按规则分流，国内依然直连，海外自动走梯子，彻底告别各种奇奇怪怪的连接超时。

### 方案 B：不想开 TUN？给终端配临时代理环境变量
如果你因为公司内网 VPN 冲突等原因不想开 TUN，只需要在当前终端窗口里临时告诉命令行代理端口（以 Clash Verge 默认端口 `7897` 为例）：

- **macOS / Linux (zsh / bash)**：
  ```bash
  export http_proxy=http://127.0.0.1:7897
  export https_proxy=http://127.0.0.1:7897
  export all_proxy=socks5://127.0.0.1:7897
  ```
- **Windows PowerShell**：
  ```powershell
  $env:HTTP_PROXY="http://127.0.0.1:7897"
  $env:HTTPS_PROXY="http://127.0.0.1:7897"
  ```
- **单独给 Git 配代理**：
  ```bash
  git config --global http.proxy http://127.0.0.1:7897
  git config --global https.proxy http://127.0.0.1:7897
  ```
  （不需要时用 `git config --global --unset http.proxy` 取消即可。）

---

## 三、开启 TUN 模式最容易踩的 3 个坑

1. **同时开公司内网 VPN 导致断网**：如果你需要连公司 Cisco AnyConnect、EasyConnect 或企业 WireGuard 内网，**千万别和 TUN 模式同时开**，两张虚拟网卡会抢路由表。要用公司内网时，先关掉 TUN 切回「系统代理」。
2. **关闭客户端后突然上不了网**：多半是异常强制退出导致系统代理残留了 `127.0.0.1:7897`。重新打开客户端再正常点一次关闭，或者进系统网络设置手动关掉代理开关即可瞬间恢复。
3. **DNS 配合 Fake-IP 效果最好**：开 TUN 模式时，建议在客户端里保持默认的 `Fake-IP` 模式，避免本地 DNS 污染和泄漏（详见 [DNS 与 Fake-IP 原理](/knowledge/dns-guide/)）。


---

## 四、进阶排查：为什么开了 TUN 模式，某些软件还是连不上？

绝大多数时候打开 TUN 模式就能一劳永逸，但如果你遇到极少数顽固软件依然超时，按下面四条逐一排查，99% 能定位：

1. **检查是否开启了「严格路由（Strict Route）」**：在 Clash Verge Rev 的 TUN 设置里勾选 `strict-route`，可以防止部分绕过默认路由表的软件把数据包直接发给物理网卡。
2. **排查 Windows 防火墙或杀毒软件拦截**：某些国产安全软件会把虚拟网卡驱动误判为异常网络接口并拦截出站流量。建议将 Clash Verge Rev 与 Mihomo 内核目录加入 Windows Defender 排除项。
3. **WSL2（Windows Subsystem for Linux）网络互通**：Windows 11 用户在 WSL2 里如果发现走不了宿主机 TUN，只需在 `C:\Users\<用户名>\.wslconfig` 中添加 `networkingMode=mirrored` 并重启 WSL（`wsl --shutdown`），WSL2 就会直接共享宿主机的镜像网络与 TUN 分流，非常丝滑。
4. **Docker Desktop 拉镜像提速**：如果宿主机开了 TUN 后 Docker 依然拉不动海外镜像，可以在 Docker Desktop → Settings → Resources → Proxies 中手动填入 `http://host.docker.internal:7897`，立刻跑满带宽。
