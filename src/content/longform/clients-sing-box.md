---
pageKey: "clients-sing-box"
title: "sing-box 全平台通用代理核心实战教程：JSON配置与现代协议栈"
updatedDate: "2026-12-07"
---

如果你在折腾梯子的过程中，经常被「小火箭和 Clash 配置互不兼容」「新协议节点老软件死活连不上」「开了系统代理，终端敲 `git clone` 或跑 Docker 依然超时」这几件事搞得头疼，那你迟早会遇到 **sing-box**。

不少新手第一次打开 sing-box 文档，直接被那份 `config.json` 吓退了：`inbounds`、`outbounds`、`route`、`rule_set`、`experimental` 一层套一层，连个醒目的“导入订阅”按钮都没写在前头。但到了 2026 年，无论你用 iOS 免费的官方 App、Android 端的低功耗主力客户端、Mac 状态栏轻量工具，还是用 v2rayN、Hiddify、GUI.for.SingBox 与 OpenWrt HomeProxy，sing-box 已经实打实地成了现代代理生态的底层底座。

站在 **TiziNotes（梯子笔记）客户端实验室** 的实测经验上，这篇长文不抄干巴巴的官方文档词典，直接按上手顺序，把 sing-box 的架构定位、正版获取避坑、六大核验梯子品牌订阅接入实操，以及规则模式、全局模式、Fake-IP 和 TUN 虚拟网卡掰开揉碎讲清楚。

---

## 一、客户端架构定位：sing-box 到底是什么？它和 Mihomo、Xray 差在哪？

动手前先分清一个概念：**sing-box 首先是一套“通用代理核心（Universal Proxy Platform）”，其次才在苹果和安卓端提供了官方图形界面。**

很多人拿它直接跟 Clash Verge Rev 或 Shadowrocket（小火箭）比，其实不是同一层级的东西。Clash Verge Rev 是桌面壳，里面跑的内核是 **Mihomo（原 Clash Meta）**；v2rayN 是外壳，里面既能跑 **Xray-core**，也能切换成 **sing-box** 内核。真正和 sing-box 在同一张桌子上对比的，是 **Mihomo** 和 **Xray-core**。

### 1. 一套二进制打通客户端与服务端

传统玩法是服务端部署一套 Xray 或 Hysteria2 服务端，客户端用另一套 Clash 或小火箭来连，新协议一出来经常两边版本对不上。sing-box 用 Go 语言把整套代理框架重写了一遍：**同一个 `sing-box` 二进制文件，丢到海外 VPS 上就能当服务端，装在 Windows、macOS、Linux、Android、iOS 上就是客户端，塞进 OpenWrt 软路由里还能充当透明网关。** VLESS + Reality、Hysteria2、TUIC v5、Shadowsocks 2022、ShadowTLS v3 等现代协议全部原生直出，不存在“服务端上了新特性，客户端要等半年适配”的空窗期。

### 2. 三大主力内核横向对比

| 对比维度 | sing-box | Mihomo（Clash Meta） | Xray-core |
| --- | --- | --- | --- |
| **产品定位** | 通用代理核心 + 苹果/安卓官方原生壳 | 专注客户端/旁路由的规则代理内核 | 老牌传输协议核心 |
| **配置语法** | 强类型 JSON（校验极严） | YAML（人类可读性强、支持覆写脚本） | JSON（自由度高但路由略繁琐） |
| **现代协议栈** | 原生全覆盖（Reality/Hy2/TUIC/SS-2022） | 覆盖较全，部分新协议略晚于上游 | VLESS Reality 本家，原生不含 Hy2 |
| **规则集机制** | 二进制 `.srs` 规则集，内存极省 | `.mrs` / `.yaml`，社区生态极其成熟 | `.dat` 规则库，体积偏大 |
| **后台资源占用** | 极省内存，手机续航与低配路由表现好 | 规则一多内存占用明显上升 | 较轻，但复杂分流写起来冗长 |
| **梯子订阅兼容性** | 需专用 JSON 订阅，或靠第三方外壳转译 | 行业事实标准，商家后台普遍原生给 YAML | 靠 v2rayN / v2rayNG 解析通用 Base64 |

说句实在话：如果你只想花三分钟复制订阅链接、点一下开关直接刷网页，**Windows/Mac 直接用 Clash Verge Rev（Mihomo 内核），iPhone 直接买断 Shadowrocket（小火箭），依然最省心**。

值得专门上 sing-box 的，主要是这四类人：
1. **苹果设备不想折腾付费购买**：SFI（iOS/iPadOS/tvOS）和 SFM（macOS）在非国区 App Store **官方免费提供**，连 Apple TV 也能直接装。
2. **手机重度挂后台看重续航**：安卓 SFA 和 iOS SFI 用原生 Kotlin / Swift 直连 Go 核心，没有 Electron 套壳那种动辄几百 MB 的内存开销，配合 `.srs` 规则集非常省电。
3. **对现代协议与弱网穿透有刚需**：经常在公司内网、校园网或晚高峰高丢包宽带下切换 VLESS Reality、Hysteria2、TUIC，sing-box 协议最全且统一。
4. **软路由与全端统一配置玩家**：OpenWrt 的 HomeProxy 等插件直接跑 sing-box，电脑调试好的规则搬上路由器改几行 `inbounds` 就能复用。

### 3. 强类型 JSON 与版本断代坑

sing-box 最劝退新人的特性，正是它严格的语法检查与大版本重构。Mihomo 的 YAML 哪怕写了过期字段，大多只打印一行 Warning 警告照样跑；**sing-box 只要 JSON 里多了一个未知字段、少了一个逗号，或者用了已移除的旧语法，内核直接报错拒绝启动。**

尤其是 `1.8.0` 转向 `.srs` 规则集、再到 `1.11.0` 和 `1.12.0` 重构 DNS 与路由动作（`sniff`、`hijack-dns` 改写进 `route.rules` 动作，彻底移除内置 `geoip`/`geosite`），2023、2024 年的老配置模板拿到 2026 年的客户端里一跑就报错。

---

## 二、正版官方获取与避坑：认准 SagerNet 仓库与官方商店

代理软件接管设备全部流量，里面跑着账号凭证、API Key 和 Git 仓库。下载渠道一旦踩雷，后面配置调得再稳也是给木马搭桥。

### 1. 唯一官方发布源

sing-box 由 SagerNet 团队维护，官方发布只有两个入口：
- **GitHub 官方仓库**：`https://github.com/SagerNet/sing-box`（源码与全平台 Releases）
- **官方文档**：`https://sing-box.sagernet.org`

记住一点：**所有中文域名打着“singbox官网”“sing-box高速中文版”旗号的网站，全都是山寨引流站，一律不要下载。**

### 2. 各平台正版包怎么选

