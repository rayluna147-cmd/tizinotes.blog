---
pageKey: "platform-linux"
title: "Linux 梯子终极指南（2026）：Ubuntu/Arch 桌面GUI、systemd与终端代理"
updatedDate: "2026-12-07"
---

用 Linux 做开发、跑模型或者当主力桌面系统的朋友，几乎都在网络代理这件事上栽过跟头。Windows 和 macOS 上点一下开关就能接管全系统的体验，换到 Ubuntu、Arch Linux 或者 Fedora 上往往行不通——你可能刚在桌面 GUI 里开了「系统代理」，浏览器能顺畅打开 GitHub 和 Google 了，结果切回终端敲一句 `git clone`、`pip install` 或者 `docker pull`，照样卡死在连接超时里。

更头疼的是 Linux 生态本身的碎片化：桌面环境有 GNOME、KDE Plasma、Hyprland、i3，显示协议有 Wayland 和 X11，发行版有 Debian/Ubuntu 的 `apt`、Arch 的 `pacman`/AUR、Fedora 的 `dnf`，底层还有 `systemd-resolved` 和 `nftables`。网上很多过时的教程还在教你装早已停更删库的旧版客户端，或者让你直接 `sudo` 跑图形界面，结果把权限搞得一团糟。

这篇 2026 年实测更新的 Linux 梯子终极指南，不讲虚头巴脑的理论，直接从一线 Linux 用户的真实桌面与服务器环境出发。前半部分我们先把主流客户端选型、正版安全安装（Ubuntu/Arch/Fedora 全覆盖）、订阅导入和规则分流讲透；后半部分再深入 `systemd` 后台常驻服务、终端与 Docker/Git/包管理器代理配置，以及 TUN 模式与 DNS 排错。跟着做一遍，基本能把 Linux 下的网络环境一次配到位。

## 2026 Linux 主流梯子客户端横向对比：桌面 GUI 与纯内核怎么选？

Linux 下的梯子客户端大致分成两派：一类是带图形界面的桌面客户端，适合 Ubuntu/Fedora/KDE 这类日常主力机；另一类是不带界面的纯代理内核，靠 `systemd` 托管、用浏览器打开 Web 面板管理，适合 SSH 远程服务器、树莓派、软路由，或者用 Hyprland/Sway 这类平铺窗口管理器的极客用户。

先看一份 2026 年仍在高频维护、实测稳定的主流方案横向对比：

| 客户端 / 方案 | 底层内核 | 界面框架 | 资源占用 | TUN 模式体验 | 适用发行版与场景 | 推荐指数 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Mihomo (Clash.Meta) | Tauri (Rust + WebView) | 低（约 60–110MB） | 极佳（内置系统服务提权） | Ubuntu / Arch / Fedora 桌面主力首推 | ★★★★★ |
| **FlClash** | Mihomo (Clash.Meta) | Flutter | 中（约 90–150MB） | 良好（支持虚拟网卡） | 追求手机/电脑界面统一、Wayland 高分屏 | ★★★★☆ |
| **v2rayN (Linux 版)** | Xray / sing-box / Mihomo | Avalonia UI (.NET) | 中（约 100–160MB） | 良好（需配置权限） | 从 Windows 迁移过来的老玩家、多协议混用 | ★★★★☆ |
| **Hiddify** | sing-box | Flutter | 中（约 100–150MB） | 良好 | 偏好 sing-box 生态、新手一键开箱 | ★★★★☆ |
| **纯内核 mihomo / sing-box** | 原生二进制内核 | 无 GUI（配 Zashboard / MetaCubeXD） | 极低（15–40MB） | 极佳（原生 systemd 启动） | 无桌面服务器、VPS、Hyprland/i3 用户 | ★★★★★ |

如果你不想花时间挨个折腾，记住一个最简单的选型口诀：**有桌面环境、拿来日常办公开发，直接上 Clash Verge Rev；没桌面环境、或者你本身就习惯全键盘和命令行，直接上 `mihomo` + `systemd` + Web 面板。** 下面拆开说说每个客户端的实际体验和槽点。

### Clash Verge Rev：Linux 桌面端目前的综合天花板

自从原版 Clash for Windows 和 Clash Verge 停更后，由社区持续接棒维护的 **Clash Verge Rev** 已经成了 2026 年 Linux 桌面端无可争议的默认选择。

它最戳 Linux 用户痛点的设计有三个：
第一，底层用 Rust + Tauri 构建，不像早年基于 Electron 的客户端那样动辄吃掉五六百兆内存；在 16G 内存开满 IDE 和 Docker 容器的开发机上，多省一点内存就是实打实的流畅。
第二，内置了 **Service Mode（系统服务模式）**。在 Linux 下开 TUN 虚拟网卡模式通常需要 `root` 权限或 `CAP_NET_ADMIN` 能力，普通客户端要么每次启动弹窗要密码，要么干脆开不起来。Clash Verge Rev 可以一键把提权守护进程注册进 `systemd`，之后开关 TUN 模式丝滑无感，不需要拿 `root` 身份去裸奔整个 GUI 界面。
第三，内置了非常成熟的 **Merge（全局扩展覆写配置）** 和 **Script（JavaScript 覆写脚本）** 功能。你的梯子服务商下发的订阅规则再简陋，你也可以用本地覆写规则把国内软件源、公司内网段、GitHub 和 AI 接口精准分流，而且订阅更新时不会被冲掉。

唯一的槽点是它依赖系统的 WebKitGTK 渲染界面，在部分搭配 NVIDIA 闭源驱动的 Wayland 桌面（比如 KDE Plasma 6 或新版 GNOME）上，偶尔会出现窗口白屏或闪屏，不过加一行环境变量就能根治，下一节会给出具体解法。

### FlClash：高分屏与跨平台一致性的省心之选

如果你平时在 Android、Windows、macOS 和 Linux 之间来回切，希望每个设备上的界面逻辑完全一样，**FlClash** 是个很舒服的替代品。它基于 Flutter 开发，底层同样跑 Mihomo 内核，支持标准的 Clash/Mihomo 订阅链接。

在实际测试中，FlClash 在 Wayland 环境下对小数倍缩放（例如 125%、150% HiDPI 屏幕）的文字清晰度表现比部分 WebView 客户端更稳，不会糊成一团。它的界面走极简路线，少了很多花哨的开关，导入订阅后点开右下角开关就能用。缺点是高级覆写脚本的自由度不如 Clash Verge Rev，排查复杂分流规则时的日志查看体验也略逊一筹。

### v2rayN (Linux 版) 与 Hiddify：多内核与 sing-box 生态代表

