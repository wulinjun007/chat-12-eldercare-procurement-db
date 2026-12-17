更新于 2026-12-18 上海时间。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 25 / 25 通过 | `node tests/procure.test.cjs` → tests/unit_result.json |
| 构建产物检查 | 15 / 15 通过 | `node tests/build.test.cjs` → tests/build_result.json（标签闭合、锚点、重复 id、外链 https、无外部脚本、无 emoji 等） |
| 交互测试（本地） | 51 / 51 通过 | `node tests/ui.cjs http://127.0.0.1:8712/` → tests/ui_result.json |
| 交互测试（线上） | 51 / 51 通过 | `node tests/ui.cjs https://wulinjun007.github.io/chat-12-eldercare-procurement-db/` → tests/ui_result_live.json |
| 外部链接核对 | 非 GitHub 14 条中 13 条直接 200/202，CDC 一条对 curl 返回 403（浏览器可开，正文已读到）；GitHub 38 条全部存在 | 2026-12-17～18 逐个请求；见 data/global.json 与 data/related-repos.json 的 note |
| 试跑 t1（sqlite-utils 4.4 + datasette 0.65.7） | 实测通过（中文全文检索有缺口） | trials/t1_result.json |
| 试跑 t2（open-contracting/standard release-schema + jsonschema） | 实测通过 | trials/t2_result.json |
| 试跑 t3（itemsjs 2.4.4） | 实测通过（中文查询需自带分词） | trials/t3_result.json |
| 部署 | 改版提交 a003752 已推送到 main 与 gh-pages（两个分支内容一致，Pages 只从 gh-pages 提供，含 .nojekyll）；本行更新会产生新提交，以仓库最新提交为准 | git push，Pages 构建状态 built（commit a003752） |

### 改版改了什么（相对上一版）

- 视觉：导视牌风格 → 苹果产品页式（系统字体、黑 / 浅灰 / 白三段底色、大标题配大数字）。四类服务各有一个图标和配色，浅底与深底两套色值都按 4.5:1 对比度选过。
- 新增：数据速览（4 张手绘 HTML/CSS 图）、开源工具链（流程 + 14 张评分卡 + 3 个试跑 + 22 个延伸仓库）、全球参考（14 条官方来源）、报告目录与滚动高亮。
- 交互：分段控件、开关、步进器 + 滑杆、清单进度条、从图表 / 首屏带着条件跳到检索台、手机折叠菜单。
- 工程：`node build.cjs` 零依赖构建，页面统计数字全部从 data 推出并在构建时断言；`lib/render.js` 两端共用；`tests/build.test.cjs` 新增。
- 删去：上一版的 14 张 SVG 评分卡、三分支图、写字板示意图（`media/sketch-ai.svg`）以及旧构建脚本 `_template.html`、`_extra.cjs`；首屏浴室图改为直接引用 `media/hero-ai.jpg`。

### 截图

`node tests/shots.cjs http://127.0.0.1:8712/ screenshots 1440,834,390` 逐节截图（1440 / 834 / 390 三个宽度），截图按“减少动态效果”渲染。本地保存，未上传。

### curl HEAD

```
# curl -sI，2026-12-18 上线后
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/index.html
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/styles.css
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/app.js
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/data/records.js
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/lib/procure.js
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/lib/render.js
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/media/hero-ai.jpg
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/report.md
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/verify.md
200 https://wulinjun007.github.io/chat-12-eldercare-procurement-db/data/global.json
```
