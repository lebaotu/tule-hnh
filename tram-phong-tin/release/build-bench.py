#!/usr/bin/env python3
from pathlib import Path
import argparse, hashlib, json, zipfile, stat
P=Path(__file__).resolve().parents[1]
SOURCE="516d22ba680260d1928ab577b3311fbd420c882b"
FILES=[
"scripts/m5-loopback.js","scripts/m53-practice.js","scripts/m54-report.js","scripts/m55-maintenance.js","scripts/m56-settings.js","scripts/m57-learning.js","scripts/m58-policy.js","scripts/m61-word.js","scripts/m62-scratch.js","scripts/m63-class.js","scripts/m7-web.js",
"scripts/fixtures/m61-word.json","scripts/fixtures/m62-scratch.json",
"src/adapters/control-adapter.js","src/adapters/mock-control-adapter.js","src/agent/student-agent.js",
"src/common/audit.js","src/common/crypto.js","src/common/network.js","src/common/schema.js","src/common/tls.js",
"src/server/auth.js","src/server/lan-hub.js","src/server/store.js",
"src/modules/backup-restore.js","src/modules/exam-engine.js","src/modules/game-engine.js","src/modules/internet-policy.js","src/modules/mach-ngoc-sync.js","src/modules/maintenance-ops.js","src/modules/question-bank-ref.js","src/modules/store-utils.js","src/data/synthetic-bank.js",
"src/console/m5-live/build.js","src/console/m5-live/live.css","src/console/m5-live/live.js","src/console/m5-preview/index.html","src/console/m5-preview/Baloo2-OFL.txt",
"src/web-admin/app.js","src/web-admin/build.js","src/web-admin/index.html","src/web-admin/model.js","src/web-admin/style.css","src/web-admin/DESIGN.md",
"tests/m63-class.test.js","tests/m7-web.test.js",
"CHECKPOINT-M6.1.md","CHECKPOINT-M6.2.md","CHECKPOINT-M6.3.md","CHECKPOINT-M7.md"
]
ROOT= "Tram-Phong-Tin-Ban-Thu"
def main():
 parser=argparse.ArgumentParser();parser.add_argument("output",type=Path);args=parser.parse_args()
 entries={}
 def put(src, dst):
  if src.is_symlink() or not src.is_file():raise ValueError(f"Tệp nguồn sai: {src}")
  if dst in entries:raise ValueError(f"Tệp trùng: {dst}")
  entries[dst]=src.read_bytes()
 for f in FILES:put(P/f,"runtime/tram-phong-tin/"+f)
 for f in ["CHAY-THU.js","HUONG-DAN.md","CHECKLIST-HAI-MAY.md"]:put(P/"release"/f,f)
 manifest={"format":"tram-phong-tin-bench-v1","dataset_kind":"synthetic","source_commit":SOURCE,"files":[{"path":k,"size":len(v),"sha256":hashlib.sha256(v).hexdigest()} for k,v in sorted(entries.items())]}
 entries["SHA256SUMS.json"]=(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n").encode()
 args.output.parent.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(args.output,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for k,v in sorted(entries.items()):
   zi=zipfile.ZipInfo(ROOT+"/"+k,date_time=(2027,1,2,0,0,0));zi.compress_type=zipfile.ZIP_DEFLATED;zi.external_attr=(stat.S_IFREG|0o644)<<16;z.writestr(zi,v,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
 with zipfile.ZipFile(args.output) as z:
  assert z.testzip() is None
  assert len(z.namelist())==len(entries) and len(set(z.namelist()))==len(entries)
  for k,v in entries.items():assert z.read(ROOT+"/"+k)==v
 print(json.dumps({"files":len(manifest["files"]),"archive_entries":len(entries),"size":args.output.stat().st_size,"sha256":hashlib.sha256(args.output.read_bytes()).hexdigest()},ensure_ascii=False))
if __name__=="__main__":main()
