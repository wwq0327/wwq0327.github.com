# 发布故障隔离演练

```sh
node --test site/scripts/release/isolation.test.mjs
```

测试只建立系统临时目录中的独立 Git 仓库，不接触真实网站。它检查构建失败不推送、真实 Git hook 拒绝推送保留旧版本、候选推送后验收失败，以及以新提交恢复原有内容。它验证 Git 故障情景，并不等同于 GitHub Pages 或线上回退验收；正式发布仍需检查真实目标、批准内容和线上版本，依授权操作。