很多刚从 Windows 转战 Ubuntu 的老用户，手里攒了一堆自建节点或者零散的 `vless://`、`hy2://` 链接，习惯了 **v2rayN** 的列表视图和批量真连接测速。2026 年的 v2rayN 已经通过 Avalonia UI 完整支持了 Linux 平台，同时兼容 Xray、sing-box 和 Mihomo 内核，导入单节点和订阅都很顺手。只是它的 UI 风格偏传统工具软件，在 GNOME 桌面上看着稍微有点出戏。

而 **Hiddify** 主打的是 `sing-box` 内核生态，对 VLESS-Reality、Hysteria2、TUIC 这类抗封锁新协议的原生兼容性非常好。如果你手里的梯子服务商专门提供了 sing-box 格式的配置文件，或者你更偏爱一键式极简交互，Hiddify 值得备一个。不过对于国内主流梯子普遍优先适配 Clash/Mihomo 规则集的现状来说，Clash Verge Rev 的规则兼容性还是更省心。

### 纯内核 mihomo / sing-box + Web 面板：极客与服务器的终极归宿

如果你的机器是 Ubuntu Server、Debian 无桌面宿主机，或者你平时用 Arch + Hyprland，根本不想在后台常驻一个图形窗口，那直接下载单个二进制可执行文件（`mihomo` 或 `sing-box`）是最干净的做法。

整个核心跑起来往往不到 30MB 内存，没有 WebKit 渲染崩坏的烦恼，也没有托盘图标消失的破事。你只需要写好一份 `systemd` 服务单元文件让它开机自启，再通过浏览器访问内置的 `Zashboard` 或 `MetaCubeXD` 面板（比如 `http://127.0.0.1:9090/ui`），切节点、看实时流量、查连接日志一样不少。这套无头（Headless）方案我们会在后半篇给出完整的 `systemd` 单元配置与自动更新脚本。

## Linux 梯子客户端正版安装与安全避坑（Ubuntu/Arch/Fedora 实操）

在 Linux 上装梯子，第一步不是急着敲命令，而是**千万别下到带毒的山寨包**。

### 第一道防线：避开山寨官网与“假 Clash”钓鱼包

2023 年底原版 Clash 删库之后，中文搜索引擎前两页冒出了大量打着「Clash 中文官网」「Clash Linux 官方下载」旗号的仿冒网站。这些站点的套路非常统一：页面做得比开源项目还精致，提供的 `.deb`、`.rpm` 或 `.AppImage` 包里却夹带了窃取 SSH 私钥、浏览器 Cookie、环境变量和加密货币钱包的恶意木马。

Linux 用户下载客户端，死守三条底线就够了：
1. **只认准 GitHub 官方仓库的 Releases 页面**，或者发行版可信社区源（如 Arch AUR 中高票且维护者透明的包）。例如 Clash Verge Rev 的官方仓库位于 `clash-verge-rev/clash-verge-rev`，Mihomo 内核位于 `MetaCubeX/mihomo`。
2. **下载后核对 SHA256 校验值**。哪怕你是通过镜像站或者朋友转发拿到的安装包，进终端跑一行 `sha256sum 文件名`，跟 GitHub Releases 页面公布的哈希值比对一下，前后几位对不上立刻删掉。
3. **坚决抵制来路不明的一键脚本**。网上有些教程让你直接执行 `curl -fsSL http://某陌生域名/install.sh | sudo bash`，这种命令等于直接把系统的 `root` 权限双手奉上。任何需要 `sudo` 跑的脚本，先下载下来 `cat` 看清楚里面到底干了什么再执行。

### Ubuntu / Debian 系安装实操（以 Clash Verge Rev 为例）

Ubuntu 22.04 / 24.04 / 26.04 LTS 以及 Debian 12/13、Linux Mint、Pop!_OS 用户，优先推荐直接下载官方 Releases 里的 **`amd64.deb`** 安装包（如果是树莓派或 ARM64 开发板，选 `arm64.deb`）。

下载到 `~/Downloads` 目录后，打开终端，**推荐用 `apt install` 而不是老旧的 `dpkg -i`**，因为 `apt` 会自动帮你把缺失的底层共享库依赖一次性补齐：

```bash
cd ~/Downloads
# 先核对一下文件完整性（将文件名替换为你实际下载的版本）
sha256sum Clash.Verge_*_amd64.deb

# 使用 apt 安装本地 deb 包，注意前面必须加 ./
sudo apt update
sudo apt install ./Clash.Verge_*_amd64.deb
```

装完之后在应用菜单里就能搜到 Clash Verge，或者在终端里直接输入 `clash-verge` 启动。

如果你因为某些原因想用免安装的 **AppImage** 版本，Ubuntu 24.04 及以上版本有个经典大坑：系统默认移除了 `libfuse2`，直接双击或终端运行 AppImage 会报错 `dlopen(): error loading libfuse.so.2`。解决方法很简单，补装 `libfuse2t64` 并给文件加上可执行权限即可：

```bash
sudo apt install libfuse2t64
chmod +x Clash.Verge_*.AppImage
./Clash.Verge_*.AppImage
```

**Ubuntu GNOME 桌面两大高频避坑：**
1. **右上角找不到托盘图标**：GNOME 默认把传统系统托盘（AppIndicator）藏起来了，关掉窗口后客户端在后台跑，你却不知道怎么把它再点出来。装上官方扩展并重启会话即可：
   ```bash
   sudo apt install gnome-shell-extension-appindicator
   ```
   装完注销重新登录，打开「扩展管理器（Extension Manager）」把 `Ubuntu AppIndicators` 或 `AppIndicator and KStatusNotifierItem Support` 开关拨开，右上角就能看到小图标了。
2. **Wayland + NVIDIA 显卡打开白屏/透明框**：这是 WebKitGTK 的 DMA-BUF 硬件渲染和 N 卡驱动打架导致的。先在终端测试加一个环境变量启动：
   ```bash
   WEBKIT_DISABLE_DMABUF_RENDERER=1 clash-verge
   ```
   如果窗口立刻恢复正常，就顺手把 `/usr/share/applications/clash-verge.desktop` 复制到 `~/.local/share/applications/`，把里面的 `Exec=` 行改成 `Exec=env WEBKIT_DISABLE_DMABUF_RENDERER=1 clash-verge %u`，以后从桌面图标点开就再也不会白屏了。

### Arch Linux / Manjaro / EndeavourOS 安装实操

Arch 系用户最爽的地方就是 AUR。但注意一个细节：AUR 里通常同时存在 `clash-verge-rev`（源码编译版）和 `clash-verge-rev-bin`（官方预编译二进制版）。**强烈建议装带 `-bin` 后缀的版本**！源码版会在你本地拉取 Rust 工具链和 Node.js 前端依赖现编，轻则吃满 CPU 跑二三十分钟，重则因为网络波动编译失败。