- **iOS / iPadOS / tvOS（SFI）**：在非国区（美区/港区/台区等）App Store 搜索 `sing-box`，认准开发者 **SagerNet**、免费获取（常见显示名 `sing-box VT`）。国区搜不到正版；商店里那些收费几十美元、名字带 `Super` / `Pro` 的全是李鬼。
- **macOS（SFM）**：可直接在非国区 Mac App Store 免费下载，或在 GitHub Releases 下载 **`SFM-x.x.x-universal.dmg`**。App Store 版省心自动更新，GitHub 独立版在自定义系统权限与命令行联动上更自由；**切勿两个版本同时安装**，系统网络扩展会冲突。
- **Android（SFA）**：在 GitHub Releases 下载 **`SFA-x.x.x-universal.apk`**（近几年的手机也可按架构选 `arm64-v8a.apk`），或通过 Google Play / F-Droid 安装。别从网盘和聊天群里收来源不明的安装包。
- **Windows 与 Linux**：**SagerNet 官方并未给 Windows 和 Linux 做独立图形界面**，Releases 里的 `sing-box-*-windows-amd64.zip` 和 `linux-amd64.tar.gz` 只有命令行内核文件。桌面用户建议两条路：要么安装开源可审计的多核外壳 **v2rayN**、**GUI.for.SingBox** 或 **Hiddify** 并启用 sing-box 内核；要么直接用命令行跑官方核心，配浏览器 Web 面板控制。

### 3. 必须拉黑的两类安装包

1. **商家打包的闭源“一键专版客户端”**：声称内置 sing-box 内核、登录邮箱即可用，但代码不开源、无法校验 SHA256。你无法核实它有没有注册隐藏自启服务或篡改 DNS。**TiziNotes 核验的六大品牌均提供标准订阅地址，坚持使用开源可审计客户端，安全边界永远握在自己手里。**
2. **来历不明的“2024 汉化集成版”**：不仅内核老旧（`1.7/1.8` 早已停更，面对 `1.12+` 新语法直接报错，且缺少最新的 TLS 握手特征与稳定补丁），还经常被打包者在默认出站规则里夹带统计域名甚至恶意分流。
3. **随手搜来的“镜像加速下载站”**：哪怕包名看起来一样，只要不是从 `github.com/SagerNet/sing-box`、Google Play、F-Droid 或官方 App Store 下载，就绝对不要往主力设备上装。如果是国内网络拉 GitHub Releases 慢，宁可先用手机或备用网络把原版安装包拖下来，再用系统自带工具比对校验值，也不要贪图方便去不知名网盘或第三方网站找“分流直链”。

---

## 三、从零安装到导入梯子订阅：保姆级全平台实操步骤

装完软件只是空壳，新手九成的卡点都在「怎么把买好的梯子订阅塞进去」。

### 1. 先跨过格式门槛：为什么直接粘订阅链接会报 JSON 错误？

习惯了 Clash Verge Rev 或小火箭的用户，把后台复制的订阅地址粘进官方 SFI / SFM / SFA 时，大概率会弹出 `invalid json: unexpected character`。

原因很简单：**绝大多数梯子后台默认返回的是 Clash YAML 或 Base64 节点合集，而官方 sing-box 客户端不自带链接解析器，只吃完整的 `sing-box` 规范 JSON 配置文件。**

解决路径有三条：
- **看后台是否直接给 sing-box 订阅**：2026 年不少正规梯子后台支持 UA 识别或直接提供「复制 sing-box 订阅」按钮，拉下来就是现成 JSON。
- **桌面端用 v2rayN 自动转译（最推荐新手）**：v2rayN 原生能读 Base64 通用订阅与 Clash 订阅，只要把核心切换成 `sing-box`，它会自动帮你拼装好合法的 JSON 交给内核运行。
- **用自建开源工具转换（如 Sub-Store）**：多设备用官方 SFI/SFM/SFA 时，可在本地 Docker 或私密节点部署开源 **Sub-Store**，把通用订阅转成符合 `sing-box 1.12+` 标准的远程 JSON。**切忌把你的真实订阅链接粘贴到陌生公开网页版订阅转换站，防止节点和流量被盗刷。**

### 2. 2026 TiziNotes 六大核验梯子品牌接入参考

客户端再稳，底层线路晚高峰丢包一样白搭。以下为 **TiziNotes 2026 年核验的六大品牌官方折前报价与专属优惠码**，按自己流量习惯和预算选好后再导入客户端：

1. **光年梯（综合第 1 名｜优惠码 `GNT80`）**
   - **官方套餐**：首推 **89 元/年（每月 50G）**；月付提供 **18 元/120G**、**34 元/220G**、**68 元/450G**、**至尊 130 元/月**。
   - **接入建议**：纯查资料、写代码、日常 AI 对话且配合 sing-box 做好国内直连分流，**89 元/年（每月 50G）** 叠优惠码 `GNT80` 足够稳；多设备共享或频繁拉大镜像，建议选 **18 元/120G** 或 **34 元/220G** 月付档。协议兼容度高，跑 VLESS Reality / Trojan / Shadowsocks 都很稳。
2. **极连云（综合第 2 名｜优惠码 `JLY888`）**
   - **官方套餐**：首推 **96 元/年（每月 60G）**；**不限时 399 元/600G**；月付 **18 元/100G**、**32 元/200G**、**60 元/500G**、**122 元/1T**。
   - **接入建议**：除了 **96 元/年（每月 60G）** 主力款，**不限时 399 元/600G** 极其适合放进 sing-box 的 `urltest` 故障转移组里当第二条永不过期的备用线路；高流量场景也有 **60 元/500G**、**122 元/1T** 可选。
3. **快狸（综合第 3 名｜优惠码 `kl888`）**
   - **官方套餐**：**15 元/50G**、小狸 **22 元/100G**、灵狸 **35 元/250G**、夜狸 **95 元/500G**、天狸 **180 元/1T**。
   - **接入建议**：不想年付绑死、喜欢按月灵活调档的用户友好，轻量从 **15 元/50G** 或小狸 **22 元/100G** 起步，中重度推荐灵狸 **35 元/250G**，结账时记得用优惠码 `kl888`。
4. **速界（综合第 4 名｜优惠码 `sujie888`）**
   - **官方套餐**：**15 元/50G**、极速 **25 元/130G**、超速 **50 元/260G**、光速 **99 元/550G**、跃迁 **200 元/1T**。
   - **接入建议**：极速 **25 元/130G** 在同价位里给的流量较宽裕，开着 sing-box TUN 全终端接管时不容易焦虑，记得填优惠码 `sujie888`。
5. **边缘节点（综合第 5 名｜优惠码 `xk808`）**
   - **官方套餐**：基础 **25 元/100G**。
   - **接入建议**：档位干净利落，基础 **25 元/100G** 叠加 `xk808`，适合追求无脑清爽的单人办公开发或备用订阅池。
6. **可信云（综合第 6 名｜优惠码 `kxy80`）**
   - **官方套餐**：**15 元/60G**、基础 **25 元/150G**、标准 **50 元/300G**、专业 **100 元/600G**、旗舰 **200 元/1.2T**。
   - **接入建议**：单 GB 流量给得相当扎实（基础 **25 元/150G**、旗舰 **200 元/1.2T**），配合优惠码 `kxy80`，适合 4K 流媒体和大体积海外文件下载。

