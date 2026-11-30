#!/data/data/com.termux/files/usr/bin/python3
"""gates-w49.py — 2026-W49 자율 개선 게이트 러너 (기계 판정, G1-G9) — 비평관 수정 반영 v2"""
import hashlib, json, os, shutil, subprocess, sys, tarfile

HOME = os.path.expanduser("~")
WS = f"{HOME}/.openclaw/workspace"
BK = f"{HOME}/.openclaw/backups/workspace-snapshots"
SCRIPT = f"{WS}/scripts/backup-workspace"
CRON = "00445d84-204f-40e6-8fb4-928c0c2fb474"
CACHE = f"{HOME}/.cache/w49-gates"
OLDARC = "ws-20261130-074000.tar.gz"

results = []
def gate(name, ok, detail):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + ": " + detail)

def run(cmd, env_extra=None, timeout=300):
    env = dict(os.environ)
    if env_extra:
        env.update(env_extra)
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True, env=env, timeout=timeout)
    return p.returncode, p.stdout + p.stderr

# ---------- G1 사전 증거(개선 전 결함 3종) ----------
n_link = 0
with tarfile.open(f"{BK}/{OLDARC}") as tf:
    n_link = sum(1 for m in tf.getnames() if m.startswith("skills/thinking-method/"))
_, headscript = run(f"git -C {WS} show HEAD:scripts/backup-workspace")
g1a = n_link == 0
g1b = "급감" not in headscript
_, cget = run(f"openclaw cron get {CRON}", timeout=90)
g1c = '"lastDeliveryStatus": "not-requested"' in cget
gate("G1", g1a and g1b and g1c,
     f"구아카이브(07:40) thinking-method 실체 {n_link}건(0 기대) · HEAD 구스크립트 가드 부재={g1b} · 직전 실행 전달 not-requested={g1c}")

# ---------- G2 실측 실행 + dereference + 복원 무변조 ----------
rc, out = run(f"python3 {SCRIPT}")
g2_run = rc == 0 and out.startswith("OK snapshot")
man = json.load(open(f"{BK}/manifest-latest.json", encoding="utf-8"))
arcname = man["archive"]
with tarfile.open(f"{BK}/{arcname}") as tf:
    names = tf.getnames()
    n_new = sum(1 for m in names if m.startswith("skills/thinking-method/") and not m.endswith("/"))
    members = [m for m in tf.getmembers() if m.name.startswith("skills/thinking-method/")]
restore = f"{CACHE}/restore"
shutil.rmtree(restore, ignore_errors=True)
os.makedirs(restore)
with tarfile.open(f"{BK}/{arcname}") as tf:
    tf.extractall(restore, members=members, filter="data")
rc_diff, diff_out = run(f"diff -r {restore}/skills/thinking-method {WS}/team-memory/skills/thinking-method")
g2 = g2_run and n_new >= 1 and rc_diff == 0
gate("G2", g2, f"실측 실행 exit={rc}({out.strip().splitlines()[0] if out.strip() else out}) · 심볼릭링크 실체 {n_new}건 포함 · 복원 diff -r exit={rc_diff}(무변조)")

# ---------- G3 급감 가드 4종 ----------
fx = f"{CACHE}/fx-guard"
shutil.rmtree(fx, ignore_errors=True)
os.makedirs(fx)
json.dump({"files": 1000, "targets": {"memory": 1000}}, open(f"{fx}/manifest-latest.json", "w"))
rc1, out1 = run(f"python3 {SCRIPT}", {"DG_WS_BKDIR": fx})
man1 = json.load(open(f"{fx}/manifest-latest.json"))
arcs1 = [x for x in os.listdir(fx) if x.endswith(".tar.gz")]
g3a = rc1 == 1 and "급감" in out1 and man1["files"] == 1000 and arcs1 == []

fx2 = f"{CACHE}/fx-first"
shutil.rmtree(fx2, ignore_errors=True)
os.makedirs(fx2)
rc3, out3 = run(f"python3 {SCRIPT}", {"DG_WS_BKDIR": fx2})
g3c = rc3 == 0 and out3.startswith("OK snapshot")

rc4, out4 = run(f"python3 {SCRIPT}", {"DG_WS_BKDIR": fx, "DG_WS_BK_FORCE": "1"})
g3d = rc4 == 0 and out4.startswith("OK snapshot")
gate("G3", g3a and g3c and g3d,
     f"음성 exit={rc1}·급감문구={'급감' in out1}·픽스처 manifest 불변={man1['files'] == 1000}·신규 아카이브 0={arcs1 == []} · 최초실행(기준선 부재) exit={rc3} · 우회(강제) exit={rc4}")

# ---------- G4 self-check 무변경 ----------
rc, sc_out = run(f"python3 {WS}/scripts/self-check")
g4a = rc == 0 and "ALL OK" in sc_out
_, diffstat = run(f"git -C {WS} diff --stat HEAD -- scripts/self-check")
g4b = diffstat.strip() == ""
gate("G4", g4a and g4b, f"self-check exit={rc}·ALL OK={'ALL OK' in sc_out} · self-check 코드 diff 없음={g4b}")