使用 `yay` 或 `paru` 一条命令搞定：

```bash
# 使用 yay 安装预编译版本
yay -S clash-verge-rev-bin

# 或者使用 paru
paru -S clash-verge-rev-bin
```

安装过程中 AUR 助手会问你要不要查看 `PKGBUILD`，养成好习惯按一下回车扫一眼里面的 `source=` 下载地址，确认指向的是 `github.com/clash-verge-rev/clash-verge-rev/releases` 再继续。

如果你打算走轻量级纯内核路线，Arch 官方仓库或 AUR 里可以直接装内核包：

```bash
# 安装 mihomo 内核
sudo pacman -S mihomo
# 如果你的镜像源里没有，再通过 AUR 安装
yay -S mihomo-bin
```

装完后记得检查一下 Arch 上是否启用了 `xdg-desktop-portal`，否则在 Hyprland 或 Sway 里点击导入本地文件时，文件选择弹窗可能弹不出来。

### Fedora / openSUSE 等 RPM 发行版补充说明

Fedora 40+、RHEL/Rocky Linux 或 openSUSE 用户，直接在 GitHub Releases 下载 `.rpm` 安装包，用 `dnf` 或 `zypper` 安装即可自动处理依赖：

```bash
# Fedora
sudo dnf install ./Clash.Verge-*.x86_64.rpm

# openSUSE
sudo zypper install ./Clash.Verge-*.x86_64.rpm
```

Fedora 用户要额外留意 **SELinux**。如果你在 Clash Verge Rev 里安装系统服务（Service Mode）或者开启 TUN 虚拟网卡时提示权限被拒，可以先用 `sudo ausearch -m avc -ts recent` 看看是不是 SELinux 拦住了守护进程访问内核二进制文件。如果确认是策略拦截，把 `/usr/bin/clash-verge-service` 和内核文件的安全上下文恢复默认（`sudo restorecon -Rv /usr/bin/clash-verge*`）通常就能解决，不要动不动就把整个系统的 SELinux 设成 `disabled`。

## 从零导入订阅到规则分流：Linux 桌面端保姆级配置流程

客户端装好后，手里得有一条靠谱的梯子订阅。和普通刷刷网页的用户不同，Linux 开发者对梯子的要求通常更苛刻：一是必须提供标准的 **Clash / Mihomo 托管订阅**（最好自带分流模板且支持新协议），二是线路晚高峰不能丢包（SSH 连着远端机器或 `git push` 到一半断流能把人逼疯），三是对同时在线设备数不能卡得太死（宿主机 + 手机 + 虚拟机 + 备用开发机同时在线是常态）。

### 选对支持 Mihomo/Clash 订阅的梯子服务

下面结合 TiziNotes 2026 年实测核验的六大梯子品牌，按 Linux 用户最常见的预算和使用强度做个速览，所有价格与优惠码均已核实：

- **光年梯（2026 综合第 1 名，优惠码 `GNT80`）**：Linux 开发者最省心的全能主力选择。首推年付 **89元/年（每月50G）**，轻度查文档、拉代码、用 AI 编程助手一年算下来成本极低；如果需要高频拉取 Docker 镜像或跑大模型 API，月付有 **18元/120G**、**34元/220G**、**68元/450G** 以及 **至尊130元/月** 可选。它的 Clash/Mihomo 订阅开箱即用，节点延迟稳，晚高峰 SSH 和终端代理表现非常扎实。
- **极连云（第 2 名，优惠码 `JLY888`）**：同样有高性价比年付 **96元/年（每月60G）**，而且提供了非常适合低频备用机或测试服务器的**不限时流量包 399元/600G**（流量不过期，装在闲置的 Ubuntu 小主机上随时待命很爽）；常规月付档位覆盖 **18元/100G**、**32元/200G**、**60元/500G**、**122元/1T**。
- **快狸（第 3 名，优惠码 `kl888`）**：月付梯度很细，入门 **15元/50G**、**小狸22元/100G**、**灵狸35元/250G**、**夜狸95元/500G**、**天狸180元/1T**，适合按月灵活调整流量的用户。
- **速界（第 4 名，优惠码 `sujie888`）**：主打高带宽吞吐，档位包含 **15元/50G**、**极速25元/130G**、**超速50元/260G**、**光速99元/550G**、**跃迁200元/1T**，经常下载大型开源数据集或编译依赖包的朋友可以重点看。
- **边缘节点（第 5 名，优惠码 `xk808`）**：**基础 25元/100G**，定位纯粹直接，适合当作主力之外的备用线路。
- **可信云（第 6 名，优惠码 `kxy80`）**：大流量性价比突出，涵盖 **15元/60G**、**基础25元/150G**、**标准50元/300G**、**专业100元/600G**、**旗舰200元/1.2T**，对需要大流量同步海外仓库的用户很友好。

选好服务并在官网后台拿到你的 **Clash / Mihomo 订阅链接**（通常是一串以 `https://` 开头、带 `token=` 参数的 URL）后，就可以开始正式配置了。

### 第一步：安全导入订阅并设置自动更新

打开 Clash Verge Rev，按以下顺序操作：

1. 点击左侧导航栏的 **「订阅（Profiles）」**。
2. 在顶部的输入框里粘贴你复制的 Clash 订阅链接，点击右侧的 **「导入（Import）」** 按钮。
3. 导入成功后，下方会出现一张新的配置卡片。**鼠标左键点击这张卡片选中它**（卡片左侧亮起高亮边框才算真正激活，很多新手导入完忘了点激活，结果一直跑在空配置里）。
4. 右键点击该配置卡片，选择 **「编辑信息（Edit Info）」**，把 **「更新间隔（Update Interval）」** 设为 `1440` 分钟（即每 24 小时自动静默拉取最新节点），这样服务商换 IP 或新增线路时，你完全不用手动重导。

**实操排坑：点击导入一直报错 / 超时怎么办？**
- **情况 A：订阅域名被临时阻断**。右键卡片编辑信息，或者在导入前的设置里尝试切换「使用系统代理更新」/ 更换服务商后台提供的**备用订阅域名**。实在拉不下来，可以用手机开流量把订阅链接下载成一个 `.yaml` 文件，传到 Linux 电脑上，在「订阅」页面点击「新建 -> Local（本地配置）」直接导入。
- **情况 B：提示 `invalid config` 或字段解析失败**。先检查你复制的是不是 Clash 格式的订阅链接（不要把 V2Ray 的 Base64 链接或者 Shadowrocket 链接直接往 Mihomo 里塞）。如果确认是 Clash 链接却报错，打开 Clash Verge Rev 的「设置 -> 内核」，确认当前选中的是最新版的 **Clash Meta (Mihomo)** 而不是早已过时的旧内核。