### 3. 全平台手把手安装与导入步骤

**（1）Windows：v2rayN 驱动与纯核心两条路线**

- **路线 A（推荐日常用户：v2rayN + sing-box 内核）**
  1. 从 GitHub `2dust/v2rayN` Releases 下载带核心版压缩包解压，打开后点顶部 **设置 → Core 类型设置**，将 VLESS、VMess、Trojan、Shadowsocks、Hysteria2、TUIC 的默认核心设为 **`sing-box`** 并保存。
  2. 复制你从光年梯、极连云等品牌后台拿到的通用订阅链接，点击 **订阅分组 → 订阅分组设置 → 添加**，填好备注与 URL。
  3. 回到主界面点 **订阅分组 → 更新全部订阅（不通过代理）**。
  4. 全选节点按 **`Ctrl + R`** 测真连接延迟，选定低延迟节点按回车激活；底部路由选 **绕过大陆**，按需打开 **自动配置系统代理**，或以管理员身份运行后打开 **开启 Tun**。
- **路线 B（极客纯核心 CLI + Web 面板）**
  1. 解压官方 `sing-box-*-windows-amd64.zip` 到纯英文目录（例如 `D:\Tools\sing-box\`），不要放在带中文或空格的桌面文件夹里，避免部分脚本或规则路径解析抽风。同目录放入准备好的 `config.json`。
  2. 先跑语法检查，确认零报错再启动——这是排查 JSON 配置最重要的一条习惯命令：
     ```powershell
     .\sing-box.exe check -c .\config.json
     ```
     如果终端没有任何红字报错并正常返回提示符，说明 JSON 语法、字段版本号以及引用的规则格式全部合法；要是报出 `unknown field` 或 `deprecated`，八成是你抄了过时模板里的老字段。
  3. 用普通或管理员权限（开启 TUN 虚拟网卡必须右键以管理员身份打开 PowerShell）启动核心：
     ```powershell
     .\sing-box.exe run -c .\config.json
     ```
     如果在配置里启用了 `experimental.clash_api`，启动后浏览器直接访问 `http://127.0.0.1:9090/ui`（或者配合在线/本地托管的 Zashboard、MetaCubeXD 面板），就能像桌面图形客户端一样实时看到连接日志、节点延迟和分流命中情况。
  4. **不想每次开着黑框窗口怎么办**：Windows 上如果已经把 `config.json` 调试稳定，可以用开源的 **WinSW** 或系统任务计划程序把 `sing-box.exe run -c config.json` 注册成开机静默后台服务；当然，对 90% 的普通桌面玩家来说，直接用 **GUI.for.SingBox** 或 **v2rayN** 切换 `sing-box` 内核，省心程度要高出好几个量级。

**（2）macOS（SFM 官方端）**

1. 打开安装好的 `sing-box`，按引导进入 **系统设置 → 隐私与安全性** 允许其系统网络扩展并输入开机密码。
2. 切到 **Profiles** 页面，点击 **`+`（New Profile）**，**Type** 选 **`Remote`**，填入名称和兼容的 sing-box JSON 订阅链接。
3. 勾选 **Auto Update**，间隔建议设为 `1440` 分钟（24 小时），避免高频轮询触发订阅服务端限流，点保存即可自动拉取校验。
4. 在主界面打开顶部开关，切至 **Groups** 跑一遍测速并选好常用地区节点，之后通过 Mac 顶部菜单栏图标随时切换。

**（3）iOS / iPadOS（SFI 官方端）**

1. 在 App Store 登录外区账号下载正版 `sing-box`（**切记只在 App Store 登录外区账号，千万别在系统设置主 iCloud 入口登录他人共享账号**，下完即可切回国区商店）。
2. 打开 App → 底部切到 **Profiles** → **New Profile** → 选 **Remote**，贴入 sing-box JSON 订阅链接并开启自动更新保存。
3. 回到 **Dashboard** 打开开关，首次弹出“添加 VPN 配置”时点允许并验证 Face ID / 锁屏密码，随后在 Groups 页面测速选节点即可。

**（4）Android（SFA 官方端）**

1. 安装 `SFA-*-universal.apk` 后，**第一步立刻去手机系统的「应用信息 → 耗电管理 / 电池优化」里设为「无限制 / 允许后台运行」**，并在多任务列表里上锁。国产安卓系统后台查杀极狠，不放行的话锁屏十分钟必断流。
2. 左侧菜单进入 **Profiles → New Profile**，Type 选 **Remote** 贴入 JSON 订阅并保存。
3. **打开分应用代理与通知栏状态监控**：打开侧边栏设置里的 **Per-App Proxy（分应用代理）**，选 **Bypass（黑名单绕过）** 模式，把微信、支付宝、淘宝、美团以及国内手机银行 App 勾上——它们压根不走代理通道，既能跑满本地千兆速度，又能彻底避免触发异地风控或微信传大图转圈。另外记得把手机的“系统自动切换移动数据”或“WLAN+”之类的激进网络切换辅助关掉，免得 Wi-Fi 和 5G 频繁跳变导致现有长连接瞬间中断。
4. **启动连接与首次排错**：回到 Dashboard 点启动按钮，授权系统弹出的“创建 VPN 连接请求”，看到实时速率曲线开始走数就完成了。如果点下开关后一秒钟自动弹回关闭状态，立刻点进左侧 **Logs（日志）** 页面看最后一行红字——安卓端最常见的原因要么是配置文件里有新版不兼容字段，要么是你之前开的另一个 VPN/代理软件还没彻底退出占用着系统 VPN 槽位。

---

## 四、规则模式、全局模式、Fake-IP 与 TUN 模式详解

连上只是起点，真正决定平时体验丝不丝滑、流量烧不烧得快，全看下面这四个底层机制。很多老 Clash 用户转到 sing-box 一脸懵，因为界面上找不到显眼的“Rule / Global”切换按钮——其实 sing-box 把这套逻辑彻底做进了路由引擎里。

### 1. 规则模式（Rule）在 sing-box 里的真实执行链路

sing-box 没有“默认硬编码规则模式”，平时说的规则模式，是一套写在 `route.rules` 里**自上而下严格匹配的流水线**：

1. **协议嗅探（`action: "sniff"`）**：很多应用（尤其在 TUN 模式下）直接向 IP 发包而不是发域名。`sniff` 会读取 TLS 握手的 SNI 或 HTTP Host，把真实域名还原出来交给后续域名规则。
2. **DNS 劫持（`protocol: "dns", action: "hijack-dns"`）**：把发往本地或 `53` 端口的普通 DNS 请求拦下来交给内部 DNS 模块，堵死运营商半路投毒。
3. **局域网与特例直连**：匹配 `ip_is_private: true` 或自定义进程/内网域名，直接走 `direct` 出站，保障路由器后台、NAS 和公司内网正常访问。
4. **二进制规则集匹配（`rule_set`）**：依次匹配广告拦截（`action: "reject"`）、AI 服务专用组、国内域名与国内 IP 规则集（`geosite-cn` / `geoip-cn` 走 `direct`，**绝对不消耗梯子包月流量**）、海外常用站走 `Proxy` 代理组。
5. **兜底出站（`route.final`）**：前面全部未命中的冷门海外站点，统一落到 `final` 指定的代理出站。

