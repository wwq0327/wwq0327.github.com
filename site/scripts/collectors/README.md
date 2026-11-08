# GitHub 只读采集

该工具只采集显式配置的仓库 README 和 release，生成内部快照及候选差异，不修改站点、不发布、不发信。示例三项为已在站点展示的项目，并不批准其他候选项目。配置文件使用 `repositories` 数组，格式为 `owner/repo`。

```sh
node site/scripts/collectors/github.mjs site/scripts/collectors/github.example.json /private/path/github-state.json /private/path/github-report-unique.json
node --test site/scripts/collectors/github.test.mjs
```

可通过环境变量 `GITHUB_TOKEN` 提高 GitHub API 限额；不要将凭据放入配置或命令行。报告路径每次必须不同，报告与状态含来源正文，应保存在公开仓库和构建目录之外。首次成功只建立基线；之后记录新增、变更及消失的 ID。消失只提示复查，不自动删除。单仓库失败保留其上次成功状态，返回非零；其他成功的仓库仍会更新。报告先写入，再更新状态；采集状态不代表站点已发布，报告应保留供人工处理。同一状态文件采用锁阻止并发；若进程被强制终止，确认没有采集运行后才能手动删除旁边的 `.lock` 文件。每次更新网站前依次检查此前保存的报告，处理结果记录在维护记录中；报告不因采集完成而自动清除，采集状态与发布状态分开。

只处理明确选定的仓库，不自动发现或收录其他仓库。支持 Release 分页；报告文件就是待处理清单；尚无 AI 编辑、调度或生产部署。README 的源时间留空，不把仓库 push 时间当正文修改时间。快照不进入网站公开出口；发布前仍须独立确认公开范围、事实与日期。

## Sourcebase 已选文章

`sourcebase.example.json` 列当前已上站的 6 篇；另从发布台账里已标记 published 的本人文章生成候选，仅核查 `published/` 的对应文件，不递归扫描其他资料。候选不等于获准在本站公开；要正式纳入需先核实，再加入清单。根目录可按机器调整，指向 Sourcebase 的 `content` 目录。

```sh
node site/scripts/collectors/sourcebase.mjs /path/to/Sourcebase/content site/scripts/collectors/sourcebase.example.json /private/path/sourcebase-state.json /private/path/unique-sourcebase-report.json
node --test site/scripts/collectors/*.test.mjs
```

程序核对指定文件的 published 类型、与索引中对应编号、文件链接及 published 状态；文件状态为 final 或未填写时，以台账发布记录交叉确认，draft 等状态仍隔离。记录哈希与增量。新加入清单的文章在首次基线之后标记为新增；来源缺失或发布状态不一致时保留旧状态并提示复核。报告仅输出编号、标题、已知日期和原文链接，不输出正文、编辑注释或内部字段；未知发布时间为 null。报告是审核材料，不会自动发布，正文或摘要需要单独审查后再人工整理。状态和每次唯一报告保存在公开仓库之外，按报告先后检查并记录处理结果；锁文件的处理同 GitHub 采集。此工具本身不提供定时运行或自动发布。