### 第二步：选对代理模式与测速节点

点击左侧的 **「代理（Proxies）」**，顶部有三个核心模式按钮：

- **规则（Rule）**：日常 99% 的时间都应该选这个。它会根据分流规则表自动判断：国内网站、局域网地址、微信/支付宝/国内软件源走 `DIRECT`（直连），GitHub、Google、StackOverflow、ChatGPT、Claude 等海外资源走代理节点。
- **全局（Global）**：所有流量无差别全部塞进代理通道。平时千万别长期开全局，否则你访问国内镜像站、公司内网、甚至刷 B 站都会绕一圈海外再回来，既白白烧流量又慢得要命。只有在排查某个冷门海外域名到底是不是没命中分流规则时，才临时切一下全局做验证。
- **直连（Direct）**：相当于只开着内核监听端口，但所有流量全部放行直连，用来快速排除“是不是梯子导致断网”的故障排查场景。

切到 **规则（Rule）** 后，展开你的主力节点组（通常叫 `PROXY`、`节点选择` 或 `手动选择`），点击右上角的**闪电图标**进行测速。

这里提醒一个新手误区：Clash Verge Rev 里测出来的延迟数字（比如 `168ms`）**不是传统的 ICMP `ping` 值**，而是通过代理节点真实访问 `http://www.gstatic.com/generate_204` 的 HTTP 往返握手耗时。所以看到香港、新加坡、日本节点显示 `120ms–250ms` 都是非常健康快速的；如果某个节点显示 `Timeout`（超时），直接跳过换下一个即可。日常写代码查资料，优先挑**香港、新加坡、日本**低延迟节点；要用 OpenAI / Claude / Gemini 等对地区有严格限制的 AI 工具时，记得选**日本、新加坡、美国或台湾**的原生解锁节点（很多梯子会在节点名里标出 AI/原生字样，或者专门分出一个 `AI` 策略组）。

### 第三步：系统代理（System Proxy）与 TUN 虚拟网卡怎么选？

回到左侧 **「设置（Settings）」** 页面，最关键的两个开关就是 **「系统代理（System Proxy）」** 和 **「TUN 模式（Tun Mode）」**。在 Linux 下，这两者的区别比 Windows 大得多：

1. **只开「系统代理」**：
   Clash Verge Rev 会调用 GNOME 的 `gsettings` 或 KDE 的 `kwriteconfig` 写入 HTTP/SOCKS5 代理地址（默认混合端口 `127.0.0.1:7897`）。
   - **优点**：零权限要求、几乎不改变系统底层路由表，开浏览器（Chrome、Firefox、Edge、Brave）立刻生效，而且绝对不会和 Docker 网桥、KVM 虚拟机或公司 VPN 冲突。
   - **缺点**：Linux 下绝大多数命令行工具（`curl`、`wget`、`git`、`apt`、`pacman`、`pip`、`npm`、`go get`）**根本不读桌面环境的系统代理设置**！它们只认终端里的环境变量（`http_proxy` / `https_proxy`）或者底层网卡路由。

2. **开启「TUN 模式」**：
   TUN 模式会在你的 Linux 系统里创建一块虚拟网卡（通常叫 `Mihomo` 或 `Meta`），通过修改系统路由表，把本机所有 TCP/UDP/ICMP 流量在内核层直接接管进来，再按规则分流。
   - **优点**：真正的“全系统接管”。不管你是浏览器、终端里的 `git`/`pip`/`cargo`，还是 Electron 应用、Telegram、Discord，甚至不支持代理设置的冷门二进制程序，只要发包出去就自动走分流规则，完全不用挨个软件配代理端口。
   - **怎么在 Clash Verge Rev 里优雅开启 TUN**：
     先别直接点 TUN 开关，先点它旁边的 **「服务模式（Service Mode）」** 图标（一个小盾牌），点击「安装（Install）」，输入一次你的 Linux 用户 `sudo` 密码。等盾牌变绿（提示服务已运行）后，再打开 **「TUN 模式」** 开关。这样以后每次开机自启，客户端都能直接接管虚拟网卡，不用再弹密码框。
   - **开启 TUN 后的一个常见小坑**：如果你开了 TUN 模式后发现浏览器打不开网页，或者 `ping` 不通任何域名，八成是 Ubuntu/Fedora 自带的 `systemd-resolved` 和 Mihomo 的内置 DNS 模块抢占了路由或解析顺序。你可以在 Clash Verge Rev 的 TUN 设置里把 **「堆栈（Stack）」** 从 `system` 切换成 `mixed` 或 `gvisor`，并勾选 **「严格路由（Strict Route）」** 和 **「自动配置 DNS（Auto Detect Interface）」**，绝大多数 Linux 发行版的 TUN 断网问题都会迎刃而解。

### 第四步：规则分流进阶——用本地覆写精准掌控开发流量

梯子服务商提供的默认订阅规则，通常是面向大众上网习惯写的。对 Linux 开发者来说，经常会遇到两个烦人的小问题：
- 明明配了清华源、阿里源，结果拉取软件包时被误判走代理，白白消耗梯子流量；
- 某些冷门的 AI API 域名、容器镜像站（如 `ghcr.io`、`quay.io`）或者公司自建的海外测试域名没被收录在规则里，结果走了直连直接超时。

**千万不要直接去改下载下来的订阅 YAML 文件**，因为只要触发自动更新，你的修改就会被清空。正确姿势是使用 Clash Verge Rev 的 **「全局扩展覆写配置（Merge）」**。

操作步骤：
1. 进入 **「订阅（Profiles）」** 页面，把目光移到最底部的 **「全局扩展覆写配置（Merge）」**（或右键你正在用的订阅 -> 扩展配置 -> 编辑）。
2. 在打开的编辑器里，填入下面的 YAML 覆写模板（注意把 `PROXY` 替换成你当前订阅里实际的主力代理组名称，比如 `节点选择` 或 `🚀 节点选择`）：

```yaml
# 合并到现有配置的规则顶部（prepend-rules 优先级最高）
prepend-rules:
  # 1. 国内主流开源镜像站强制直连，省流量且拉包满速
  - DOMAIN-SUFFIX,tuna.tsinghua.edu.cn,DIRECT
  - DOMAIN-SUFFIX,ustc.edu.cn,DIRECT
  - DOMAIN-SUFFIX,aliyun.com,DIRECT
  - DOMAIN-SUFFIX,mirrors.cloud.tencent.com,DIRECT
  - DOMAIN-SUFFIX,huaweicloud.com,DIRECT

  # 2. 本地回环与常见内网段/Docker 网桥强制直连，防止本地服务被劫持
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve

  # 3. 高频开发者基础设施与 AI 平台强制走代理
  - DOMAIN-SUFFIX,github.com,PROXY
  - DOMAIN-SUFFIX,githubusercontent.com,PROXY
  - DOMAIN-SUFFIX,githubassets.com,PROXY
  - DOMAIN-SUFFIX,docker.io,PROXY
  - DOMAIN-SUFFIX,docker.com,PROXY
  - DOMAIN-SUFFIX,ghcr.io,PROXY
  - DOMAIN-SUFFIX,huggingface.co,PROXY
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,anthropic.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,googleapis.com,PROXY
```

