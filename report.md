# 对话 12｜资产 40 养老与生活协助采购数据库：「苹果产品页」改版 · 完整报告

在线页面：https://wulinjun007.github.io/chat-12-eldercare-procurement-db/  
仓库：https://github.com/wulinjun007/chat-12-eldercare-procurement-db  
来源对话：用户 Grok 对话「养老采购数据库检索」（导出于 /workspace/grok_chats/12.md）

> **数据来源说明**：本站 15 条采购案例、价格区间、验收要点全部摘自这段 Grok 对话。来源：用户 Grok 对话，未独立核验。按约定，这次没有访问中国政府采购网或任何第三方平台，所以每条案例都没有原文链接，使用前必须回原公告逐条核对。价格、阈值标「建议值」，判断标「推断」。时间均为上海时间。

## 01 需求重写

### 专家 4 问

| 问题 | 回答 |
|---|---|
| 这个数据库给谁用？ | 三类人：想投标居家养老 / 助浴 / 适老化项目的小服务商；做智慧养老平台的产品经理；街道和民政的经办人（写采购需求时参考同类项目）。共同需要是“同类项目花了多少钱、怎么验收”（推断）。 |
| “真实采购需求”的最小记录单位是什么？ | 一个采购包：地区、年份、品类、预算（万元）、单价区间、计价单位、数量要求、结算方式、验收条款、引用标准、原文链接。缺原文链接的记录只能算线索。 |
| 最难的部分在哪？ | 不是搜集，而是核验与归一：同样是“助浴”，有按人次、按月、按包的；有的写最高限价，有的写成交价。不归一单位就没法比较（推断）。 |
| 交付成什么形态？ | 一个可检索、可估算、可导出的小库：结构化记录 + 检索台 + 预算估算 + 验收清单生成。数据格式向 OCDS 开放合同数据标准靠拢，以后能接入更多来源。 |

### 重写后的需求（①–⑤）

① 目标：把助浴、居家生活协助、适老化改造、预约与服务协调四类公开采购案例整理成统一字段的小数据库，让使用者在 1 分钟内查到同类项目的预算区间和验收要求。  
② 范围：首批 15 条（全部来自对话，未核验）；字段 13 个；四类各有单价区间与验收清单模板；与 08 号“采购信号”站分工——本站只做养老与生活协助。  
③ 交付物：网页「采购案例检索台」（分面筛选 + 关键词 + 预算估算 + 验收清单 + CSV 导出）、本报告、可复跑的 datasette / OCDS 试跑脚本。  
④ 验收：检索与估算单测 25 条全过；中文关键词检索结果与子串匹配一致；CSV 13 列可被表格软件打开；每条记录带“未独立核验”标记；页面 HTTP 200。  
⑤ 约束：不抓取第三方平台；不展示任何个人信息；预算估算只是建议值，不能当报价；正式使用前逐条补原文链接。

### 和 HMI 主线的关系

关系较弱：这是 B2G 数据产品，不是座舱交互。可迁移的只有两点：适老化“大字、高对比、少层级”的界面规范（与座舱驾驶中可读性要求相通），以及服务预约调度流程的状态设计（推断）。建议把它当副业数据资产，不放进 HMI 作品集主线。

## 02 年薪分层 AI 思维（全部为推断）

| 层级 | 怎么用 AI 做这件事 | 评估闭环 | 对抗检查 | 目标函数 |
|---|---|---|---|---|
| 30–80w | 让 AI 搜一遍公告并列表（就是这段 Grok 对话） | 抽 3 条回原文核对 | 问 AI“哪几条你最不确定” | 条数 |
| 100–300w | 统一字段 + 单位归一 + 检索估算工具（本站） | 每条记录核验状态；估算结果与新公告比对误差 | 故意喂单位混乱的记录，看归一是否出错 | 核验率、估算误差 |
| 500w–千万 | 订阅式采购情报：新公告自动摘录 → 人工复核 → 推送给服务商 | 订阅用户的投标命中率 | 防止摘录幻觉：每个数字必须能定位到原文段落 | 付费续订率 |
| 上亿 | 养老服务供需平台：采购、派单、验收数据闭环 | 服务质量与财政绩效评价 | 合规审计、数据安全 | 服务覆盖人数 × 质量 |