**版本避坑铁律**：在 `sing-box 1.12.0+` 中，老教程里的 `"geosite": ["cn"]`、`"geoip": ["cn"]` 以及 `geosite.db` / `geoip.db` 已经被**彻底移除**。同时，老版本写在 `inbound` 里的 `"sniff": true` 和路由里写 `"outbound": "dns-out"` 的老写法，在新版里也已经被重构为 `route.rules` 里的显式动作 `"action": "sniff"` 与 `"action": "hijack-dns"`。今天写规则必须全部改用轻量级 `.srs` 二进制规则集（`rule_set`），不仅能顺利通过新版核心校验，内存消耗也能从几十 MB 降到几 MB，手机和软路由启动几乎瞬开。

**顺带提一句规则顺序的大坑**：`route.rules` 是严格按从上到下的顺序匹配的，**谁写在上面谁说了算**。很多新手明明写了“某海外域名走代理”，结果怎么测都走了直连，回头一查才发现自己在上面先写了一条更宽泛的规则把该域名的 IP 段或端口提前放行了；或者把 `"action": "sniff"` 写在了规则列表最末尾，导致前面的域名规则压根没拿到嗅探后的真实域名，全漏到了最后的 `final` 里。排错时一定要养成习惯：先把 `sniff` 和 `hijack-dns` 放最前面，再放私有 IP 和局域网直连，接着放精准的 AI / 特殊应用域名，然后才是大类的国内/海外 `.srs` 规则集，最后兜底交给 `final`。

### 2. 全局模式（Global）怎么切？何时该开、何时别碰？

在配备了 `experimental.clash_api` 的配置（配合 Zashboard / MetaCubeXD 面板或 SFM/SFI/SFA 的策略面板）里，只要定义了全局模式开关或 `GLOBAL` 选择组，切到 **Global** 后所有非私有局域网流量都会强制走选定的节点；如果是手写极简配置，将 `route.final` 直接设为代理节点并注释掉直连分流规则即可实现同等效果。

**但 95% 的日常场景请绝对保持规则模式，不要长期挂全局：**
- **国内体验劣化**：刷 B 站、逛淘宝、微信发视频全部绕去香港或美国兜一圈再回国，延迟从 `15ms` 暴涨到 `180ms+`。
- **流量白白烧穿**：挂着全局看一眼国内蓝光直播、下个系统更新包或同步本地网盘，哪怕买的是极连云 `60 元/500G` 或可信云 `100 元/600G` 也会被高速抽干，50G/60G 年付轻量档更是一两天见底。
- **容易触发国内风控**：国内网银、政务服务和游戏账号突然顶着海外机房 IP 登录，极易触发安全验证甚至风控冻结。

真正值得临时切全局只有三个时候：**排查某个冷门新站点是不是漏进规则集了**、**测试特定服务的纯净 IP 归属**，以及**在极不信任的陌生公共 Wi-Fi 下临时加密保护全外网流量**。

### 3. Fake-IP 机制：为什么它能把网页首开压进毫秒级，又为什么有时会“抽风”？

传统模式（真实解析）必须先向远端 DNS 查出真实海外 IP，应用拿到 IP 再建连接，一来一回多花几十到上百毫秒，而且容易被 DNS 污染插队。

开启 **Fake-IP（`198.18.0.0/15`）** 后，整个节奏彻底变了：
1. 浏览器向 sing-box 查询 `www.google.com` 的 IP；
2. sing-box **不等远端 DNS 回复**，直接在本地内存用不到 `1ms` 吐出一个保留网段假 IP（例如 `198.18.0.15`），并在内存映射表里记下 `198.18.0.15 -> www.google.com`；
3. 浏览器立刻往 `198.18.0.15` 发请求，流量进 TUN 后 sing-box 查表拿到域名匹配规则，如果是海外节点，**连真实的域名解析都直接甩给海外落地服务器去做**——零 DNS 等待、零污染。

但 Fake-IP 有四个“死穴”，踩中就会显得像断网一样抽风：
- **终端 `ping` / `nslookup` 失真**：`ping google.com` 返回的永远是 `198.18.x.x` 和 `0.5ms`，那是你电脑到本机内存的速度，测真延迟务必用客户端的 URL-Test。
- **局域网 P2P、游戏联机和内网穿透异常**：这类软件会读取真实 IP 做打洞或握手，拿到假 IP 直接罢工。
- **重启内核后浏览器旧缓存失效**：重开 sing-box 会清空 Fake-IP 映射表，浏览器如果还缓存着旧的 `198.18.0.15`，发出的请求就会因为找不到对应域名而超时，需要刷新页面或重启浏览器清掉 DNS 缓存。
- **国内客户端误入 Fake-IP 池**：因此配置 `dns.rules` 时**严禁无脑全量返回 Fake-IP**，正确姿势是让国内规则集（`geosite-cn`）先走国内加密 DNS（如 `223.5.5.5`）拿真实国内 IP 直连，**只对需要代理或非国内域名分配 `fakeip`**，同时排除 `.local`、`.lan` 与内网域名。

### 4. TUN 模式（`type: "tun"`）彻底讲透：为什么终端和 IDE 必须靠它？

很多开发者最纳闷：“Chrome 打开 YouTube 秒播，怎么一进终端敲 `git clone`、`pip install`、`docker pull` 或者开 Cursor 代码补全就 `Connection timed out`？”

这就是**系统代理**和 **TUN 模式**的工作层级差异：
- **系统代理**只在应用层挂了个端口告示（如 `127.0.0.1:7890`）。浏览器会乖乖读它，但命令行、CLI 工具、游戏客户端和大量原生桌面软件根本不看系统代理环境变量，直接往公网硬冲，结果必超时。
- **TUN 模式**直接在操作系统网络层虚拟出一张真实网卡，并自动修改路由表（`auto_route: true`），把电脑里**几乎所有进程的 TCP、UDP 数据包**全部截获进 sing-box 内核，再统一按规则分流。

配置 `sing-box`（`1.10+` 至 `2026` 版）`tun` 入站时，盯紧这五个核心开关就能搞定九成兼容问题：

1. **`address`**：新版统一写成字符串数组，如 `["172.19.0.1/30", "fdfe:dcba:9876::1/126"]`（替代旧版 `inet4_address` / `inet6_address`），避免与家里 `192.168.x.x` 或公司 `10.x.x.x` 网段冲突。
2. **`auto_route` 与 `strict_route`**：两个通常都设为 `true` 防止 DNS/IP 泄露；若在 Windows 下开 WSL2 / Hyper-V 或 macOS 跑复杂 Docker 网桥出现容器断网，把 `strict_route` 改为 `false` 往往立即恢复。
3. **`stack`（网络栈选型）**：
   - `system`：走操作系统原生网络栈，吞吐最高、CPU 最省，但偶发与部分安全软件或虚拟网卡冲突；
   - `gvisor`：用户态 Go 网络栈，奇葩网络和虚拟化环境兼容性最强，高带宽时 CPU 略高；
   - **`mixed`（桌面端最推荐）**：TCP 走 `system` 保满速低占用，UDP 走 `gvisor` 保稳定兼容，2026 年 Windows/macOS 通用首选。