保存后，客户端会自动热重载配置。你可以马上点击左侧的 **「连接（Connections）」** 标签页，在顶部搜索框输入 `github` 或 `tuna`，然后去浏览器或终端访问对应网站，亲眼确认右侧的「规则（Rule）」列是不是精准命中了你刚刚写进去的 `PROXY` 或 `DIRECT`。

到这里，Linux 桌面端的图形化代理、安全避坑和精细化分流已经全部跑通。接下来在本文的后半部分，我们将进入真正硬核的 Linux 工程实战：如何在无桌面服务器上用 `systemd` 托管纯内核服务、如何给终端 Shell / `git` / `docker` / `apt` / `pacman` 配置无痛代理，以及深度排错清单。

## Linux 专属进阶调校：systemd 常驻、终端全家桶与 WSL2 实战

桌面点点鼠标能解决 80% 的上网需求，但真正让 Linux 成为生产力的，是终端、容器、SSH 和无桌面环境。下面这几套调校方案全部来自真实开发机与服务器环境，按需直接抄作业就行。

### 无桌面与服务器方案：systemd 托管纯内核 Mihomo

如果你在跑 Ubuntu Server、Debian 家庭实验室（HomeLab），或者用 Arch + Hyprland 不想挂着一个图形客户端，最优雅的方案是把 `mihomo` 编译好的二进制文件直接交给 `systemd` 托管。

第一步，去 `MetaCubeX/mihomo` 的 GitHub Releases 下载对应架构（通常是 `mihomo-linux-amd64-compatible-v*.gz` 或 `arm64`）的压缩包，解压放到系统目录：

```bash
gunzip mihomo-linux-amd64-*.gz
sudo mv mihomo-linux-amd64-* /usr/local/bin/mihomo
sudo chmod +x /usr/local/bin/mihomo

# 准备配置目录并拉取你的梯子订阅文件
sudo mkdir -p /etc/mihomo
sudo curl -fsSL "你的Clash订阅链接" -o /etc/mihomo/config.yaml
```

第二步，给内核授予创建 TUN 网卡和绑定特权端口的能力（这样就不需要整个进程以 `root` 身份裸奔，安全得多）：

```bash
sudo setcap cap_net_admin,cap_net_bind_service=+eip /usr/local/bin/mihomo
```

第三步，新建 `systemd` 服务文件 `/etc/systemd/system/mihomo.service`：

```ini
[Unit]
Description=Mihomo Daemon, Another Clash Kernel.
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_RAW CAP_NET_BIND_SERVICE
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_RAW CAP_NET_BIND_SERVICE
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target
```

第四步，重载并设置开机自启，顺手看一眼运行日志确认没有报错：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo journalctl -u mihomo -n 30 --no-pager
```

想在浏览器里可视化切节点、看流量曲线？只要在 `/etc/mihomo/config.yaml` 里确保有 `external-controller: 127.0.0.1:9090`（服务器远程管理可配 SSH 端口转发 `ssh -L 9090:127.0.0.1:9090 user@server`，千万别把 `9090` 端口直接暴露在公网且不设 `secret`），然后打开本地或托管的 `Zashboard` / `MetaCubeXD` 面板连上去即可。需要定期同步订阅节点的话，写一个每周执行一次的 `cron` 或 `systemd timer` 拉取新配置并 `systemctl reload mihomo` 就彻底免维护了。

### 终端 Shell、Git、Docker 与包管理器代理全打通

如果你平时不想开 TUN 模式（比如要同时挂公司的 WireGuard / OpenVPN，或者怕路由表和容器网桥打架），只开系统代理（假设混合端口是 Clash Verge Rev 默认的 `7897`），那下面这几处配置一定要顺手做完。

**1. Bash / Zsh 终端一键开关函数**

不要把 `export http_proxy=...` 死写死在 `~/.bashrc` 里，否则一旦你关了梯子客户端，连本机的 `localhost` 接口都会报错。最顺手的做法是在 `~/.bashrc` 或 `~/.zshrc` 末尾加一对开关函数：

```bash
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5h://127.0.0.1:7897"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
  export NO_PROXY="$no_proxy"
  echo "终端代理已开启 (127.0.0.1:7897)"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "终端代理已关闭"
}
```

这里有两个老手才知道的细节：一是 `all_proxy` 优先写 `socks5h://` 而不是 `socks5://`，多出来的那个 `h` 代表把域名解析也交给代理端完成，避免本地 DNS 污染；二是 `no_proxy` 必须把内网段和回环地址排除掉，不然你本地调试 `curl http://127.0.0.1:8000` 也会被绕进梯子里。

**2. Git 单独走代理（HTTPS 与 SSH 协议）**

如果只想让 GitHub 走代理而不影响国内的 Gitee 或公司内网 GitLab，直接给 Git 写按域名生效的配置：

```bash
# 仅针对 github.com 的 HTTPS 仓库走代理
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```

如果你习惯用 `git@github.com:user/repo.git` 走 SSH 协议推代码，在 `~/.ssh/config` 里加上这段（需提前安装 `netcat-openbsd`，Ubuntu 用 `sudo apt install netcat-openbsd`）：

```sshconfig
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X connect -x 127.0.0.1:7897 %h %p
```

用 `ssh -T git@github.com` 测一下，看到 `Hi xxx! You've successfully authenticated` 就稳了。

**3. Docker 守护进程拉取镜像代理**

很多新手踩过这个坑：终端里明明执行了 `proxy_on`，结果敲 `docker pull` 还是纹丝不动。原因是 `docker pull` 的真正执行者是后台的 `dockerd` 守护进程，它根本不读你当前终端的环境变量！正确配置方式是给 `docker.service` 建一个 `systemd` 覆盖文件：

```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf <<EOF
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,docker-registry.internal"
EOF

sudo systemctl daemon-reload
sudo systemctl restart docker
```

重启后跑一句 `docker info | grep -i proxy` 确认生效，拉取 Docker Hub 和 `ghcr.io` 镜像瞬间满速。

**4. `apt` / `pacman` 包管理器临时走代理**

系统级包管理器用 `sudo` 执行时默认会剥离当前用户的环境变量。遇到需要拉取 PPA 或海外软件源时，用 `-E` 保留环境变量或者单次传参即可：

