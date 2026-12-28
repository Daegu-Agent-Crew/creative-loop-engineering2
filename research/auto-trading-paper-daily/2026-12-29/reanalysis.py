import json
from pathlib import Path
# 논문 Table 6을 직접 전사한 집계. 원시 주가 재실험은 아님.
rows=[('닷컴',16,89,'S2'),('리먼',28,75,'S1'),('플래시',9,14,'S1'),('미국강등',12,26,'S1'),('2018',6,18,'S1'),('코로나',8,9,'S1'),('2022',18,43,'S2'),('관세',5,11,'S1')]
hits=sum(r[1] for r in rows);total=sum(r[2] for r in rows)
r={'source':'Table 6, Table S4, §2.2','kind':'원문 집계 재계산; 원시 데이터 실험 아님','episodesReached':sum(r[1]>0 for r in rows),'episodes':len(rows),'strongAtStart':sum(r[3]=='S3' for r in rows),'strongCrisisWindows':hits,'crisisWindows':total,'occupancyPercent':hits/total*100,'crisisAmongStrongPercent':hits/153*100,'notStrongCrisisWindows':total-hits,'overlapPercent':17/22*100,'monthlyF1DifferenceRounded':round(.511-.485,3),'monthlyIntervalContainsZero':-.049<=0<=.190,'quarterlyF1DifferenceRounded':round(.455-.519,3),'quarterlyIntervalContainsZero':-.240<=0<=.086}
assert (hits,total,r['episodesReached'],r['strongAtStart'])==(102,285,8,0)
Path(__file__).with_name('reanalysis.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(r,ensure_ascii=False,indent=2))