4. **`mtu`**：桌面常规 `9000` 提升吞吐；若遇到开热点、PPPoE 拨号下网页只加载一半或上传卡死，改回 `1500` 或 `1400` 即可。
5. **互斥铁律**：开启 TUN 模式后，**一定要把「系统代理」关掉**（配置里别开 `set_system_proxy: true`），防止浏览器流量先走一遍代理端口又被网卡抓回来做二次处理或引发本地回环。


---

## 五、现代协议栈实战与 AI 工具（ChatGPT / Claude / Gemini）独立分流

把基础订阅跑通之后，sing-box 真正拉开体验差距的地方才开始展现：第一是如何按网络环境挑对底层传输协议，第二是如何把 **ChatGPT、Claude、Gemini、Cursor** 这类极度挑剔 IP 归属与稳定性的 AI 服务单独拆出来做精准分流。

### 1. 现代协议栈怎么选：别盲目迷信“速度跑分”

sing-box 原生支持当前最主流的现代代理协议栈，但在不同宽带和办公环境下，它们的表现截然不同：

- **VLESS + Reality / Trojan（稳字当头的主力底座）**：跑在标准 TCP + TLS 上，外层握手特征与常规 HTTPS 访问高度贴近。无论你在公司企业防火墙后面、校园网里，还是晚上九点半全国民用宽带大拥堵的时候，**TCP 系协议的抗封锁与抗限速持久性依然是最稳的**。如果你把 Claude、Cursor 或远程 SSH 终端挂在上面，几乎不会遇到莫名其妙的半夜断连。
- **Hysteria2 / TUIC v5（弱网与高丢包救星）**：基于 UDP/QUIC 协议，自带激进的拥塞控制和快速重传机制。遇到跨省绕路、酒店 Wi-Fi 信号差、或者普通国际链路丢包率飙升到 10% 以上时，Hysteria2 往往还能硬生生拉出 4K 秒播的吞吐。但它的短板也很明显：**部分省份运营商在晚高峰会对持续大流量的 UDP 端口施加严格的 QoS 限速甚至短暂阻断**，症状就是“白天跑得飞快，晚上十点突然断流十几秒再自己恢复”。遇到这种情况，在节点分组里手动切回同地区的 VLESS Reality 或 Trojan 节点就能立刻解决。
- **Shadowsocks 2022（轻量化与低功耗首选）**：使用 `2022-blake3` 现代加密套件，加解密开销极低，在手机端和低配 OpenWrt 软路由上运行非常省电省 CPU，配合优质 BGP 中转或专线时，单线程响应极其干脆。

### 2. AI 工具独立分流：为什么不能和日常节点混在同一个自动测速组？

很多用户反馈：“我明明买了靠谱的梯子，为什么 ChatGPT 老是弹验证码、Claude 动不动封号或提示地区不可用、Gemini 直接跳转到不可用提示页？”

九成问题出在两件事上：**选错了落地地区**，或者**把 AI 流量放进了 `urltest`（自动测速切换）分组里**。

1. **香港节点大概率不支持主流大模型**：OpenAI、Anthropic（Claude）和 Google Gemini 目前对香港原生 IP 均存在不同程度的访问限制。如果你把日常刷网页用的 `香港 01` 直接当总出口，AI 工具必报错。
2. **`urltest` 自动跳节点是风控催化剂**：为了追求低延迟，很多人把全部节点丢进一个自动切最快节点的分组，间隔设为 3 分钟。结果你上午在和 Claude 对话，IP 在新加坡；写代码写到一半节点抖了一下，下一秒你的请求变成了日本或美国 IP。高频跨国跳 IP 在 AI 厂商的风控模型里就是典型的账号异常共享行为，轻则降智、反复弹 Cloudflare 盾，重则直接封号。

**正确解法：在 sing-box 里单独建一个 `AI` 手动选择组（`selector`）**，里面只放干净的**美国、新加坡、日本或台湾节点**，平时锁死在一个固定低风控节点上，同时配合 `rule_set` 二进制规则集把 AI 流量精准拦下来送进去。

下面是一份符合 **sing-box 1.12+ 现代规范** 的核心分流与 DNS 防泄露片段参考（实际部署时可合并进你的 `config.json`）：

```json
{
  "dns": {
    "servers": [
      {
        "tag": "dns_direct",
        "type": "https",
        "server": "223.5.5.5"
      },
      {
        "tag": "dns_proxy",
        "type": "https",
        "server": "8.8.8.8",
        "detour": "Proxy"
      },
      {
        "tag": "dns_fakeip",
        "type": "fakeip",
        "inet4_range": "198.18.0.0/15",
        "inet6_range": "fc00::/18"
      }
    ],
    "rules": [
      {
        "rule_set": "geosite-cn",
        "server": "dns_direct"
      },
      {
        "query_type": ["A", "AAAA"],
        "server": "dns_fakeip"
      }
    ],
    "final": "dns_proxy",
    "independent_cache": true
  },
  "route": {
    "rules": [
      {
        "action": "sniff"
      },
      {
        "protocol": "dns",
        "action": "hijack-dns"
      },
      {
        "ip_is_private": true,
        "outbound": "Direct"
      },
      {
        "rule_set": "geosite-openai",
        "outbound": "AI"
      },
      {
        "domain_suffix": [
          "anthropic.com",
          "claude.ai",
          "gemini.google.com",
          "generativelanguage.googleapis.com",
          "cursor.sh",
          "cursor.com"
        ],
        "outbound": "AI"
      },
      {
        "rule_set": ["geosite-cn", "geoip-cn"],
        "outbound": "Direct"
      }
    ],
    "rule_set": [
      {
        "tag": "geosite-openai",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-openai.srs",
        "download_detour": "Proxy"
      },
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "Proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "Proxy"
      }
    ],
    "final": "Proxy",
    "auto_detect_interface": true,
    "default_domain_resolver": "dns_direct"
  }
}
```

配置里有两个极其关键的工程细节，新手最容易漏掉：
1. **`download_detour` 一定要写上**：`.srs` 远程规则集托管在 GitHub 上，如果你在没有梯子的直连环境下第一次拉取规则集，不指定走代理或确保缓存存在，初次启动很容易因为连不上 `raw.githubusercontent.com` 而卡死。也可以提前把 `.srs` 文件下载到本地硬盘，把 `type` 改成 `"local"` 配合 `path` 引用。
2. **`dns_proxy` 加上 `"detour": "Proxy"` 并开启 `independent_cache: true`**：这保证了凡是没命中 `geosite-cn` 的域名，如果走了真实 DNS 解析，查询报文也会加密穿过代理节点再出去，不会把你访问海外网站的 DNS 记录明文泄露给本地运营商。同时记得把 `AI` 出站组里的节点锁成支持对应地区的干净节点，这样你平时主组挂在延迟最低的香港节点刷 YouTube、GitHub，ChatGPT、Claude 和 Cursor 依然稳稳走新加坡或美国节点，互不打架。