# ---------- G5 기존 기능 보존 ----------
sha = hashlib.sha256(open(f"{BK}/{arcname}", "rb").read()).hexdigest()
perm = oct(os.stat(f"{BK}/{arcname}").st_mode & 0o777)
g5a = all(man.get(k) for k in ("time", "archive", "sha256", "bytes", "files")) and sha == man["sha256"]
g5b = perm == "0o600"
g5m = "targets" in man and isinstance(man["targets"], dict) and len(man["targets"]) >= 10
fxk = f"{CACHE}/fx-keep"
shutil.rmtree(fxk, ignore_errors=True)
os.makedirs(fxk)
for i in range(16):
    open(f"{fxk}/ws-20200101-0000{i:02d}.tar.gz", "wb").write(b"old")
rc5, out5 = run(f"python3 {SCRIPT}", {"DG_WS_BKDIR": fxk})
kept = len([x for x in os.listdir(fxk) if x.endswith(".tar.gz")])
g5c = rc5 == 0 and kept == 14
_, cur = run(f"cat {SCRIPT}")
g5d = "50 * 1024 * 1024" in cur and "os.replace(tmppath, manpath)" in cur
g5e = "os.remove(arc)" in cur and "잔류 정리" in cur
gate("G5", g5a and g5b and g5c and g5d and g5e and g5m,
     f"manifest 필드 유효+sha 일치={g5a}·targets 필드={g5m} · 권한={perm} · 보존 한도 {kept}개(14 기대) · 50MB 상한+원자적 쓰기 코드={g5d} · 예외 경로 잔류 정리={g5e}")

# ---------- G6 실패 알림 배선(설정+자해 차단) ----------
_, cshow = run(f"openclaw cron show {CRON}", timeout=90)
g6a = "cron 40 7 * * * @ Asia/Seoul" in cshow
g6b = "announce -> telegram:57800993 (explicit)" in cshow
_, cget2 = run(f"openclaw cron get {CRON}", timeout=90)
g6c = "NO_REPLY" in cget2 and "백업 실패(2회)" in cget2
g6d = "DG_WS_BK_FORCE" in cget2 and "2026-W49" in cget2
gate("G6", g6a and g6b and g6c and g6d, f"스케줄 유지(07:40)={g6a} · 배선 announce explicit={g6b} · 지시문 NO_REPLY+실패보고={g6c} · FORCE 우회 금지+description W49={g6d}")

# ---------- G7 타깃 소실(비평관: 소형·누락 타깃 무경보 차단) ----------
fxw = f"{CACHE}/fx-ws-missing"
shutil.rmtree(fxw, ignore_errors=True)
os.makedirs(f"{fxw}/memory"); os.makedirs(f"{fxw}/scripts")
open(f"{fxw}/memory/a.md", "w").write("x"); open(f"{fxw}/scripts/x.py", "w").write("x")
fxe = f"{CACHE}/fx-empty7"
shutil.rmtree(fxe, ignore_errors=True)
os.makedirs(fxe)
rc7, out7 = run(f"python3 {SCRIPT}", {"DG_WS_BK_WS": fxw, "DG_WS_BKDIR": fxe})
g7 = rc7 == 1 and "타깃 소실" in out7
gate("G7", g7, f"가짜 WS(타깃 9개 누락) exit={rc7}·'타깃 소실' 문구={'타깃 소실' in out7}({out7.strip()[:90]})")

# ---------- G8 끊어진 링크(비평관: 누수 재발 경로 차단) ----------
fxw2 = f"{CACHE}/fx-ws-broken"
shutil.rmtree(fxw2, ignore_errors=True)
for d in ("memory", "skills", "scripts", ".github"):
    os.makedirs(f"{fxw2}/{d}")
for f in ("MEMORY.md", "SOUL.md", "USER.md", "AGENTS.md", "TOOLS.md", "DREAMS.md", ".env"):
    open(f"{fxw2}/{f}", "w").write("x")
os.symlink("/nonexistent-w49-fixture", f"{fxw2}/skills/dead-link")
fxe2 = f"{CACHE}/fx-empty8"
shutil.rmtree(fxe2, ignore_errors=True)
os.makedirs(fxe2)
rc8, out8 = run(f"python3 {SCRIPT}", {"DG_WS_BK_WS": fxw2, "DG_WS_BKDIR": fxe2})
arcs8 = [x for x in os.listdir(fxe2) if x.endswith(".tar.gz")]
g8 = rc8 == 1 and "끊어진 링크" in out8 and arcs8 == []
gate("G8", g8, f"가짜 WS(끊어진 링크 1) exit={rc8}·'끊어진 링크' 문구={'끊어진 링크' in out8}·아카이브 미생성={arcs8 == []}")

# ---------- G9 손상 manifest(비평관: 가드 무음 무효화 차단) ----------
fx9 = f"{CACHE}/fx-corrupt"
shutil.rmtree(fx9, ignore_errors=True)
os.makedirs(fx9)
open(f"{fx9}/manifest-latest.json", "w").write("not-json{corrupt")
rc9, out9 = run(f"python3 {SCRIPT}", {"DG_WS_BKDIR": fx9})
arcs9 = [x for x in os.listdir(fx9) if x.endswith(".tar.gz")]
g9 = rc9 == 1 and "manifest 손상" in out9 and arcs9 == []
gate("G9", g9, f"손상 manifest 픽스처 exit={rc9}·'manifest 손상' 문구={'manifest 손상' in out9}·아카이브 미생성={arcs9 == []}")

# ---------- 총판정 ----------
ok_all = all(ok for _, ok, _ in results)
print("GATES ALL PASS" if ok_all else "GATES FAILED: " + ", ".join(n for n, ok, _ in results if not ok))
sys.exit(0 if ok_all else 1)
