# 把案例转成 OCDS release，用官方 release-schema 校验
import json, subprocess, sys, os
from jsonschema import Draft4Validator
os.chdir(os.path.dirname(os.path.abspath(__file__)))
schema = json.load(open("out/release-schema.json"))
recs = json.loads(subprocess.check_output(["node", "-e", "process.stdout.write(JSON.stringify(require('../data/records.js').RECORDS))"]))
releases = []
for r in recs:
    rel = {"ocid": "ocds-demo-eldercare-" + r["id"], "id": r["id"] + "-1", "date": "%s-01-01T00:00:00Z" % (r["year"] or 2025), "tag": ["tender"], "initiationType": "tender",
           "tender": {"id": r["id"], "title": r["name"], "description": r["qty"], "status": "complete",
                      "items": [{"id": "1", "description": r["name"], "unit": {"name": r["unit"]}}]}}
    if r["budget"] is not None: rel["tender"]["value"] = {"amount": r["budget"] * 10000, "currency": "CNY"}
    releases.append(rel)
v = Draft4Validator(schema)
errs = {rel["id"]: [e.message[:120] for e in v.iter_errors(rel)] for rel in releases}
bad = {k: e for k, e in errs.items() if e}
# 反例：缺 ocid、金额为字符串，必须被拦下
neg = dict(releases[0]); neg.pop("ocid"); neg_t = json.loads(json.dumps(releases[0])); neg_t["tender"]["value"]["amount"] = "68.6万"
negs = [len(list(v.iter_errors(neg))) > 0, len(list(v.iter_errors(neg_t))) > 0]
res = {"tool": "open-contracting/standard release-schema + jsonschema", "schemaTitle": schema.get("title"), "releases": len(releases), "invalid": len(bad), "sampleErrors": dict(list(bad.items())[:2]), "negativeCasesRejected": negs, "unmapped": "验收条件、结算方式在 OCDS 里没有现成字段，需放 tender.description 或扩展"}
res["pass"] = res["invalid"] == 0 and all(negs)
json.dump(res, open("t2_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
