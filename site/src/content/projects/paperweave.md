---
id: "paperweave"
title: "拾题成卷 PaperWeave"
summary: "面向教师的本地题库桌面应用：从原卷 PDF 录题、拆题打标签，到检索选题、组卷和打印。"
purpose: "把原卷、题目整理、选题和打印放进一个本地工作流，题库与数据留在本机。"
audience: "需要长期积累题目、准备练习卷和答案卷的教师。"
stage: "prototype"
useCases: ["teaching", "productivity"]
provenance: "GitHub 公开仓库 README 与扫描 PDF 自动录题合并记录（2026-11-08 核对）"
limitations:
  - "仍在开发，GitHub 尚未发布公开安装包。"
  - "扫描录题已用合成样卷和固定模型响应跑通，真实试卷的漏题、裁图和答案匹配仍待验收。"
  - "Windows 实测和纸样复核仍待完成。"
visibility: "public"
verification: "partial"
featured: true
links:
  - label: "GitHub 仓库"
    url: "https://github.com/wwq0327/PaperWeave"
    kind: "repo"
changes:
  - date: "2026-11-06"
    summary: "扫描 PDF 和混合 PDF 的自动录题流程已合入，加入本机裁图与答案关联。"
    evidenceUrl: "https://github.com/wwq0327/PaperWeave/pull/162"
dates:
  started: "2026-11-04"
  released: null
  updated: "2026-11-06"
sourceIds:
  - "github-paperweave"
---

## 解决什么问题

教师手里的题目常常分散在原卷 PDF、文件夹和不同的表格里。整理、选题、组卷、打印各用一套方式，换一台机器又要重新收拾。

PaperWeave 想把这些步骤放进一个本地应用：录题、拆题、打标签、检索、组卷，最后生成学生卷与教师答案卷。

## 现在是什么状态

开发版本已接入扫描 PDF 与混合 PDF 的整卷录题流程。程序会区分文字页和扫描页，按识别结果在本机裁图，并尝试把另附的答案文件匹配到原题和小问。遇到裁图失败或答案对应不明确的情况，会留下待复核项。GitHub 暂无公开安装包。

## 限制

扫描录题的公开测试使用合成样卷与固定模型响应。真实试卷中的漏题、裁图和答案匹配情况还需要用真实样本验证。
