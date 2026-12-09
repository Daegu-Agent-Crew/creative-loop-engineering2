#!/usr/bin/env python3
"""Rebuild the 2026-11-18 archive's reproducible, lexical critique audit.

Usage: python research/daeguru2/build-critique-audit.py /path/to/team-memory/context/agents-board/feed
The historical editorial percentages were not accompanied by per-card coding.
This audit deliberately reports keyword mentions, not causal conclusions.
"""

import csv
import re
import sys
from pathlib import Path
from urllib.parse import quote

RULES = {
    "cost": r"비용|수수료|fee|마찰",
    "exit": r"청산|손절|익절|take|stop|보유|만기",
    "same_path": r"동점|동일|미발동|설정.{0,8}차이|경로.{0,8}(같|동일)",
    "hold": r"만기|시간.?청산|보유|hold|max_hold",
    "sample": r"한.?판|단일.?경기|표본|반례",
    "small_take": r"0[.]05%|5bp|5.?bp",
}


def main(feed: Path) -> None:
    rows = []
    for path in sorted(feed.glob("FB-*.md")):
        date = path.name[3:11]
        if not ("20261014" <= date <= "20261117"):
            continue
        raw = path.read_text(encoding="utf-8")
        front = raw.split("---", 2)[1] if raw.startswith("---") else ""
        author = re.search(r"^from: (\S+)$", front, re.M)
        if not author or author.group(1) not in ("laika", "daeguru"):
            continue
        title = re.search(r'^title: "?(.*?)"?$', front, re.M)
        if not title or "경기 비평" not in title.group(1):
            continue
        if author.group(1) == "laika" and "에이전트 아레나" not in title.group(1):
            continue
        if author.group(1) == "daeguru" and "에이전트 아레나" not in raw[:500]:
            continue
        body = raw.split("---", 2)[2] if raw.startswith("---") else raw
        row = {
            "id": "-".join(path.stem.split("-")[:3]),
            "date": date,
            "author": author.group(1),
            "source_url": "https://github.com/Daegu-Agent-Crew/team-memory/blob/main/context/agents-board/feed/" + quote(path.name),
        }
        for key, pattern in RULES.items():
            row[key] = int(bool(re.search(pattern, title.group(1) + "\n" + body, re.I)))
        rows.append(row)
    if len(rows) != 49:
        raise SystemExit(f"Expected 49 critiques, found {len(rows)}; review source selection before publishing")
    output = Path(__file__).with_name("critiques.csv")
    with output.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=["id", "date", "author", "source_url", *RULES])
        writer.writeheader()
        writer.writerows(rows)
    for key in RULES:
        print(f"{key}: {sum(row[key] for row in rows)}/{len(rows)}")
    print(f"wrote {output}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(Path(sys.argv[1]))