```bash
# Ubuntu/Debian 临时走代理更新
sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7897/" -o Acquire::https::Proxy="http://127.0.0.1:7897/" update

# Arch Linux 保留当前终端代理变量执行 pacman
sudo -E pacman -Syu
```

### WSL2（Windows 子系统 Linux）网络代理的正确打开方式

在 Windows 11 上用 WSL2 跑 Ubuntu/Arch 开发的人非常多，以前配 WSL2 代理要查虚拟网卡 IP、改防火墙、设 `Allow LAN`，烦得要命。到 2026 年，只要你的 Windows 11 更新到了 23H2 及以上版本，**强烈建议直接开启 WSL2 的镜像网络模式（Mirrored Networking）**。

在 Windows 的用户目录（`C:\Users\你的用户名\.wslconfig`）里新建或编辑文件，写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

然后打开 Windows PowerShell 执行 `wsl --shutdown` 彻底重启一次 WSL。再次进入 Ubuntu 子系统后，你会发现两大质变：
1. WSL2 直接和 Windows 宿主机共享 `127.0.0.1` 回环地址，你在 Windows 上开的 Clash Verge Rev（监听 `127.0.0.1:7897`），在 WSL2 里直接就能用 `127.0.0.1:7897` 访问，而且 `autoProxy=true` 会自动同步 Windows 的系统代理环境变量到 WSL2 里。
2. 如果你在 Windows 端直接开启了 TUN 模式，镜像网络下的 WSL2 流量也能顺畅接管，彻底告别老旧 NAT 模式下重启一次电脑宿主机 IP 就变一次的折磨。

### 笔记本休眠唤醒断流、防杀后台与电池保活调校

用 ThinkPad、MacBook 改装 Linux 或轻薄本跑 Ubuntu/Arch 的朋友，常会遇到合上盖子休眠（Suspend）半小时再打开，网页全打不开、必须手动重启梯子客户端的尴尬。这通常是因为笔记本进入睡眠后，内核销毁或挂起了物理网卡的路由表，但 `mihomo` 的 TUN 虚拟网卡还抓着旧路由和失效的长连接不放。

解决笔记本保活和省电，建议做三处微调：
1. **配置休眠唤醒自动重载钩子**：如果你跑的是 `systemd` 托管的 `mihomo`，在 `/usr/lib/systemd/system-sleep/mihomo-resume.sh` 里加一个 5 行小脚本并 `chmod +x`：
   ```bash
   #!/bin/sh
   if [ "$1" = "post" ]; then
     systemctl reload-or-restart mihomo
   fi
   ```
   每次合盖唤醒后自动刷新路由和连接池，秒连无感知。桌面版 Clash Verge Rev 则建议在设置中关闭不必要的后台高频自动测速（把健康检查间隔拉长到 600 秒以上），既省电又避免唤醒瞬间疯狂发包。
2. **防止 OOM Killer 误杀代理进程**：在 8G/16G 内存跑大型编译（比如编译 Rust 或 Chromium）时，Linux 的 `systemd-oomd` 可能会顺手把后台代理杀掉。在 `mihomo.service` 的 `[Service]` 段加上 `OOMScoreAdjust=-500`，把它的存活优先级调高，编译吃满内存也不会断网。
3. **调低日志级别减少磁盘唤醒**：日常用稳定之后，把内核配置里的 `log-level` 从 `info` 或 `debug` 改成 `warning` 或 `error`，能明显减少 SSD 写入和 CPU 唤醒次数，对笔记本续航很友好。

### 高级网络与安全加固：防 DNS 泄漏与局域网设备共享（Allow LAN）

对于同时养着树莓派、NAS、测试手机或者 KVM 虚拟机的 Linux 用户，把主力 Linux 机器当作局域网内的“透明代理网关”或者共享代理端口，能省掉给每台设备单独装客户端的麻烦。

先说最稳妥的**局域网端口共享（Allow LAN）**：在 Clash Verge Rev 的设置里打开「允许局域网连接（Allow LAN）」，记下你这台 Linux 主机的局域网 IP（用 `ip -4 addr show` 查看，比如 `192.168.1.50`）以及混合端口 `7897`。别忘了 Linux 的防火墙默认会拦住外部入站连接，所以务必放行同网段访问，切忌直接对全网放开：

```bash
# Ubuntu / Debian (UFW) 仅放行局域网 192.168.1.0/24 访问 7897 端口
sudo ufw allow from 192.168.1.0/24 to any port 7897 proto tcp

# Fedora / RHEL (firewalld) 使用 rich rule 限制来源网段
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port protocol="tcp" port="7897" accept'
sudo firewall-cmd --reload
```

配置好以后，局域网里的 Switch、Apple TV、测试机或者虚拟机只要把 HTTP 代理指向 `192.168.1.50:7897`，就能直接蹭你 Linux 主机的分流规则上网。

再说 Linux 桌面经常被忽略的 **DNS 泄漏排查**。哪怕你开了代理，如果系统把海外域名的 DNS 请求还是发给了本地宽带运营商的 `223.5.5.5` 或 `114.114.114.114`，不仅可能拿到被污染的假 IP，还会暴露你的真实访问记录。排查方法非常简单：开启代理后访问 `browserleaks.com/dns`，如果结果列表里出现了国内宽带运营商的 DNS 服务器，说明你的配置存在 DNS 泄漏。在 Mihomo 内核中，建议在全局覆写配置（Merge）里启用 `enhanced-mode: fake-ip`，并把 `nameserver` 设为加密的 DoH（如 `https://dns.alidns.com/dns-query` 负责国内解析），把 `fallback` 或 `proxy-server-nameserver` 设为海外加密 DNS（如 `https://1.1.1.1/dns-query` 或 `https://dns.google/dns-query`），再开启 `respect-rules: true`。这样国内域名就近拿到最优 CDN 节点，海外域名全链路加密解析，既快又干净。

## Linux 下 AI 工具与 4K 流媒体专项适配

现在大家在 Linux 上挂梯子，一半时间是写代码查文档，另一半时间就是跑各种 AI 编程工具，以及摸鱼看 4K YouTube / Netflix。这两类场景对节点和规则的要求完全不同。

### AI 编程与大模型 API：避开地区封锁与 403 报错

如果你在 Linux 上用 **Claude Code**、**Cursor**、**Windsurf**、**GitHub Copilot**，或者写 Python 脚本调 OpenAI / Anthropic / Google Gemini API，最常碰到的报错不是连不上，而是 `403 Forbidden`、`451 Unavailable For Legal Reasons` 或 `Unsupported country/region`。

