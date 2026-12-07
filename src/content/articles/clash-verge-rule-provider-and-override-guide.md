---
title: "Clash Verge Rev 分流规则与覆写配置实战（2026）：国内直连、AI固定节点、内网零冲突"
description: "手把手教你用 Clash Verge Rev 的全局扩展覆写（Merge）功能自定义分流规则，实现国内软件全直连、ChatGPT/Claude/Gemini 自动走日本或美国、公司内网永不掉线，且每次更新订阅不丢失配置。"
category: "clients"
noteId: "TN-GUIDE-CLASH-RULES"
keywords: ["Clash分流规则怎么写", "Clash Verge Rev安装", "Clash订阅转换", "规则模式和全局模式区别"]
directAnswer: "不要直接修改订阅下载下来的 YAML 文件（下次更新订阅会被覆盖）。正确做法是在 Clash Verge Rev 左侧「订阅」页中使用「全局扩展覆写（Merge）」，把你的自定义 rules、fake-ip-filter 和 AI 策略组写进去，每次更新订阅都会自动合并生效。"
updatedDate: "2026-12-07"
sources:
  - "Mihomo (Clash Meta) 官方规则语法与 Clash Verge Rev 实操整理"
schemaType: "HowTo"
featured: false
relatedLinks:
  - label: "Clash Verge 完整百科"
    href: "/clients/clash-verge/"
  - label: "DNS污染与Fake-IP解析"
    href: "/knowledge/dns-guide/"
  - label: "AI工具网络访问指南"
    href: "/knowledge/ai-network-guide/"
---

## 为什么你辛辛苦苦改好的 Clash 规则，一点“更新订阅”就全没了？

这是刚上手 Clash Verge Rev 的用户最常踩的坑：右键打开订阅 YAML 文件手动加了十几条规则，当时生效了很开心；过两天一点「更新订阅」，软件重新从服务器拉了一份新配置，把你手写的规则全覆盖清零了。

解决这个问题的正确姿势，就是用 Clash Verge Rev 内置的 **「全局扩展覆写配置（Merge）」**。

---

## 一、常用 4 种 Clash 规则语法（记住这四个就够用一辈子）

| 规则类型 | 写法示例 | 含义 |
| --- | --- | --- |
| `DOMAIN` | `DOMAIN,chatgpt.com,AI` | 精确匹配单个域名 |
| `DOMAIN-SUFFIX` | `DOMAIN-SUFFIX,openai.com,AI` | 匹配主域名及所有子域名（最常用） |
| `DOMAIN-KEYWORD` | `DOMAIN-KEYWORD,anthropic,AI` | 域名里包含该关键词就匹配 |
| `IP-CIDR` | `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve` | 匹配局域网或指定 IP 网段直接放行 |

---

## 二、一套拿来即用的全局扩展覆写（Merge）实战模板

在 Clash Verge Rev 左侧「订阅（Profiles）」→ 找到「全局扩展覆写配置」右键编辑，填入以下内容保存即可：

```yaml
prepend-rules:
  # 1. 局域网与公司内网强制直连
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,lan,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve

  # 2. AI 工具强制走你指定的节点/策略组（避开香港）
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,chatgpt.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,anthropic.com,PROXY
  - DOMAIN-SUFFIX,gemini.google.com,PROXY
```

使用 `prepend-rules` 会把你的自定义规则插到最前面优先匹配，且以后无论你在光年梯、极连云、快狸或速界后台更新多少次订阅，这套自定义规则都会永久保留。
