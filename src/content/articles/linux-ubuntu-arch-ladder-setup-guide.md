---
title: "Linux 桌面与命令行梯子配置指南（2026）：Ubuntu / Arch / Debian 下 Clash Verge 与 Mihomo 实操"
description: "面向 Linux 用户的梯子完整配置手册：桌面端 Clash Verge Rev (.deb/.AppImage) 安装、无桌面服务器 Mihomo systemd 守护进程以及终端环境变量一键切换。"
category: "platform"
noteId: "TN-GUIDE-LINUX"
keywords: ["Linux梯子", "Linux梯子客户端", "Ubuntu梯子", "终端怎么走梯子代理"]
directAnswer: "Ubuntu / Debian / Arch / Fedora 桌面用户直接安装 Clash Verge Rev 即可一键开启 TUN 模式；无桌面环境或极简主义用户推荐使用 Mihomo 或 sing-box 配合 systemd 后台运行，并通过 ~/.bashrc 快捷别名管理终端代理。"
updatedDate: "2026-12-07"
sources:
  - "TiziNotes Linux 桌面与服务器实操整理"
schemaType: "HowTo"
featured: false
relatedLinks:
  - label: "Linux 梯子客户端总览"
    href: "/platform/linux/"
  - label: "程序员全栈代理配置"
    href: "/articles/developer-git-docker-cursor-proxy-guide/"
  - label: "TUN模式与系统代理区别"
    href: "/knowledge/tun-vs-system-proxy/"
---

## 一、Linux 桌面端：Clash Verge Rev 一键安装

- **Ubuntu / Debian**：从 GitHub Releases 下载 `.deb` 包，执行 `sudo apt install ./clash-verge_*.deb`；
- **Arch Linux**：直接通过 AUR 安装 `yay -S clash-verge-rev-bin`；
- **开启 TUN 虚拟网卡**：在左侧「设置」启用服务模式后直接打开 TUN，浏览器、VS Code、Docker 与终端自动按规则分流。

## 二、终端快捷环境变量与 apt / git 提速

在 `~/.bashrc` 或 `~/.zshrc` 中添加：
```bash
alias pxon='export http_proxy=http://127.0.0.1:7897 https_proxy=http://127.0.0.1:7897 all_proxy=socks5://127.0.0.1:7897'
alias pxoff='unset http_proxy https_proxy all_proxy'
```
如需 `apt` 走代理，可临时执行 `sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7897" update`。
