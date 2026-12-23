---
id: "pomodoro-timer"
title: "番茄百货：九宫格番茄钟"
summary: "九款实体器物风格的在线番茄钟，每款配专属 Web Audio 合成音效，支持自定义时长、专注便签与今日统计。"
purpose: "提供九种不同视觉质感与声音反馈的浏览器番茄钟，免登录、全本地运行，让专注计时更有器物手感。"
audience: "想用浏览器番茄钟专注学习或工作，又希望界面和音效各有性格的人。"
stage: "released"
useCases: ["productivity"]
provenance: "在线页面与 GitHub 公开仓库（2026-12-23 核对）"
limitations:
  - "时长设置、专注便签与今日统计仅保存在当前浏览器 localStorage，清除缓存或更换设备不会同步。"
  - "防息屏（Wake Lock API）、系统通知与 Web Audio 音效受浏览器权限及兼容性限制，不同终端表现可能略有差异。"
  - "仓库暂未附带开源协议（LICENSE）文件，且 GitHub 仓库简介仍为早期三风格描述；本轮仅核实线上页面与公开源码，未在各终端完整跑完所有计时周期。"
visibility: "public"
verification: "partial"
featured: false
links:
  - label: "在线访问"
    url: "https://wanqing.wang/pomodoro-timer/"
    kind: "demo"
  - label: "GitHub 仓库"
    url: "https://github.com/wwq0327/pomodoro-timer"
    kind: "repo"
changes:
  - date: "2026-12-23"
    summary: "重构上线为「番茄百货」九宫格版本（波普番茄、机械翻页、像素掌机、磁带随身听、彩虹拍立得、辉光管指令舱、街角贩卖机、票根打印机、胡桃木黑胶机），配备 9 套专属 Web Audio 合成音效、专注便签与跨款共享的今日累计统计。"
    evidenceUrl: "https://wanqing.wang/pomodoro-timer/"
dates:
  started: "2026-12-23"
  released: "2026-12-23"
  updated: "2026-12-23"
sourceIds: []
---

## 解决什么问题

市面上的网页番茄钟大多长着相似的极简倒计时界面，用久了缺少仪式感，也常常带着登录弹窗或多余依赖。

「番茄百货」把番茄钟做成 3×3 九宫格实体风格收藏：波普番茄、机械翻页、像素掌机、磁带随身听、彩虹拍立得、辉光管指令舱、街角贩卖机、票根打印机和胡桃木黑胶机。每款都配有专属 Web Audio 合成音效（到点铃声与按键音），支持按风格独立自定义专注/小憩/长休时长、单行专注便签直印在器物界面上、跨款共享的今日累计统计、防息屏（Wake Lock）、可选自动连播、系统通知与空格键快捷控制。

## 现在是什么状态

独立静态网站已基于 Astro 与 TypeScript 构建并上线，可直接访问 [wanqing.wang/pomodoro-timer/](https://wanqing.wang/pomodoro-timer/)；源码公开在 GitHub，免登录且离线可用。

## 限制

所有设置与今日累计记录均存于本机浏览器 `localStorage`，不提供跨设备同步；防息屏与系统通知依赖浏览器支持和授权。仓库尚未附带 `LICENSE` 文件，GitHub 仓库简介目前仍停留在早期的三风格说明，实际功能以最新源码与线上九宫格版本为准。