---

## 六、4K 流媒体解锁、UDP 与开发者终端排坑指南

### 1. 4K 流媒体解锁：别让 IPv6 泄露和缓存毁了你的会员账号

很多人在用 sing-box 看 Netflix、Disney+ 或 YouTube 时，明明选了标注支持解锁的新加坡或日本节点，打开网页却只看到自制剧（Netflix 非自制剧消失），或者直接弹“检测到您正在使用代理/VPN”。

排查这类流媒体抽风，按下面三步走基本一抓一个准：

1. **检查 IPv6 泄露与双栈干扰**：现在国内三大运营商的家庭宽带和手机 5G 几乎都默认下发了公网 IPv6 地址。有些梯子落地机本身没有配置纯净的 IPv6 出口，或者你的本地系统在双栈竞争时直接把流媒体的 `AAAA`（IPv6）请求走直连或走了不干净的隧道送出去了，结果流媒体风控一眼就抓到端倪。**稳妥的实操做法**：在 `dns` 配置里添加 `"strategy": "ipv4_only"`，或者针对流媒体 `rule_set`（例如 `geosite-netflix`、`geosite-disney`）对应的规则和出站设置禁用 IPv6 解析，强制所有流媒体握手只走经过验证的纯净 IPv4 出口。
2. **单独设立 `Streaming` 策略组**：跟 AI 分流同样的道理，用 `geosite-netflix`、`geosite-disney` 等 `.srs` 规则集把流媒体流量单独导进一个 `Streaming` 选择组。看剧的时候把组里切到新加坡或台湾原生解锁节点，不影响主组走香港或日本处理工作任务。
3. **YouTube 4K 卡顿与 QUIC UDP 丢包**：看 4K/8K 视频拖动进度条转圈，有时候不是带宽不够，而是浏览器默认优先走 **QUIC（UDP 443 端口）**，结果正好撞上晚高峰运营商的 UDP 限速。如果在某条网络下怎么测速都卡顿，可以尝试在 `route.rules` 里针对 `protocol: "quic"` 暂时加一条 `"action": "reject"` 规则，逼迫 Chrome 和 YouTube 自动降级回成熟的 HTTPS/TCP 通道传输，很多时候画面瞬间就流畅了。

### 2. 开发者终端排坑：`git`、Docker、WSL2 与 Cursor 连不上怎么办？

开了 sing-box 的 TUN 模式后，绝大多数命令行和 IDE 都能直接跑通，但下面这四个开发场景的坑依然高频出现，提前记好对应解法：

1. **终端里残留了旧的系统代理环境变量**：以前折腾 Clash 或 V2RayN 时，你可能在 `~/.zshrc`、`~/.bashrc` 或 Windows 系统环境变量里手动写过 `export http_proxy=http://127.0.0.1:7890`、`git config --global http.proxy`。后来关掉了本地 HTTP 端口改用 TUN，终端还傻傻地往根本没开着的 `7890` 端口发包，当然报错 `Connection refused`。**排查方法**：在终端分别执行 `env | grep -i proxy`（Windows PowerShell 用 `Get-ChildItem Env: | Where-Object Name -match 'proxy'`）以及 `git config --global --list`，把陈旧的代理环境变量和 Git 全局代理删干净，彻底交给 TUN 虚拟网卡接管。
2. **Windows WSL2 开启 TUN 后彻底断网**：这是 Windows 开发者踩得最多的一脚。如果 `tun` 配置里打开了 `"strict_route": true`，sing-box 创建的高优先级路由规则有时会把 WSL2 虚拟交换机和宿主机的通信一并截走，导致 Ubuntu 子系统连 `apt update` 都超时。**解决思路**：要么在 `tun` 入站配置里暂时把 `"strict_route": false`；要么打开 Windows 用户目录下的 `.wslconfig`，开启现代的 `networkingMode=mirrored`（镜像网络模式）并开启 `dnsTunneling=true`，让 WSL2 与宿主机的虚拟网卡路由完美兼容。
3. **Docker 拉镜像走国内源还是走梯子**：如果你在 `route.rules` 里已经把 `mirrors.tuna.tsinghua.edu.cn`、`mirrors.ustc.edu.cn`、阿里云镜像站、npmmirror 这类国内开源镜像域名明确划归 `Direct` 直连，下包速度能直接跑满家里宽带还不费梯子流量；而从 `docker.io`、`ghcr.io`、`gcr.io` 拉海外官方镜像时，注意在 Docker Desktop 的 Proxy 设置里要么放空让宿主机 TUN 接管（Windows/macOS 需实测 Docker 虚拟机是否穿出 TUN），要么直接指向 sing-box 同时开着的 `mixed` 本地端口（如 `http://127.0.0.1:2080`），同时在 `route` 里放行 Docker 内网网段 `172.17.0.0/16`，避免容器互相访问失灵。
4. **SSH 连接海外服务器或 GitHub `ssh -T git@github.com` 频繁断开**：使用 Fake-IP 时，部分老旧的 SSH 客户端在发起连接后如果遇到内核重新加载配置导致内存里的 Fake-IP 映射丢失，或者在 `urltest` 节点自动切换时 TCP 长连接被强行踢断，就会报 `Broken pipe`。建议把 `github.com`、`ssh.github.com` 以及你常用的 VPS 域名/IP 放进固定的手动稳定节点组里，别挂在自动跳来跳去的测速组下；同时可以在 `~/.ssh/config` 里加上 `ServerAliveInterval 30` 保持心跳。

---

## 七、全平台横向对比：sing-box 与 Clash Verge Rev、Shadowrocket、V2RayN 怎么选？

没有“全宇宙唯一最强”的客户端，只有适不适合你当前设备和操作习惯的工具。为了不让你盲目跟风换核心结果越用越累，实验室把 2026 年四大主流客户端放在同一套真实标尺下对比：

