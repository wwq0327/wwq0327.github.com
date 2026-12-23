---
id: "pingyu-helper"
title: "教师期末评语助手"
summary: "本地离线的学生期末评语组合生成与批量导出小工具，支持名单导入、六维特点选配、16 种卡片排版及 Word/Excel/PDF 导出。"
purpose: "帮教师在浏览器本地批量起草、微调和排版学生期末评语，减少重复录入，同时把学生名单与评语留在本机。"
audience: "需要批量撰写、质检、排版与导出学生期末评语的班主任和任课教师。"
stage: "released"
useCases: ["teaching", "productivity"]
provenance: "在线页面与 GitHub 公开仓库（2026-12-23 核对）"
limitations:
  - "完全在浏览器本地运行，数据保存在当前浏览器 localStorage，不提供云端同步；清理浏览器数据或换设备前需及时导出备份。"
  - "组合生成的评语仅作为起草初稿，仍需教师结合学生实际情况逐一复核与润色，不替代人工判断。"
  - "Word 导出采用 HTML 封装的 .doc 格式，在不同办公软件中的版式细节可能略有差异；仓库暂未附带开源协议（LICENSE），本轮仅核实线上页面与公开源码，未导入真实班级数据逐项实测。"
visibility: "public"
verification: "partial"
featured: false
links:
  - label: "在线访问"
    url: "https://wanqing.wang/pingyu-helper/"
    kind: "demo"
  - label: "GitHub 仓库"
    url: "https://github.com/wwq0327/pingyu-helper"
    kind: "repo"
changes:
  - date: "2026-12-23"
    summary: "上线本地离线静态站，包含评语工作台、六维特点与速记识别、16 种评语卡片排版、班级概览与质检，以及 Word / Excel / 打印 PDF 批量导出。"
    evidenceUrl: "https://wanqing.wang/pingyu-helper/"
dates:
  started: "2026-12-23"
  released: "2026-12-23"
  updated: "2026-12-23"
sourceIds: []
---

## 解决什么问题

期末给全班几十名学生写评语时，容易在重复措辞和格式整理上耗费大量时间；而把学生姓名和表现传到第三方在线工具，又会有隐私顾虑。

「教师期末评语助手」采用 Astro 静态壳加单文件原生 JavaScript（无外部运行时依赖），所有数据仅留在本机浏览器中。支持上传 `.xlsx` / `.csv` 名单或直接粘贴姓名（也内置 52 人示例班级体验）；在评语工作台按学习习惯、课堂表现、品德表现、做事态度、兴趣特长、成长变化六个维度勾选特点，并支持一句话速记识别、补充“专属小事”与自定义点评；自动匹配 9 种学生类型、3 档评语档位与简洁/标准/走心三档篇幅，并附带 16 种评语卡片排版、班级概览与质检，以及导出 Word（`.doc`）、Excel（`.xlsx`）和打印/导出 PDF。

## 现在是什么状态

独立静态网页已上线，可直接访问 [wanqing.wang/pingyu-helper/](https://wanqing.wang/pingyu-helper/)；源码公开在 GitHub。

## 限制

工具只生成可编辑的评语初稿，正式发出前仍需要老师逐一核对学生真实表现。所有内容存储在当前浏览器 `localStorage` 中，不上传服务器也不自动跨设备同步；仓库尚未附带 `LICENSE` 文件。
