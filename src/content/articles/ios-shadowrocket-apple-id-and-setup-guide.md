---
title: "iPhone / iPad 小火箭（Shadowrocket）完整配置指南（2026）：正版获取、扫码导入与防断连设置"
description: "手把手教你在 iPhone 与 iPad 上配置 Shadowrocket（小火箭）：非国区 App Store 正版获取要点、梯子订阅扫码导入、全局路由配置模式、自动更新订阅与省电技巧。"
category: "platform"
noteId: "TN-GUIDE-IOS-SR"
keywords: ["小火箭梯子", "小火箭怎么添加订阅", "iPhone梯子", "iPad梯子怎么用", "Shadowrocket梯子"]
directAnswer: "iPhone/iPad 使用 Shadowrocket（小火箭）只需四步：1）用非国区 Apple ID 在 App Store 购买正版（切勿下企业签名盗版）；2）点右上角 + 号选 Subscribe 粘贴订阅链接；3）首页「全局路由」选「配置（Config）」；4）测速选低延迟节点并打开顶部开关。"
updatedDate: "2026-12-07"
sources:
  - "TiziNotes 移动端客户端实验室实操整理"
schemaType: "HowTo"
featured: false
relatedLinks:
  - label: "Shadowrocket 小火箭百科"
    href: "/clients/shadowrocket/"
  - label: "iOS 梯子客户端指南"
    href: "/platform/ios/"
  - label: "2026梯子排行榜"
    href: "/ladder/ranking/"
---

## 一、下载正版小火箭唯一安全姿势

在 iPhone / iPad 上，**Shadowrocket（俗称小火箭）** 是生态最完善、协议更新最快的代理客户端（约 $2.99 一次性买断）。下载时只认准一条安全底线：
- **务必在 App Store 切换至美区、港区或日区 Apple ID 购买正版**（注意：只在 App Store 里切换账号，**千万不要在手机「设置 → iCloud」里登录陌生共享账号**，以免锁机）。
- 绝对不要在网页上下载所谓“免费企业签名版小火箭”，既容易掉签闪退，又存在隐私泄露风险。

---

## 二、五步完成梯子订阅导入与规则分流

1. 打开小火箭，点击右上角 **+** 号；
2. 第一行 **类型（Type）** 选择 **Subscribe（订阅）**；
3. 在 **URL** 栏粘贴你的梯子订阅链接（例如 #1 光年梯、#2 极连云、#3 快狸等后台复制的链接），**备注**随便填品牌名，点右上角 **完成**；
4. 回到首页，点击 **全局路由** → 选择 **配置（Config）**（等同于规则模式，国内微信/抖音/淘宝全直连，海外自动走代理）；
5. 点击 **连通性测试**，选一个绿色低延迟节点（用 ChatGPT / Claude 记得避开香港，选日本/新加坡/美国），打开顶部总开关即可。

---

## 三、两个让小火箭更好用的隐藏设置

- **开启「打开时自动更新订阅」**：点底部「设置 → 订阅 → 打开时更新」，以后每次进小火箭自动拉取最新节点 IP，再也不用手动刷新；
- **关闭「按需连接」冲突**：如果平时频繁在 Wi-Fi 和 5G 间切换导致偶尔断流，可以在「设置 → 按需连接」里按需调整，或在节点列表里开启「故障转移」。