| 对比维度 | sing-box（官方 SFI/SFM/SFA 及核心） | Clash Verge Rev（Mihomo 内核） | Shadowrocket（小火箭） | V2RayN（可切换 Xray / sing-box） |
| --- | --- | --- | --- | --- |
| **适用平台** | 全平台（Win/Linux 需配壳或 CLI） | Windows / macOS / Linux | iOS / iPadOS / tvOS / M系Mac | Windows / macOS / Linux |
| **获取成本** | 全部开源免费（SFI/SFM 商店免费） | 开源免费 | 外区 App Store 买断（约 $2.99） | 开源免费 |
| **订阅上手难度** | 偏高（需专用 JSON 订阅或转换） | 极低（几乎全品牌后台原生适配） | 极低（扫码或粘通用链接即用） | 低（粘通用链接即用，支持切内核） |
| **规则自定义上限** | 极高（精确到协议动作/进程/端口） | 极高（YAML + JS 覆写脚本生态强） | 中等（内置规则模板够用但偏繁琐） | 中高（支持路由规则集与自定义内核） |
| **内存与续航表现** | 顶级省电省内存，移动端与路由最稳 | 桌面端表现良好，Electron 略占内存 | 移动端极其成熟，挂机稳健 | 原生轻量，Windows 上资源占用很低 |
| **协议前沿度** | 行业风向标，现代新协议最快齐备 | 覆盖全面，跟进速度快 | 跟进速度较快，支持主流现代协议 | 通过切 sing-box/Xray 内核实现全覆盖 |
| **最适合谁** | 追求开源免费、懂点配置、爱折腾全端统一及软路由的玩家 | 90% 的 Windows/Mac 桌面日常用户与前端/后端开发者 | 95% 的 iPhone/iPad 日常主力用户 | 习惯经典列表界面、需要双内核切换的 Windows 老玩家 |

**实验室选型一句话结论**：
- **纯小白或只想买完即用**：桌面端老实用 **Clash Verge Rev**，iPhone 买断 **Shadowrocket**，根本没必要硬啃手写 JSON。
- **既想要现代 sing-box 内核和协议栈，又懒得自己维护 JSON**：Windows / Mac / Linux 上直接装 **V2RayN**（或 **GUI.for.SingBox**），导入通用订阅后把核心切到 `sing-box` 即可，省事和性能全都要。
- **苹果生态不想花钱或极度看重手机省电、软路由统一**：花半小时吃透本文前面的步骤和模板，用官方的 **SFI / SFM / SFA** 配合自动更新 JSON 订阅，用顺手之后几乎可以几年不换客户端。

---

## 八、适配 2026 六大核验梯子品牌的实战策略、故障排查全表与 8 个真实 FAQ

### 1. 怎么把 TiziNotes 2026 六大核验品牌调出最佳状态？

不同梯子的套餐结构、流量跨度和主打优势完全不一样，在 sing-box 里套同一套粗放配置很浪费钱。结合我们核验的六大品牌真实报价与专属优惠码，给你六条可以直接照抄的搭配思路：

1. **光年梯（第 1 名｜优惠码 `GNT80`）——轻量年付党精打细算策略**
   - 核验套餐包含首推的 **89 元/年（每月 50G）**，以及月付 **18 元/120G**、**34 元/220G**、**68 元/450G**、**至尊 130 元/月**。
   - **sing-box 调校重点**：如果你选的是 **89 元/年（每月 50G）** 这类超高性价比年付入门档，**千万别开全局模式，也一定要把 `geosite-cn`、`geoip-cn` 和国内大厂 CDN、系统更新域名写进直连规则**。只要把国内流量和日常 Docker 国内镜像源彻底剥离出去，50G/月用来跑日常网页查询、GitHub 协作、AI 对话和轻量视频完全游刃有余；重度开发与多设备用户直接上 **18 元/120G** 或 **34 元/220G**。
2. **极连云（第 2 名｜优惠码 `JLY888`）——主备容灾与不限时流量策略**
   - 核验套餐覆盖 **96 元/年（每月 60G）**、**不限时 399 元/600G**，以及月付 **18 元/100G**、**32 元/200G**、**60 元/500G**、**122 元/1T**。
   - **sing-box 调校重点**：极连云那档 **不限时 399 元/600G** 非常适合在 sing-box 里玩“主备双保险”。把你的主力月付或年付（如 **96 元/年（每月 60G）**）放在常用 `selector` 组，再把不限时线路作为一个备选分组或者低频率 `fallback` 备用出口。**关键细节**：如果配置里用了 `urltest` 定时探测节点延迟，记得把探测间隔 `interval` 设宽一点（例如 `10m` 到 `30m`，或者只对常用节点开启），不要设成 `30s` 每半分钟向几十个节点全量发一次测速包，白白消耗不限时流量。
3. **快狸（第 3 名｜优惠码 `kl888`）——月付弹性调档与协议分流**
   - 核验套餐包括 **15 元/50G**、小狸 **22 元/100G**、灵狸 **35 元/250G**、夜狸 **95 元/500G**、天狸 **180 元/1T**。
   - **sing-box 调校重点**：月付档位颗粒度极细，这个月要赶项目拉大量海外依赖就开灵狸 **35 元/250G**，下个月出差轻度办公换回 **15 元/50G** 或小狸 **22 元/100G**。因为经常更换订阅或加购，建议在 SFI / SFM / SFA 里固定好本地的分流框架或者用自建 Sub-Store 模板合并节点，这样换档刷新订阅后你的 `AI` 组和 `Streaming` 组规则不会被打乱。
4. **速界（第 4 名｜优惠码 `sujie888`）——开满 TUN 全终端接管的舒心配置**
   - 核验套餐有 **15 元/50G**、极速 **25 元/130G**、超速 **50 元/260G**、光速 **99 元/550G**、跃迁 **200 元/1T**。
   - **sing-box 调校重点**：极速 **25 元/130G**、超速 **50 元/260G** 的月流量给得比较宽松，非常适合电脑端长期开着 `tun`（`stack: "mixed"`）让终端、Git、Cursor、Telegram 和浏览器全天候在线的开发者。平时把香港/新加坡主力节点挑两三个放进 `Proxy` 组轮换，晚高峰如果某个端口偶发拥堵，直接从状态栏切去备选地区节点即可。
5. **边缘节点（第 5 名｜优惠码 `xk808`）——极简纯净接入路线**
   - 核验套餐：基础 **25 元/100G**。
   - **sing-box 调校重点**：套餐毫无复杂花哨分级，基础 **25 元/100G** 配合优惠码 `xk808`，非常适合用 V2RayN 切换 sing-box 内核“五分钟导入即用”，或者单设备配一份精简版 JSON 跑干净分流，省去选套餐时的精神内耗。
6. **可信云（第 6 名｜优惠码 `kxy80`）——高流量 4K 影音与大文件专项调优**
   - 核验套餐：**15 元/60G**、基础 **25 元/150G**、标准 **50 元/300G**、专业 **100 元/600G**、旗舰 **200 元/1.2T**。
   - **sing-box 调校重点**：同价位下流量充裕（基础 **25 元/150G** 到旗舰 **200 元/1.2T**），特别适合 4K 流媒体追剧党和海外网盘重度同步用户。针对大流量吞吐场景，在 sing-box 桌面端开启 TUN 时建议 `stack` 选 `mixed` 或 `system`、`mtu` 保持 `9000`（如无拨号分片问题）以压低高带宽下载时的 CPU 占用，并在流媒体分组开启 `ipv4_only` 避免双栈解锁异常。

### 2. 高频故障排查全表（报错日志直接对号入座）