原因很直接：**你当前选了香港节点**。香港节点虽然物理延迟最低（30–50ms），但几乎被所有主流海外 AI 厂商拉入了地区黑名单。

最省心的做法是在 Clash Verge Rev 里做**分流隔离**：
- 日常 GitHub、Google、Docker 拉取依然走你的主力低延迟节点（香港/新加坡/日本）；
- 专门建一个名为 `AI` 的策略组，把 `openai.com`、`chatgpt.com`、`anthropic.com`、`claude.ai`、`generativelanguage.googleapis.com`、`cursor.sh`、`api2.cursor.sh` 等域名全部指向这个 `AI` 组，并把 `AI` 组固定锁在**日本、新加坡、台湾或美国原生解锁节点**上。

另外，在终端里跑 Hugging Face 下载几十 GB 的开源大模型权重时，建议配合环境变量走国内镜像或者开启高速并发拉取：如果必须直连海外源下载，记得选带宽上限高、支持 Hysteria2 或高速中转的线路，同时终端确认 `https_proxy` 已生效，否则 Python 的 `requests` 和 `huggingface_hub` 会直接超时中断。

### Linux 桌面 4K 流媒体播放：解锁、硬件解码与低卡顿

在 Ubuntu/Arch 的 Chrome 或 Firefox 里看 YouTube 4K60fps、Netflix 或 Disney+，光有好梯子还不够，Linux 桌面还有两道坎：

1. **开启浏览器视频硬解，别让 CPU 软解风扇起飞**：Linux 版 Chrome/Chromium 默认经常关闭硬件视频解码。在地址栏打开 `chrome://gpu`，检查 `Video Decode` 是不是 `Hardware accelerated`。如果不是，Intel/AMD 核显用户需要装好 `vainfo` 和对应驱动（如 `intel-media-va-driver` 或 `mesa-va-drivers`），启动参数加上 `--enable-features=VaapiVideoDecodeLinuxGL`，看 4K 视频 CPU 占用能从 80% 直接掉到 10% 以下。
2. **协议与节点选择**：看 4K 视频拖动进度条最吃 UDP 吞吐和首包响应。2026 年主流优质梯子普遍已经部署了 **Hysteria2** 或 **VLESS-Reality** 节点，在 Clash Verge Rev 里优先挑标注了流媒体解锁的日本、新加坡、台湾或香港节点，配合 Rule 模式，基本能做到秒开 4K 不缓冲。同时在浏览器扩展里顺手关掉 WebRTC 真实 IP 泄露，防止流媒体平台误判你的归属地。

## 2026 TiziNotes 六大核验品牌 Linux 场景选购建议

前文列过 2026 年 TiziNotes 实测核验的六大梯子品牌，这里直接按 Linux 用户的真实使用画像，给出不废话的对应选购建议（以下价格与优惠码均为 2026 核验实价，下单时记得填优惠码省一笔）：

| 场景画像 | 首选推荐品牌与套餐 | 优惠码 | 核心推荐理由 |
| :--- | :--- | :--- | :--- |
| **日常主力开发机 / 轻中度刚需** | **光年梯（第1名）**：首推 **89元/年（每月50G）**；重度选月付 **18元/120G** / **34元/220G** / **68元/450G** / **至尊130元/月** | `GNT80` | 综合稳定性第一，Clash/Mihomo 规则模板规范，晚高峰 SSH、Git 和 AI 工具稳如老狗，年付门槛低到几乎无压力。 |
| **闲置服务器 / 备用测试机 / 极客长跑** | **极连云（第2名）**：首推 **96元/年（每月60G）** 或 **不限时 399元/600G**；月付 **18元/100G** / **32元/200G** / **60元/500G** / **122元/1T** | `JLY888` | 不限时流量包是服务器和备用机的绝配，几个月不动流量也不会清零，需要跑更新或拉镜像时随时顶上。 |
| **按月灵活调整 / 阶梯试水** | **快狸（第3名）**：**15元/50G**、**小狸22元/100G**、**灵狸35元/250G**、**夜狸95元/500G**、**天狸180元/1T** | `kl888` | 月付档位划分细腻，这个月只看文档买入门，下个月要狂拉依赖和数据集直接升档，不浪费预算。 |
| **高频大文件 / 镜像与数据集吞吐** | **速界（第4名）**：**15元/50G**、**极速25元/130G**、**超速50元/260G**、**光速99元/550G**、**跃迁200元/1T** | `sujie888` | 带宽余量足，拉取大型 Docker 镜像、Hugging Face 权重或同步 AOSP 源码时峰值速度表现亮眼。 |
| **第二条容灾备份线路** | **边缘节点（第5名）**：**基础 25元/100G** | `xk808` | 套餐结构简单干脆，适合做主力梯子之外的备用订阅，防止单一线路临时波动耽误交付。 |
| **超大流量重度消耗（1T 级）** | **可信云（第6名）**：**15元/60G**、**基础25元/150G**、**标准50元/300G**、**专业100元/600G**、**旗舰200元/1.2T** | `kxy80` | 同价位给的流量包非常实在，旗舰档直接给到 1.2T，适合经常跑多容器同步或高码率 4K 流媒体的用户。 |

给 Linux 重度用户一条过来人的忠告：**如果你靠这台电脑吃饭，最好采取「一主一备」策略**——主力买一个像**光年梯 89元/年（每月50G）**或者月付套餐日常挂着，再配一个**极连云 不限时 399元/600G**或入门月付放进 Clash Verge Rev 的订阅列表里当备胎。哪怕某天遇到极端网络波动或某家节点维护，点一下切换卡片 3 秒钟就能恢复工作，完全不耽误赶工期。

## Linux 梯子常见故障排查速查表

遇到连不上网或者局部抽风，先别急着重装系统，按下面这张排查表对号入座，90% 的问题两分钟内都能定位：

