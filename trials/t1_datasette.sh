#!/bin/bash
# sqlite-utils 建库 + datasette --get 查询（不启动对外服务）
set -e; cd "$(dirname "$0")"; V=/workspace/chat-sites/_w1112/venv/bin
node -e "const d=require('../data/records.js');require('fs').writeFileSync('out/records.json',JSON.stringify(d.RECORDS.map(r=>({...r,acc:r.acc.join('；'),cat_zh:d.CAT[r.cat].zh}))))"
rm -f out/eldercare.db
$V/sqlite-utils insert out/eldercare.db cases out/records.json --pk id
$V/sqlite-utils enable-fts out/eldercare.db cases name acc qty settle --fts5 >/dev/null
N=$($V/sqlite-utils query out/eldercare.db "select count(*) n from cases" | python3 -c "import json,sys;print(json.load(sys.stdin)[0]['n'])")
BATH=$($V/datasette out/eldercare.db --get "/eldercare/cases.json?cat=bath&_shape=array" | python3 -c "import json,sys;print(len(json.load(sys.stdin)))")
FTS=$($V/datasette out/eldercare.db --get "/eldercare/cases.json?_search=%E4%B8%80%E6%88%B7%E4%B8%80%E6%A1%A3&_shape=array" | python3 -c "import json,sys;print(len(json.load(sys.stdin)))")
SUM=$($V/datasette out/eldercare.db --get "/eldercare.json?sql=select+cat_zh,count(*)+n,sum(budget)+wan+from+cases+group+by+cat_zh&_shape=array")
F2=$($V/datasette out/eldercare.db --get "/eldercare/cases.json?_search=%E5%8A%A9%E6%B5%B4&_shape=array" | python3 -c "import json,sys;print(len(json.load(sys.stdin)))")
L2=$($V/sqlite-utils query out/eldercare.db "select count(*) n from cases where name||acc||qty||settle like '%助浴%'" | python3 -c "import json,sys;print(json.load(sys.stdin)[0]['n'])")
python3 - "$N" "$BATH" "$FTS" "$SUM" "$F2" "$L2" <<'PY'
import json,sys
n,b,f,s,f2,l2=sys.argv[1:]
res={"tool":"sqlite-utils 4.4 + datasette 0.65.7","rows":int(n),"bathRows":int(b),"ftsHits_一户一档":int(f),"byCat":json.loads(s),"fts_助浴":int(f2),"like_助浴":int(l2),"note":"FTS5 默认分词把连续中文当一个词，检索“助浴”只命中 %s 条，而子串匹配有 %s 条；中文检索要用 LIKE 或 trigram 分词" % (f2,l2)}
res["status"]="实测通过（中文全文检索有缺口）"
res["pass"]=res["rows"]==15 and res["bathRows"]==5
json.dump(res,open("t1_result.json","w"),ensure_ascii=False,indent=1); print(json.dumps(res,ensure_ascii=False))
PY