| 现象或报错日志关键词 | 真正原因 | 立刻执行的解决办法 |
| --- | --- | --- |
| `invalid json: unexpected character` | 把 Clash YAML 或 Base64 链接直接塞进了只吃 JSON 的官方 sing-box | 改用后台专用 sing-box JSON 订阅；或改用 V2RayN 切 sing-box 内核导入；或用自建 Sub-Store 转成 JSON |
| `unknown field "geosite"` / `geoip is deprecated` | 抄了 2024 年前的老教程配置，`1.12.0+` 已彻底移除内置 `.db` | 改用 `rule_set` 引用 `.srs` 二进制规则集；同时把 `sniff` 和 `hijack-dns` 写成 `route.rules` 的 `action` |
| `Access is denied` / 无法创建 TUN 网卡 | Windows/Mac 未授予管理员或网络扩展权限，或者系统被安全软件拦截 | Windows 右键“以管理员身份运行”客户端/终端；Mac 去系统设置隐私与安全性里点击允许网络扩展 |
| 开启后浏览器能上，终端 `git` / `curl` 超时 | 只开了系统代理没开 TUN；或终端残留了旧的无效代理环境变量 | 开启 TUN 模式并关闭系统代理；终端执行环境变量检查并清理旧的 `http_proxy` 与 `git config` 代理 |
| Windows 开启 TUN 后 WSL2 或 Docker 断网 | `strict_route: true` 截断了虚拟交换机与宿主机的内网通讯 | 把 `tun` 配置里的 `strict_route` 改为 `false`，或为 WSL2 开启 `networkingMode=mirrored` |
| 终端 `ping google.com` 返回 `198.18.x.x` 且延迟 `0.5ms` | 正常现象！这是 Fake-IP 机制分配的本地内存保留网段地址 | 不要用系统 `ping` 测 Fake-IP 下的节点速度，打开面板或客户端运行 URL-Test（`204` 真连接测试） |
| 白天 Hysteria2 飞快，晚上十点突然断流十几秒 | 晚高峰部分省市运营商针对连续高并发 UDP 实施阶段性 QoS 限速 | 不要死磕单个 UDP 协议，在同地区切换到 VLESS Reality 或 Trojan（TCP 系）节点立刻恢复稳定 |
| 安卓 SFA 锁屏十分钟后网页全部转圈打不开 | 国产定制安卓系统在后台强行休眠或杀掉了 SFA 进程 | 进手机应用信息把 `sing-box` 电池优化设为「无限制/允许后台高耗电」，并在最近任务界面上锁 |

### 3. 8 个真实高频 FAQ

**Q1：sing-box 和 Mihomo（Clash Verge Rev）的配置文件能互相直接导入吗？**
不能直接互用。Clash Verge Rev 吃的是 YAML 格式，而 sing-box 吃的是强类型 JSON 格式，两者的字段命名和路由结构完全不同。不过如果你使用的是光年梯、极连云等主流正规品牌，后台一般同时兼容这两种生态，或者在 Windows/Mac 上用 V2RayN 一键切换内核即可省去手动转换的麻烦。

**Q2：开了 sing-box 的 TUN 模式之后，我还要不要同时打开「系统代理」？**
**不要同时开。** TUN 模式已经在网络层把所有支持或不支持系统代理的软件流量全盘接管了。同时打开系统代理没有任何加成，反而容易让浏览器把数据包先送到本地监听端口、又被内核规则折腾一遍，甚至在部分系统环境下引起回环卡顿。开了 TUN 就顺手把系统代理关掉。

**Q3：为什么我把 `.srs` 规则集写进配置，第一次启动时反而直接卡死或报错下载超时？**
因为官方的 `SagerNet/sing-geosite` 和 `SagerNet/sing-geoip` 规则集默认托管在 `raw.githubusercontent.com` 上。如果首次启动时网络处于无代理的直连状态，且该规则集设置了 `download_detour: "Proxy"`（此时 Proxy 还没连上）或者直连 GitHub 恰好被干扰，就会卡住。解决办法是：要么确保已有可用节点先拉取一次缓存下来，要么提前用可访问网络把常用的几个 `.srs` 文件下到本地目录，配置里改用 `"type": "local"`。

**Q4：我怎么确认自己的 sing-box 到底有没有发生 DNS 泄露？**
用开启了代理的浏览器打开 `browserleaks.com/dns` 或 `ipleak.net` 跑一次 DNS Leak Test。如果页面下方列出的 DNS 服务器全是**国内运营商或你家宽带所在省市的本地 DNS IP**，说明海外域名泄露到了本地解析；如果只显示你选用的海外加密 DNS（比如 Cloudflare / Google）或者节点所在地区的海外 DNS，说明分流和防泄露配置彻底生效。

**Q5：iPhone 上用免费官方的 SFI，和花钱买 Shadowrocket（小火箭）比到底差在哪？**
核心传输能力和协议支持上 SFI 一点不差，甚至对最新 `sing-box` 特性跟进更快、完全免费且没有山寨风险。差距主要在**易用性和订阅生态**：小火箭直接往里贴 Base64 通用链接就能出节点、自带可视化编辑规则和一键去广告模块，适合九成懒得碰配置的人；SFI 必须给它喂符合规范的 sing-box JSON 订阅（或自己用 Sub-Store 转换），更适合愿意花半小时把全家配置统一起来的玩家。

**Q6：我在公司内网或学校内网用 sing-box，为什么一开 TUN 连公司 OA 和内网 GitLab 都打不开了？**
九成是两个原因：第一，公司内网用了自定义的私有网段或者内网专属域名（比如 `oa.company.local`、`git.internal`），被 Fake-IP 拦下来发了个 `198.18.x.x` 假地址；第二，`route.rules` 里漏掉了内网段直连放行。在 `dns.rules` 里把公司内网域名后缀放进直连规则且排除出 Fake-IP，同时确保 `ip_is_private: true` 以及公司特定内网 CIDR 网段排在 `route.rules` 靠前位置走 `Direct`，内网就会立刻恢复秒开。

**Q7：为什么我复制了网上的“万能 sing-box 配置模板”，跑 `sing-box check` 却报一堆红色英文错误？**
绝大多数情况是因为**版本代差**。sing-box 从 `1.8` 到 `1.11` 再到 `1.12+` 经历过几轮大刀阔斧的语法清理：旧版的 `geosite`、`geoip`、`inbound.sniff`、`dns-out`、老式 `dns.servers` `address` 写法在新核心里已经逐步废弃甚至彻底移除。遇到报错先看终端第一行提示的字段名和版本号，对照 `sing-box.sagernet.org` 官方 Migration（迁移指南）改写对应字段，不要死磕两年前的博客老模板。

**Q8：手机端挂着 SFA 或 SFI，真的会比直连省电吗？会不会把我的梯子月度流量偷偷跑光？**
只要你在规则里配置好了 `geosite-cn`、`geoip-cn` 走 `Direct`（安卓端还可以顺手在 Per-App Proxy 里把微信、抖音、B 站、淘宝等国产耗流大户全部勾进 Bypass 绕过名单），这些国产应用的数据流连虚拟网卡都不会进，不仅**一丁点梯子流量都不会扣**，内核也不需要帮它们做加解密运算，后台续航表现往往比全局拦截或者频繁重连的劣质客户端稳得多。
