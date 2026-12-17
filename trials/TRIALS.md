排名前三是 datasette（88）、sqlite-utils（86）、open-contracting/standard（OCDS，82），都在本机跑过：datasette 和 sqlite-utils 是一条流水线，合在 t1 里试。另外加试了第 4 名 itemsjs（75），看它能否直接做前端分面检索。结果文件在 trials/t*_result.json。

| 试跑 | 仓库 | 做了什么 | 结果 | 状态 |
|---|---|---|---|---|
| t1 | simonw/sqlite-utils 4.4 + simonw/datasette 0.65.7 | 15 条案例建 SQLite 库、开 FTS5，用 datasette --get 查询（不启动对外服务） | 15 行；助浴类 5 行；按类汇总正常；FTS 搜“一户一档”1 条。但 FTS 搜“助浴”只有 3 条，子串匹配是 7 条 | 实测通过（中文检索有缺口） |
| t2 | open-contracting/standard 1.1.5 release-schema | 把 15 条转成 OCDS release，用 jsonschema 校验 | 15 条全部通过；2 个故意写错的反例都被拒绝；验收条件、结算方式没有对应字段 | 实测通过 |
| t3 | itemsapi/itemsjs 2.4.4 | 15 条做分面 + 关键词检索 | 分面 4 类正确，8ms；中文查询“助浴”“一户一档”都是 0 条（默认按空格分词） | 实测通过（中文需自带分词） |

复制运行（在 trials/ 目录下）：

~~~bash
python3 -m venv venv && venv/bin/pip install datasette==0.65.7 sqlite-utils==4.4 jsonschema
bash t1_datasette.sh                    # 需把脚本里的 V= 改成你的 venv/bin
curl -L -o out/release-schema.json https://standard.open-contracting.org/schema/1__1__5/release-schema.json
venv/bin/python t2_ocds.py
npm i itemsjs@2.4.4 && node t3_itemsjs.mjs
~~~

结论：中文检索不能直接依赖 FTS5 默认分词或 itemsjs 的空格分词。本站检索台用的是自写的子串 AND 匹配；数据量变大后改用 SQLite trigram 分词（推断）。