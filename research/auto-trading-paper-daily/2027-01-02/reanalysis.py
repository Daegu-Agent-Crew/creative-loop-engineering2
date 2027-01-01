"""원문 11쪽 주석 5.3의 인쇄값 검산. 선형계 독립 재현 아님."""
import json, math
from pathlib import Path
rows=[(2048,3.860e-6,1.370e-5),(4096,3.162e-6,1.263e-5),(8192,2.861e-6,1.215e-5),(16384,2.736e-6,1.195e-5),(32768,2.688e-6,1.187e-5),(65536,2.668e-6,1.184e-5)]
result={"source":"원문 11쪽 Remark 5.3","method":"반올림된 표의 비율·차이 재계산, 수치 모형 재실행 아님","rows":[{"cells":m,"C_error":c,"D_error":d,"D_div_C":d/c,"D_minus_C":d-c}for m,c,d in rows],"all_six_D_larger":all(d>c for _,c,d in rows),"last_refinement_C_percent":100*(rows[-1][1]/rows[-2][1]-1),"last_refinement_D_percent":100*(rows[-1][2]/rows[-2][2]-1),"alpha_threshold_N10":math.acos(.1)/math.pi,"effective_mean_coefficient":11/20,"effective_deviation_coefficient":1/20}
Path(__file__).with_suffix('.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False,indent=2))