注：层级只是思维方式对照，不代表做这件事能挣到对应收入。

## 03 GitHub 仓库核验

核验时间 2026-12-17 15:01 上海时间；通过 GitHub 连接器逐个读取仓库信息与最新提交，串行、间隔 ≥1.1 秒；GitHub 显示 NOASSERTION 的仓库另读了 LICENSE 原文。选的是“采集 → 结构化 → 校验 → 发布 → 检索”这条链上的工具。分数是我按本方向需要打的，属于推断。爬虫类工具（scrapy、crawlee、kingfisher-collect）只评估、不试跑，因为这次约定不抓第三方平台。

权重：适配 40 / 协同 30 / 追踪恢复 20 / 维护许可 10。

| # | 仓库 | ★ | 许可证 | 最新提交（上海时间） | 适配/协同/追踪/维护 | 总分 | 标注 | 用途 | 说明 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [simonw/datasette](https://github.com/simonw/datasette) | 11823 | Apache-2.0 | 1b5acfa · 2026-12-17 00:07 | 36 / 26 / 16 / 10 | **88** | 实测通过 | 把案例库发布成可查询网页 + JSON API | t1：按类型筛选 5 条；发现中文全文检索漏召回（助浴 3/7） |
| 2 | [simonw/sqlite-utils](https://github.com/simonw/sqlite-utils) | 2292 | Apache-2.0 | ede1f8f · 2026-12-15 06:40 | 36 / 24 / 16 / 10 | **86** | 实测通过 | CSV/JSON 一条命令入库 + 全文索引 | t1：15 条入库，FTS5 建索引 |
| 3 | [open-contracting/standard](https://github.com/open-contracting/standard) | 162 | Apache-2.0（LICENSE 原文） | e21c055 · 2026-12-09 11:33 | 34 / 26 / 14 / 8 | **82** | 实测通过 | OCDS 开放合同数据标准：统一字段与编号 | t2：15 条转 OCDS release 全部通过校验，2 个反例被拦下 |
| 4 | [itemsapi/itemsjs](https://github.com/itemsapi/itemsjs) | 410 | Apache-2.0 | c0c7587 · 2026-11-17 00:36 | 32 / 22 / 12 / 9 | **75** | 实测通过 | 浏览器内分面检索（类型/地区/结算） | t3：分面正确；中文关键词检索 0 命中，需自带分词 |
| 5 | [simonw/datasette-lite](https://github.com/simonw/datasette-lite) | 425 | Apache-2.0 | 6c1a3ee · 2026-12-16 14:17 | 30 / 24 / 12 / 9 | **75** | 官方演示可见 | 纯浏览器跑 Datasette（Pyodide），免服务器 | 未试跑 |
| 6 | [frictionlessdata/frictionless-py](https://github.com/frictionlessdata/frictionless-py) | 864 | MIT | a89290d · 2026-11-24 19:54 | 28 / 22 / 14 / 10 | **74** | 源码或文档可见 | 数据包描述与字段校验 | 未试跑 |
| 7 | [open-contracting/kingfisher-collect](https://github.com/open-contracting/kingfisher-collect) | 23 | BSD-3-Clause | 84a11c5 · 2026-12-12 14:28 | 30 / 20 / 15 / 8 | **73** | 源码或文档可见 | 按 OCDS 批量采集各国采购数据的爬虫框架 | 只覆盖已发布 OCDS 的数据源，未试跑 |
| 8 | [jsvine/pdfplumber](https://github.com/jsvine/pdfplumber) | 10982 | MIT | af4c1b1 · 2026-11-21 10:32 | 30 / 18 / 14 / 10 | **72** | 源码或文档可见 | 从招标/成交 PDF 抽表格与验收条款 | 未试跑 |
| 9 | [scrapy/scrapy](https://github.com/scrapy/scrapy) | 65915 | BSD-3-Clause | 585bfec · 2026-12-17 03:36 | 26 / 20 / 16 / 10 | **72** | 源码或文档可见 | 通用爬虫框架（需遵守站点规则） | 本次未抓取任何站点 |
| 10 | [apify/crawlee](https://github.com/apify/crawlee) | 26771 | Apache-2.0 | 0fc9ed9 · 2026-12-17 00:52 | 24 / 20 / 16 / 10 | **70** | 源码或文档可见 | 带队列与重试的抓取框架 | 本次未抓取任何站点 |
| 11 | [datacontract/datacontract-cli](https://github.com/datacontract/datacontract-cli) | 1137 | MIT | 91544c8 · 2026-12-14 18:22 | 22 / 20 / 14 / 10 | **66** | 源码或文档可见 | 数据契约测试，适合库更新时守字段 | 未试跑 |
| 12 | [nextapps-de/flexsearch](https://github.com/nextapps-de/flexsearch) | 13822 | Apache-2.0 | f7ed963 · 2026-05-29 16:32 | 26 / 18 / 12 / 9 | **65** | 源码或文档可见 | 前端全文检索，支持自定义分词 | 未试跑 |
| 13 | [meilisearch/meilisearch](https://github.com/meilisearch/meilisearch) | 60233 | MIT + BSL-1.1（部分） | aec2b6e · 2026-12-16 16:00 | 24 / 20 / 14 / 6 | **64** | 源码或文档可见 | 服务端检索，中文分词较好 | MIT 为主，部分企业版为 BSL 1.1（已读 LICENSE） |
| 14 | [OpenDataServices/cove](https://github.com/OpenDataServices/cove) | 47 | 待核验 | c919f63 · 2026-06-11 18:33 | 24 / 18 / 12 / 0 | **54** | 待核验 | OCDS 等数据的在线转换与校验工具 | GitHub 显示 NOASSERTION，仓库根目录未找到 LICENSE 文件，许可待核验 |

每个仓库的评分卡在网页的“开源工具链”一节（index.html#repos），原始数据在 samples/verified-repos.json。

### Top3 试跑

| 试跑 | 仓库 | 做了什么 | 结果 | 状态 |
|---|---|---|---|---|
| t1 | sqlite-utils 4.4 + datasette 0.65.7 | 15 条案例建 SQLite 库、开 FTS5 全文索引，用 datasette --get 查询（不启动对外服务） | 15 行入库，助浴类 5 行，按类汇总正常。FTS 搜“一户一档”1 条；但搜“助浴”只命中 3 条，子串匹配是 7 条。 | 实测通过（中文检索有缺口） |
| t2 | open-contracting/standard 1.1.5 release-schema | 把 15 条转成 OCDS release，用 jsonschema 校验 | 15 条全部通过；2 个故意写错的反例都被拒绝。验收条件、结算方式在 OCDS 里没有现成字段，要放扩展。 | 实测通过 |
| t3 | itemsapi/itemsjs 2.4.4 | 15 条做分面 + 关键词检索 | 分面 4 类正确。中文查询“助浴”“一户一档”都是 0 条，它默认按空格分词。 | 实测通过（中文需自带分词） |

### 最值得移植的机制

**OCDS 的“一个采购流程一个 ocid，每次变更发一条 release”**：采购公告、更正、成交、合同、验收各是一条带时间戳的记录，合并后得到最新状态，历史不丢。养老项目常见“公告预算 → 成交价 → 据实结算”的变化，用这个机制就能同时保留三个数字。发布端用 datasette 把 SQLite 直接变成可查询网页和 JSON 接口。

### 延伸：相关仓库与全球参考（2026-12-17 补）

改版时用 GitHub 搜索接口补查了两类东西，原始数据在 data/related-repos.json 和 data/global.json。

**相关仓库。** 用 eldercare、aged care、long-term care、aging in place、适老化 等关键词检索，没有找到与养老采购直接相关、500 星以上的专门仓库。能用的都是通用工具，按环节分如下（只读了仓库信息和说明，没有试跑；星数、许可证、最近推送是 2026-12-17 的查询结果）：

**开放合同与采购数据（8）**：[open-contracting/ocdskit](https://github.com/open-contracting/ocdskit) ★19，BSD-3-Clause —— 库变大后，用它在命令行批量整理 OCDS 数据；[open-contracting/ocds-merge](https://github.com/open-contracting/ocds-merge) ★9，BSD-3-Clause —— “一次变更一条 release”落地的代码，可直接照着写；[open-contracting/cardinal-rs](https://github.com/open-contracting/cardinal-rs) ★14，MIT —— 样本够多以后，用它算单项报价是否异常；[open-contracting/data-registry](https://github.com/open-contracting/data-registry) ★6，BSD-3-Clause —— 查哪些国家、哪些领域已经开放了采购数据；[OpenDataServices/flatten-tool](https://github.com/OpenDataServices/flatten-tool) ★113，MIT —— 经办人用表格录入，程序端用 JSON，两边不用重录；[openprocurement/openprocurement.api](https://github.com/openprocurement/openprocurement.api) ★117，Apache-2.0 —— 公开采购从公告到成交全程开放接口的现成样板；[OP-TED/eForms-SDK](https://github.com/OP-TED/eForms-SDK) ★96，CC-BY-4.0 —— 公告字段怎么标准化的参考（字段表和校验规则）；[guangshu100/BidMaster-Pro](https://github.com/guangshu100/BidMaster-Pro) ★518，AGPL-3.0 —— 站在投标方视角看同一批公告能做什么（仅评估，未试跑）

**静态发布与浏览器内检索（5）**：[sql-js/sql.js](https://github.com/sql-js/sql.js) ★13,702，MIT（LICENSE 原文） —— 案例超过几百条后，把 records.js 换成 SQLite 文件；[phiresky/sql.js-httpvfs](https://github.com/phiresky/sql.js-httpvfs) ★3,714，Apache-2.0 —— 和本站部署方式一致，迁移成本最低；[duckdb/duckdb-wasm](https://github.com/duckdb/duckdb-wasm) ★2,184，MIT —— 需要多表关联和聚合时再考虑；[Pagefind/pagefind](https://github.com/Pagefind/pagefind) ★5,628，MIT —— 给报告和说明文档加站内搜索；[lucaong/minisearch](https://github.com/lucaong/minisearch) ★6,237，MIT —— 可配中文分词，替代现在的子串匹配

**中文与行政区划（2）**：[fxsjy/jieba](https://github.com/fxsjy/jieba) ★35,272，MIT —— 给检索库配分词，解决“助浴”只命中 3 条的问题；[modood/Administrative-divisions-of-China](https://github.com/modood/Administrative-divisions-of-China) ★21,036，WTFPL —— 地区分面从省级扩到市级的现成数据

**发布与图表（3）**：[simonw/datasette-graphql](https://github.com/simonw/datasette-graphql) ★113，Apache-2.0 —— 案例库要被别的系统调用时用；[simonw/datasette-cluster-map](https://github.com/simonw/datasette-cluster-map) ★103，Apache-2.0 —— 数据带上经纬度后，地区分布可以换成真地图；[apache/echarts](https://github.com/apache/echarts) ★67,973，Apache-2.0 —— 本站的图是手写 HTML/CSS，交互变复杂后再换它

**无障碍与适老检测（4）**：[GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) ★31,387，Apache-2.0 —— 每次改版后跑一遍无障碍评分；[dequelabs/axe-core](https://github.com/dequelabs/axe-core) ★8,036，MPL-2.0 —— 可嵌进交互测试，逐页扫对比度和标签；[pa11y/pa11y](https://github.com/pa11y/pa11y) ★4,615，LGPL-3.0 —— 一条命令出报告，适合非技术人员用；[w3c/aria-practices](https://github.com/w3c/aria-practices) ★1,376，未声明 —— 分段控件、开关、复选框的键盘与读屏写法照它来

**全球参考。** 下面的链接在 2026-12-17 逐个打开核对过（HTTP 200 且读到标题或正文）。日本厚生劳动省、澳大利亚、德国的官方页面当天从本机打不开，没有收录：

**开放合同数据（4）**：[Open Contracting Data Standard（OCDS）](https://standard.open-contracting.org/)（Open Contracting Partnership，国际）—— 本站 13 个字段向它靠拢；t2 试跑已验证 15 条能转成 OCDS release。；[Open Contracting Partnership](https://www.open-contracting.org/)（Open Contracting Partnership，国际）—— 找“养老服务这类社会服务怎么开放采购数据”的案例库。；[Open Contracting for Infrastructure Data Standard（OC4IDS）](https://standard.open-contracting.org/infrastructure/)（Open Contracting Partnership，国际）—— 适老化改造是“一户一个小工程”，可以借它把项目与合同挂在一起。；[Directive 2014/24/EU（公共采购指令）](https://eur-lex.europa.eu/eli/dir/2014/24/oj)（欧盟，欧盟）—— 对照看社会服务采购在别的法域怎么设门槛和程序。

**长期照护与老年人评估（4）**：[GB/T 42195-2022《老年人能力评估规范》](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=D8A0B4F27794EC73C511F1B948103256)（国家市场监督管理总局、国家标准化管理委员会，中国）—— “浴前评估”“改造前评估”可以引用同一个国标，评估字段也能统一。；[장기요양보험（老人长期疗养保险）](https://www.longtermcare.or.kr/npbs/)（韩国国民健康保险公团，韩国）—— 按认证等级决定服务量和自付比例，而不是按项目打包。；[Older Americans Act（美国老年人法）](https://acl.gov/about-acl/authorizing-statutes/older-americans-act)（美国卫生与公众服务部老龄化管理局（ACL），美国）—— 看“居家协助”怎么被定义成可购买的服务类别。；[STEADI（老年人跌倒预防）](https://www.cdc.gov/steadi/about/index.html)（美国疾病控制与预防中心（CDC），美国）—— 助浴前评估、改造前评估可以直接借它的风险因素清单。

**健康老龄化（2）**：[联合国健康老龄化十年（2021–2030）](https://www.who.int/initiatives/decade-of-healthy-ageing)（世界卫生组织，国际）—— 写项目背景时引用；“年龄友好环境”的清单可用来对照适老化改造的范围。；[Integrated Care for Older People（ICOPE）指南](https://www.who.int/publications/i/item/9789241515511)（世界卫生组织，国际）—— “评估—分级—匹配服务”的流程，对应本站的评估字段和分类。

**适老与无障碍界面（2）**：[Web Content Accessibility Guidelines（WCAG）2.2](https://www.w3.org/TR/WCAG22/)（W3C，国际）—— 本站把正文对比度做到 4.5:1 以上、点击区不小于 44×44，依据就是它。；[WAI-ARIA Authoring Practices Guide（APG）](https://www.w3.org/WAI/ARIA/apg/patterns/)（W3C，国际）—— 本站的分段控件、开关和清单复选框按它的模式实现。

**国内核对入口（2）**：[中国政府采购网](https://www.ccgp.gov.cn/)（财政部，中国）—— 给 15 条案例补原文链接的地方；补齐之前，每条都只能算线索。；[中华人民共和国民政部](https://www.mca.gov.cn/)（民政部，中国）—— 查补贴标准、改造对象范围等政策口径。

## 04 第一性原理

| 问题 | 回答 |
|---|---|
| 1 使用者真正要的是什么？ | 一个可信的参考价和一份不会漏项的验收清单，不是一堆公告链接。 |
| 2 什么让数据可信？ | 每个数字能追到原文；本站目前做不到（全部未核验），这是最大短板。 |
| 3 为什么必须归一单位？ | 人次、小时、户、项目不能直接比较；估算器按品类锁定单位。 |
| 4 预算怎么估？ | 人数 × 年服务次数 × 单价 × (1 + 管理费率) + 保险，再与同类案例比较位置。 |
| 5 验收为什么能模板化？ | 对话里各地验收高度相似：服务记录签字、一户一档、前后照片、满意度回访、抽查、标准符合性。 |
| 6 最小可验证单元？ | 一个品类（助浴）× 一个省 × 10 条带原文链接的记录。 |
| 7 怎么判断有用？ | 一位服务商或经办人用它写出一份需求或报价，且事后实际成交价落在估算区间内。 |

**结论行动**：先只做“助浴”一类：把对话里 5 条助浴案例逐条找到原公告并补链接（手动，人工打开官网，遵守网站规则），核验通过的标“已核验”；同时用估算器对你所在城市做一份 50 人 / 年 12 次的预算草稿，拿给一位做养老服务的熟人看是否合理。核验满 10 条之前不对外发布数据。

## 05 建站说明

- 视觉风格：**苹果产品页的做法**——系统字体（SF Pro、苹果方），黑 / 浅灰 / 白三段底色交替，大标题配大数字；四类服务各有一个图标和一种颜色（助浴 青蓝、居家 橙、改造 绿、预约 紫），浅底和深底两套色值都保证对比度不低于 4.5:1。上一版是“导视牌·适老大字”，见 git 历史（提交 5679eb2 及之前）。
- 设计依据：Apple Human Interface Guidelines 的字号表、44×44 点击区和动效建议；另对照 GitHub 上的设计系统总目录 alexpate/awesome-design-systems（26,578 星，收录 160 套）里几套与数据页面相关的通行做法——GitHub Primer、IBM Carbon、Google Material、GOV.UK、Ant Design、Arco、Semi——主要取标签配色、8px 间距、表格密度和动效令牌。
- 可视化：四张图全部用 HTML 和 CSS 画，不用图表库——单价按“品类 × 计价单位”分行；项目预算横条；省份格网地图；结算方式分组格。每个图上的点都能点回检索台，看那一条案例。
- 交互工具：**采购案例检索台**（index.html#tool）。品类、省份分面 + 关键词（子串 AND 匹配，空格分隔）；“只看写了预算”“无保底”筛选；结果卡片；预算估算器（人数、次数、单价、管理费、保险 → 总额、人均、与同类案例的位置、越界警告）；按品类生成验收清单（可勾选、可复制、带进度）；导出 CSV。
- 图片：首屏 1 张适老化浴室示意图，AI 生成，已在图上标注。上一版第二张（写字板清单）在改版时去掉了。
- 构建：`node build.cjs`，零依赖。所有统计数字从 data/records.js 推出来，对不上会直接报错。
- 部署：main 与 gh-pages 两个分支，Pages 只从 gh-pages 提供，含 .nojekyll。

### 交付物：案例表（来源：用户 Grok 对话，未独立核验）

| 编号 | 品类 | 项目 | 地区 | 年份 | 预算（万元） | 单价 | 结算 | 引用标准 |
|---|---|---|---|---|---|---|---|---|
| B01 | 助浴服务 | 北京丰台区残疾人助浴 | 北京 | 2025 | 68.6 | ≤430 元/人次 | 按包 |  |
| B02 | 助浴服务 | 西安市民政局特殊困难老年人助浴 | 陕西 | 2024 | 89.5 | — | 成交 |  |
| B03 | 助浴服务 | 泗阳县居家养老（含助浴） | 江苏 | 2026 | 135 | 40 元/人次 | 据实结算 |  |
| B04 | 助浴服务 | 安徽老年基金会“浴暖桑榆” | 安徽 | 2025 | 25 | — | 据实结算，无保底量 | T/CSI 0032—2023（卧床分段式） |
| B05 | 助浴服务 | 重庆黔江“渝老浴”助浴快车 | 重庆 | 2024 | 23.4 | — | 最高限价（比选） |  |
| H01 | 居家生活协助 | 长沙芙蓉区政府购买居家上门服务 | 湖南 | — | 65 | — | 据实结算 |  |
| H02 | 居家生活协助 | 东台市政府购买居家养老 | 江苏 | 2025 | 2000 | 40 元/小时 | 固定工时单价 |  |
| H03 | 居家生活协助 | 抚顺居家养老上门服务 | 辽宁 | 2025 | 484 | ≤1500 元/人 | 每人上限 1500 元 |  |
| H04 | 居家生活协助 | 福州晋安区等居家服务 | 福建 | — | — | 100–200 元/月 | 指导性目录 |  |
| A01 | 适老化改造 | 多地特殊困难家庭适老化改造（青岛、舒兰、沈阳和平等） | 多地 | — | — | ≤3000 元/户 | 包干 |  |
| A02 | 适老化改造 | 重庆 2025“焕新”适老化补贴 | 重庆 | 2025 | — | ≤10000 元/人 | 补贴 |  |
| A03 | 适老化改造 | 营山县智能适老化 | 四川 | 2025 | 220 | — | 按清单结算 |  |
| A04 | 适老化改造 | 浙江/江西等地适老化补贴 | 多地 | 2025 | — | ≤3000 元/户 | 直补老人账户 |  |
| C01 | 预约与服务协调 | 铜川市智慧社区居家养老平台 | 陕西 | — | 209.7 | — | 项目 |  |
| C02 | 预约与服务协调 | 石嘴山养老平台运维（含市级指挥调度） | 宁夏 | — | 60 | — | 项目 |  |

### 交付物：单价区间（建议值）

| 品类 | 区间 | 估算默认 | 单位 |
|---|---|---|---|
| 助浴服务 | 35–430 元 | 100 | 人次 |
| 居家生活协助 | 30–80 元 | 40 | 次/小时 |
| 适老化改造 | 1000–3000 元 | 3000 | 户 |
| 预约与服务协调 | 按项目 | — | 项目 |

区间摘自对话（来源：用户 Grok 对话，未独立核验），估算默认值为建议值。

### 交付物：验收清单模板

**通用**：一户一档（服务对象信息、评估、服务记录）；服务记录由老人或家属签字；满意度回访；平台数据上传、服务记录可追溯；第三方或主管部门抽查；整改义务与质保期写入合同

**助浴服务**：入户至少 2 人，岗前培训含急救常识；浴前评估生命体征，遇禁忌（如血压异常、进食后 1 小时内）不服务；水温控制（约 40℃±2℃）；隐私保护；浴后评估与满意度；风险预案与突发送医

**居家生活协助**：按工时或人次记录，开始/结束时间可核；动态名单管理；重点对象定期探访

**适老化改造**：改造前评估 + 方案确认；完工联合验收（民政 + 街道）；前后对比影像；价格核验（对比电商价，防虚高）；质保 1–3 年

**预约与服务协调**：预约确认时间与需求；派工单签字；响应时效指标；数据接口与监管平台对接；满意度闭环

## 06 100× 分析（只分析，不改代码）

| 放大 100 倍的是什么 | 会先坏掉什么 | 应对（分析） |
|---|---|---|
| 记录从 15 条到 1500 条 | 前端一次加载全部数据变慢；人工核验跟不上 | 改 SQLite + datasette 发布，trigram 分词；核验状态成为一等字段 |
| 来源从 1 段对话到全国公告 | 同一项目多次公告重复入库 | 按 OCDS ocid 去重，更正公告作为新 release |
| 地区从 10 省到全部区县 | 省份分面太长 | 省 → 市二级分面 |
| 用户从 1 人到 100 家服务商 | 估算结果被当成报价 | 强制展示“建议值”与样本量 |
| 更新从一次到每日 | 采集合规风险 | 只用官方开放接口或人工摘录；遵守 robots 与频率限制 |
| 字段从 13 个到 50 个 | 录入成本暴涨 | 只保留比价和验收必需字段 |

## 07 20 个风险（对照 HMI 主线）

| # | 风险 | 对 HMI 主线影响 | 处置 |
|---|---|---|---|
| 1 | 占用转岗准备时间 | 高 | 每周上限 2 小时（建议值） |
| 2 | 与 HMI 作品集无关 | 中 | 不放进作品集主线 |
| 3 | 数据全部未核验 | 高 | 页面与 CSV 每行带标记 |
| 4 | 对话数字可能有误 | 高 | 核验前不对外发布 |
| 5 | 抓取违反网站规则 | 高 | 本次不抓取；以后只用开放接口 |
| 6 | 单位不统一导致错估 | 中 | 品类锁定单位 |
| 7 | 估算被当报价 | 中 | 显著标“建议值” |
| 8 | 个人信息泄露 | 中 | 只收项目级数据，不收老人信息 |
| 9 | 中文检索漏召回 | 中 | 子串匹配；t1/t3 已暴露问题 |
| 10 | 政策变化（补贴标准） | 中 | 记录年份，过期提示 |
| 11 | 与 08 号站重复 | 低 | 已划定只做养老 |
| 12 | 标准号引用错误 | 中 | MZ/T 207—2023 需核对原文 |
| 13 | 卖数据的合规问题 | 中 | 只卖整理与工具，不卖原文 |
| 14 | 客户付费意愿低 | 中 | 先免费给 3 家服务商试用 |
| 15 | 竞争对手（招投标信息平台） | 中 | 做垂直品类与验收清单差异 |
| 16 | 维护断档 | 低 | 纯前端 + 一份数据文件 |
| 17 | OCDS 缺验收字段 | 低 | 放扩展字段 |
| 18 | 被误认为官方数据 | 中 | 页脚声明非官方 |
| 19 | 适老化大字影响信息密度 | 低 | 表格用折叠卡片 |
| 20 | 估算器参数被滥用 | 低 | 越界警告 |

## 08 20 个心智模型 + 额外模型

| # | 模型 | 用法 |
|---|---|---|
| 1 | 第一性原理 | 拆到“参考价 + 验收清单” |
| 2 | 可追溯性 | 每个数字要能找到原文 |
| 3 | 单一事实来源 | 一份 records.js 驱动页面与报告 |
| 4 | 规范化 | 单位归一 |
| 5 | 锚定效应 | 估算器同时给出同类区间，避免只看一个数 |
| 6 | 基础比率 | 样本只有 15 条，结论要打折 |
| 7 | 幸存者偏差 | 能搜到的是公开公告，看不到流标与私下采购 |
| 8 | 帕累托 | 四类里助浴和适老化需求最集中 |
| 9 | 二阶效应 | 透明比价会压低虚高报价 |
| 10 | 激励相容 | 服务商愿意分享成交数据换取工具 |
| 11 | 最小可行产品 | 只做助浴一类 |
| 12 | 冗余校验 | OCDS schema + 人工复核 |
| 13 | 版本化 | 每次公告变更一条 release |
| 14 | 可及性设计 | 大字、高对比，适合经办人和老年用户家属 |
| 15 | 默认值效应 | 估算器默认用中位单价 |
| 16 | 反脆弱 | 来源越多越可靠 |
| 17 | 林迪效应 | 验收条款年年相似，可长期复用 |
| 18 | 奥卡姆剃刀 | 13 个字段够用 |
| 19 | 预先验尸 | 风险表先列“数据有误” |
| 20 | 能力圈 | 你的优势在工具与界面，不在采集 |
| 额外 | 信息不对称 | 小服务商缺的是同类价格 |
| 额外 | 信任阶梯 | 未核验 → 已核验 → 多源交叉 |

## 09 五轮去 AI 味

详见 iterations/ROUND_LOG.md。

- **R1 首屏右边空出一大块白**：桌面宽度下，左边导视牌比右边图片高，图片框下面留了约 140px 空白，看起来像模板没填满（screenshots/r0-top.png）。改动：首屏图片随左栏拉伸并 object-fit: cover，两栏等高；手机宽度恢复自然高度。
- **R2 估算对比的话像机器翻译**：预算对比写成“本次比其中 0 个高”，读起来别扭，还容易被理解成“排名第 0”。改动：按情况说人话：“本次比它们都小 / 都大 / 比其中 k 个大、n−k 个小”，并提醒“各项目覆盖人数不同，只看量级”。
- **R3 手机上大标题断在“多少 / 钱”**：标题里手写的换行在 390px 宽度下把“多少钱”拆成两行（screenshots/r0-mobile.png），适老大字页面最怕这种断句。改动：先试了窄屏隐藏换行，结果变成“多少 / 钱，怎么验收，先 / 查这里”，更糟；最后把标题按意群拆成不可拆开的小段（同类项目 / 花了多少钱，/ 怎么验收，/ 先查这里），宽屏两行，手机只在意群之间换行。
- **R4 结果卡片太长，一屏只看到一条半**：每条案例的验收要点用项目符号竖排，15 条结果拉成很长一列，筛选后还要滚很久才能看完（screenshots/r0-tool.png）。改动：验收要点合成一行“验收：A · B · C”，卡片高度约减三分之一；关键字段仍是大字。
- **R5 报告表格里出现“40–40 元/人次”**：报告 05 节的案例表把上下限相同的单价拼成“40–40 元/人次”，一眼就是程序拼出来的。改动：上下限相同时只写“40 元/人次”；网页卡片本来已经这样处理，现在两边一致。

<a id="verify"></a>
## 10 验证（#verify）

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
