# 养老采购案例检索台（对话 12）

在线：https://wulinjun007.github.io/chat-12-eldercare-procurement-db/

- 15 条养老与生活协助采购案例（data/records.js）。来源：用户 Grok 对话，未独立核验；没有原文链接，引用前请回原公告核对。
- 检索台：服务类型 / 地区分面 + 中文关键词（子串 AND）+ 预算估算（建议值）+ 验收清单 + CSV 导出。
- 引擎 lib/procure.js（MIT），单测 `node tests/procure.test.cjs`；交互测试 `node tests/ui.cjs <url>`。
- 试跑脚本在 trials/（datasette + sqlite-utils、OCDS schema 校验、itemsjs）。
- 完整报告见 report.md（十项，最后一节 #verify 为验证）。插图标“AI 生成”的均为示意图。
