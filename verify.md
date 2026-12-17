更新于 2026-12-17 16:38 上海时间。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 25 / 25 通过 | node tests/*.test.cjs → tests/unit_result.json |
| 交互测试（本地） | 31 / 31 通过 | node tests/ui.cjs http://localhost:PORT/ → tests/ui_result.json |
| 交互测试（线上） | 31 / 31 通过 | node tests/ui.cjs https://wulinjun007.github.io/chat-12-eldercare-procurement-db/ |
| 试跑 t1（sqlite-utils 4.4 + datasette 0.65.7） | 实测通过（中文全文检索有缺口） | trials/t1_result.json |
| 试跑 t2（open-contracting/standard release-schema + jsonschema） | 实测通过 | trials/t2_result.json |
| 试跑 t3（itemsjs 2.4.4） | 实测通过（中文查询需自带分词） | trials/t3_result.json |
| 部署 | main 0a2c4c7 · gh-pages e16a89c（Pages 只从 gh-pages 提供，含 .nojekyll）。这是本次更新前的最终提交；更新本行会产生新提交，以仓库最新提交为准 | GitHub 连接器 pushFiles（整批一次提交，未逐文件上传） |

### curl HEAD

```
# curl -sI，2026-12-17 16:32 上海时间
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/.nojekyll
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/index.html
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/app.js
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/styles.css
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/report.md
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/README.md
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/LICENSE
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/iterations/ROUND_LOG.md
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/media/branches.svg
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/media/hero-ai.svg
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/media/sketch-ai.svg
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/media/repos/01.svg
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/samples/verified-repos.json
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/lib/procure.js
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/data/records.js
```

### 说明

- 插图为二进制 JPEG，连接器只能推送文本，所以把压缩后的图以 data URI 包进 media/hero-ai.svg、media/sketch-ai.svg（仍是同一张 AI 生成图）；原图与截图保留在本地 /workspace/chat-sites/12-eldercare-procurement-db/，没有上传。
- GitHub 读取（仓库核验）走连接器，无法直接套 shell 的 flock，改为同一单元内串行、每次间隔 ≥1.1 秒；推送期间由后台进程持有 /tmp/sidebiz-github.lock 与 /tmp/sidebiz-push.lock，浏览器测试套 /tmp/sidebiz-browser.lock。
- trials/node_modules 未推送；重跑请先 npm i。