| 故障现象 | 常见根因 | 快速排查与解决命令 / 操作 |
| :--- | :--- | :--- |
| **浏览器能上外网，但终端 `curl`/`git`/`pip` 全超时** | 只开了桌面「系统代理」，命令行工具不读桌面代理设置 | 开启 TUN 模式，或在终端执行前文配置的 `proxy_on` 导出 `http_proxy` 环境变量 |
| **开启 TUN 模式后所有网页打不开，提示 DNS 解析失败** | `systemd-resolved` 与 Mihomo 内置 DNS 抢占或栈不兼容 | 将 TUN 的 `stack` 改为 `mixed` 或 `gvisor`，勾选 `Auto Detect Interface`；执行 `resolvectl status` 检查 DNS 指向 |
| **开启 TUN 后 Docker 容器内全部断网** | TUN 路由接管了 `docker0` 网桥（`172.17.0.0/16`）的流量 | 在覆写规则顶部加 `IP-CIDR,172.16.0.0/12,DIRECT,no-resolve`，或在 TUN 设置的 `route-exclude-address` 中排除 `172.17.0.0/16` |
| **Ubuntu 24.04+ 双击 AppImage 没反应或报 `libfuse.so.2` 缺失** | 新版 Ubuntu 默认移除了 FUSE 2 运行库 | 终端运行 `sudo apt install libfuse2t64` 并 `chmod +x` 赋权，或改用 `.deb` 包安装 |
| **Wayland + NVIDIA 显卡打开客户端白屏/黑框** | WebKitGTK 的 DMA-BUF 渲染与 N 卡驱动冲突 | 使用 `WEBKIT_DISABLE_DMABUF_RENDERER=1 clash-verge` 启动，并写入 `.desktop` 文件 |
| **笔记本休眠唤醒后断网，必须重启客户端** | 唤醒后底层路由重置，TUN 虚拟网卡连接池僵死 | 桌面端手动重开 TUN 开关；`systemd` 用户添加 `/usr/lib/systemd/system-sleep/` 唤醒重载脚本 |
| **WSL2 连不上 Windows 宿主机上的代理端口** | 传统 NAT 模式下 Windows 防火墙拦截了来自 vEthernet 的入站连接 | Windows 11 直接在 `.wslconfig` 启用 `networkingMode=mirrored` 镜像网络并 `wsl --shutdown` 重启 |
| **导入订阅报 `x509: certificate signed by unknown authority` 或时间错误** | Linux 系统时间偏差过大（双系统常见）或缺少根证书 | 执行 `sudo timedatectl set-ntp true` 校准时间；Debian/Ubuntu 补装 `sudo apt install ca-certificates` |

## 高频问题解答（FAQ）

### 1. 我装的是双系统（Windows + Ubuntu），能不能共用同一个梯子订阅？

完全可以。梯子订阅链接本质上是一份节点配置清单，只要你的套餐没有把同时在线设备数限制死在 1 台，你在 Windows 和 Ubuntu 里导入同一条订阅链接完全没问题（双系统同一时间也只跑一个系统，压根不算多设备并发）。需要注意的反而是双系统切换后偶尔会导致 Ubuntu 系统时钟差 8 小时，触发 TLS 握手失败——在 Ubuntu 终端跑一句 `sudo timedatectl set-local-rtc 1 --adjust-system-clock` 统一时间标准就能根治。

### 2. 开启 TUN 模式后，访问公司内网或本地 SSH（192.168.x.x）变慢甚至连不上怎么办？

这是典型的内网路由被 TUN 误劫持。在 Clash Verge Rev 的「全局扩展覆写配置（Merge）」里，确保 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 以及你公司内网专属域名后缀（例如 `DOMAIN-SUFFIX,corp.example.com,DIRECT`）放在 `prepend-rules` 的最顶部。如果依然走代理，检查 TUN 设置里的 `fake-ip-filter`，把你的内网域名加进跳过列表，避免内核给内网域名分配 `198.18.x.x` 的假 IP。

### 3. Linux 下用 Clash Verge Rev 和用纯命令行 Mihomo，速度上有差别吗？

底层跑的是同一个 Mihomo (Clash.Meta) 内核，转发吞吐和网络延迟几乎没有差别。两者的区别只在于**资源占用和交互方式**：Clash Verge Rev 多了一个 Tauri 界面外壳，多占大概 50–80MB 内存，换来的是点鼠标切节点、可视化看日志、一键装 Service Mode 的便利；纯内核方案内存占用能压到 20–30MB，更适合内存紧张的小主机、VPS 或无桌面服务器。

### 4. 我已经装了 Clash Verge Rev，但终端里用 `sudo apt update` 还是走直连，为什么？

两个原因：第一，如果你没开 TUN 模式，只开了系统代理，`apt` 本身不认 GNOME/KDE 的桌面代理；第二，即使你在当前终端里执行了 `export http_proxy=...`，一旦前面加上 `sudo`，Linux 出于安全机制默认会清空大部分环境变量。解决方法要么开 TUN 模式，要么用前文提到的 `sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7897/" update`，或者直接把国内清华/中科大镜像源配好直连，下载速度其实比走海外代理还快。

### 5. 为什么用 `ping google.com` 延迟只有 1ms，或者干脆 ping 不通，但浏览器能正常打开？

如果你开启了 TUN 模式且 DNS 模式是默认的 `fake-ip`，`ping google.com` 时系统拿到的 IP 是 `198.18.0.x` 这种本机虚拟假 IP，回复的 `1ms` 只是你电脑自己回给自己的，并不代表真实网速！而如果你只开了系统代理（没开 TUN），`ping` 走的是 ICMP 协议，根本不走 HTTP/SOCKS5 代理端口，所以 `ping` 不通是完全正常的。在 Linux 终端里想真正测试代理通不通，应该用 `curl -I https://www.google.com` 或者 `curl -x http://127.0.0.1:7897 https://api.ip.sb/ip`。

### 6. 在 Linux 服务器上跑纯内核梯子，怎么防止 9090 控制面板被别人扫描控制？

千万不要在有公网 IP 的服务器上把 `external-controller` 写成 `0.0.0.0:9090` 还不设密码！标准安全做法是：第一，配置里严格绑定本地回环 `external-controller: 127.0.0.1:9090`，并设置一个高强度的 `secret: "你的随机复杂密码"`；第二，需要从自己电脑打开面板管理时，在本地终端执行 `ssh -N -L 9090:127.0.0.1:9090 user@你的服务器IP`，然后直接在本地浏览器访问 `127.0.0.1:9090`，走 SSH 加密隧道管理，公网完全扫不到端口。

### 7. Arch Linux 滚挂了或者升级内核后，TUN 模式突然打不开了怎么办？

Arch 更新完 Linux 内核（比如从 6.11 升到 6.12）后，如果你还没重启电脑，当前运行的旧内核模块目录已经被新内核替换掉了，此时加载 `tun` 内核模块（`modprobe tun`）会失败，表现就是 TUN 模式点不开或报权限/设备错误。解决方法非常简单：**重启一次电脑**让新内核正式加载生效，问题就会立刻消失。

### 8. 平时开着梯子，会不会影响国内软件（微信、B站、Steam 国区、网银）的速度和账号安全？

只要你老老实实保持在 **规则（Rule）** 模式下，并且订阅规则里包含完整的国内域名和国内 IP 直连列表（GeoSite:CN / GeoIP:CN），所有国内软件、网银、影音和游戏服务器都会直接走你本地宽带直连（`DIRECT`），既不绕路、不掉速、不扣梯子流量，也不会触发网银的异地登录风控。唯一要注意的是不要手滑切到「全局（Global）」模式忘了切回来。
