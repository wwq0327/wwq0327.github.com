---
id: "tingchao-bili-music"
title: "听潮：B 站音乐桌面播放器"
summary: "本地运行的 B 站音乐桌面播放器（Electron + 原生 JS），只播视频独立音轨，收藏、历史与歌单留在本机。"
purpose: "把 B 站音乐区收进桌面播放器：浏览发现、搜索解析、直接播放独立音轨，并管理喜欢、历史、歌单与播放队列。"
audience: "习惯用 B 站听歌，希望有托盘常驻、只播音轨且数据留在本机的桌面端用户。"
stage: "released"
useCases: ["productivity"]
provenance: "官网介绍页、GitHub 公开仓库与 v2.2.0 Release（2026-12-19 核对）"
limitations:
  - "非官方个人项目，与哔哩哔哩无关；仅用于个人本地点播，不下载或分发音轨，不绕过大会员与付费内容。"
  - "v2.2.0 仅提供未签名的 Linux 安装包（.deb / .AppImage），未提供 Windows / macOS 安装包，也未配置自动更新。"
  - "Windows / macOS 可按仓库说明在本地运行 npm start；本轮仅核实公开仓库、Release 与官网页面可访问，未本机安装实测。"
visibility: "public"
verification: "partial"
featured: false
links:
  - label: "官网介绍"
    url: "https://wanqing.wang/tingchao-bili-music/"
    kind: "demo"
  - label: "GitHub 仓库"
    url: "https://github.com/wwq0327/tingchao-bili-music"
    kind: "repo"
  - label: "下载 v2.2.0（Linux）"
    url: "https://github.com/wwq0327/tingchao-bili-music/releases/tag/v2.2.0"
    kind: "download"
changes:
  - date: "2026-12-04"
    summary: "v2.2.0 发布：新增倍速播放、断点续播、响度均衡、分类导航设置页与皮肤包机制，并提供 Linux .deb 与 AppImage 安装包。"
    evidenceUrl: "https://github.com/wwq0327/tingchao-bili-music/releases/tag/v2.2.0"
  - date: "2026-12-19"
    summary: "官方介绍页上线于 wanqing.wang/tingchao-bili-music/。"
    evidenceUrl: "https://wanqing.wang/tingchao-bili-music/"
dates:
  started: "2026-12-02"
  released: "2026-12-04"
  updated: "2026-12-19"
sourceIds: []
---

## 解决什么问题

用浏览器在 B 站听歌，往往要带着完整视频页、弹幕和标签页。切后台、找历史记录、管理歌单和控制音质都不够顺手。

「听潮」是一个本地运行的桌面播放器：只播放视频的独立音轨，支持托盘常驻、播放队列、倍速、断点续播、定时关闭、响度均衡和皮肤切换；收藏、历史、歌单与播放统计存在本机文件中，口味画像只在本机内存里计算。

## 现在是什么状态

源码与官方介绍页 [wanqing.wang/tingchao-bili-music/](https://wanqing.wang/tingchao-bili-music/) 已上线。GitHub Release 当前最新版本为 `v2.2.0`（2026-12-04），提供 Linux `.deb` 和 `.AppImage` 安装包；Windows / macOS 可通过 `npm start` 本地启动。

## 限制

这是一个非官方个人项目，与哔哩哔哩无关，仅用于个人本地点播，不下载或分发音轨，不绕过大会员与付费内容。Release 安装包尚未做代码签名与公证，也未配置自动更新。
