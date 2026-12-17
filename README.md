# 养老采购案例库（对话 12）

在线：https://wulinjun007.github.io/chat-12-eldercare-procurement-db/

15 条养老与生活协助采购案例（助浴、居家生活协助、适老化改造、预约与服务协调），整理成同一张表：能筛、能估、能导出。全部来源：用户 Grok 对话，**未独立核验**，没有原文链接，引用前请回原公告核对。

## 页面

- **首屏**：一句大标题 + 1 张 AI 示意插图（已标注）+ 4 个品类格 + 34 格省份地图，全部可点，点了带着条件跳到检索台。
- **数据速览**：四张手绘的 HTML/CSS 图表——单价（按品类 × 计价单位分行）、项目预算横条、省份格网地图、七种结算方式。每个点都能点回检索台看那一条案例。
- **检索案例**：服务类型、地区、关键词（子串 AND）叠加筛选；两个开关（只看写了预算 / 只看据实结算）；CSV 导出。
- **估算预算**：人数、次数、单价、管理费、保险 → 合计、人均、与同类项目的位置、越界提醒。建议值，不是报价。
- **验收清单**：按品类生成，可勾选（带进度条），可复制。
- **开源工具链**：从公告到检索的五个环节；14 个仓库的评分卡（数据在 `samples/verified-repos.json`）；前四名的试跑结果；延伸 22 个相关仓库（`data/related-repos.json`）。
- **全球参考**：14 条开放合同数据、长期照护、健康老龄化、无障碍方面的官方来源（`data/global.json`），链接逐个核对过。
- **完整报告**：`report.md` 的十节内容，页面里的目录会跟着滚动高亮。

## 构建与测试

零依赖，只要 Node：

```bash
node build.cjs                 # data/ + src/ + lib/render.js → index.html、report.md
node tests/procure.test.cjs    # 引擎单测
node tests/build.test.cjs      # 构建产物检查（标签闭合、锚点、计数……）
node tests/ui.cjs <url>        # 交互测试，需要 playwright（tests/pw.cjs 会自动找本机安装）
node tests/shots.cjs <url> <out> [1440,834,390]   # 逐节截图
python3 -m http.server 8712 --bind 127.0.0.1      # 本地预览
```

`build.cjs` 里所有统计数字都从 `data/records.js` 推出来；图表数据和案例对不上（比如某条案例分进了两个结算组）会直接报错，不生成页面。

## 目录

| 路径 | 内容 |
|---|---|
| `data/records.js` | 15 条案例、4 个品类（含颜色与图标名）、参考单价、验收清单 |
| `data/related-repos.json`、`data/global.json`、`data/trials.json` | 延伸仓库、全球参考、试跑结果 |
| `lib/procure.js` | 检索 / 估算 / 清单 / CSV 引擎（MIT，无网络调用） |
| `lib/render.js` | 共用卡片模板：构建时预渲染一次，浏览器里筛选用同一份 |
| `src/` | 构建源码：`model.cjs`（统计与断言）、`charts.cjs`（四张图）、`page.cjs`（整页）、`markdown.cjs`、`icons.cjs` + `icons.json`、`report.md`（报告正文） |
| `app.js`、`styles.css` | 交互与样式 |
| `tests/`、`trials/`、`samples/`、`iterations/` | 测试、试跑脚本、仓库核验数据、迭代记录 |

## 设计

苹果产品页的做法：系统字体（SF Pro、苹方），黑 / 浅灰 / 白三段底色交替，大标题配大数字；四类服务各有一个图标和一种颜色（助浴 青蓝 `#0c7686`、居家 橙 `#b04e00`、改造 绿 `#197a32`、预约 紫 `#7a3db8`，深色区用亮色变体，对比度都不低于 4.5:1）。

动效只有两类：图表第一次进入视口时画一次；交互反馈（分段控件滑块、开关、复选框对勾、估算结果落位、筛选后的卡片）。不做逐段淡入；系统开启“减少动态效果”时全部关闭。

图标：Lucide（ISC）与 Primer Octicons 的 GitHub 标志（MIT），在 `src/icons.json` 里；`scripts/sync-icons.cjs` 可重新从 lucide-static 生成。字体用系统自带的，不加载外部资源。

## 许可

代码 MIT（见 LICENSE）。数据与报告内容来自用户提供的对话，未独立核验。
