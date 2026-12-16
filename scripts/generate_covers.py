#!/usr/bin/env python3
"""Original lightweight illustrated case-study covers; no fabricated product screenshots."""
import json,hashlib,math,random,textwrap
from pathlib import Path
from xml.sax.saxutils import escape

import utils.transport
import utils.session
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"public/assets/images/covers"
P.mkdir(parents=True,exist_ok=True)
DATA=ROOT/"data/exported-portfolio.json"
data=json.loads(DATA.read_text())
PAL={
"platform":("#122636","#17404B","#83DDC9","#98BFE7"),
"research":("#24233D","#35345A","#C4B7FF","#83DDC9"),
"ai":("#111D32","#13283C","#62E5C3","#A7C3FF"),
"web development":("#1E1A30","#332847","#B6A0FF","#F0BA81"),
"applications":("#1B2442","#252955","#9CC4FF","#C9A9FF"),
"backend":("#112B2B","#163D42","#83E5C5","#79C7DD"),
}
def lines(text,limit=23,max_lines=3):
 words=text.replace("—","-").split()
 rows=[];line=""
 for word in words:
  if len(line+" "+word)>limit and line:
   rows.append(line);line=word
  else:line=(line+" "+word).strip()
  if len(rows)>=max_lines:break
 if len(rows)<max_lines and line:rows.append(line)
 if len(rows)>max_lines:rows=rows[:max_lines]
 if len(rows)==max_lines and sum(len(x.split()) for x in rows)<len(words):
  rows[-1]=rows[-1][:max(0,limit-3)]+"..."
 return rows
def build(title,slug,category,index,eyebrow):
 a,b,c,d=PAL.get(category,PAL["web development"])
 seed=int(hashlib.sha1(slug.encode()).hexdigest()[:8],16)
 rng=random.Random(seed)
 display=lines(title,22,3)
 # Graphics reference an abstract system map, never a claimed screenshot.
 grid="".join(f'<path d="M{x} 0V400" stroke="white" opacity=".035"/>' for x in range(0,641,40))
 grid+="".join(f'<path d="M0 {y}H640" stroke="white" opacity=".035"/>' for y in range(0,401,40))
 circles="".join(f'<circle cx="{rng.randint(390,620)}" cy="{rng.randint(50,350)}" r="{rng.randint(2,6)}" fill="{c}" opacity="{rng.uniform(.18,.6):.2f}"/>' for _ in range(21))
 nodes=[(int(490+130*math.cos(v*math.pi/3)),int(206+115*math.sin(v*math.pi/3))) for v in range(6)]
 links="".join(f'<path d="M{x} {y}L{nodes[(i+2)%6][0]} {nodes[(i+2)%6][1]}" stroke="{d}" stroke-width="1.4" opacity=".33"/>' for i,(x,y) in enumerate(nodes))
 nodesvg="".join(f'<circle cx="{x}" cy="{y}" r="10" fill="{a}" stroke="{c}" stroke-width="2"/><circle cx="{x}" cy="{y}" r="3" fill="{c}"/>' for x,y in nodes)
 texts="".join(f'<text x="54" y="{179+j*47}" font-size="{36 if len(t)<=21 else 30}" font-weight="750" letter-spacing="-1.3" fill="#F7F9FC">{escape(t)}</text>' for j,t in enumerate(display))
 svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="Illustration for {escape(title)}">
<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>
<radialGradient id="h"><stop stop-color="{c}" stop-opacity=".18"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>
<clipPath id="clip"><rect width="640" height="400" rx="26"/></clipPath></defs>
<g clip-path="url(#clip)">
<rect width="640" height="400" fill="url(#g)"/><rect width="640" height="400" fill="none" stroke="#FFFFFF" stroke-opacity=".12"/>
{grid}<circle cx="510" cy="203" r="220" fill="url(#h)"/>
<circle cx="510" cy="206" r="128" stroke="{c}" stroke-opacity=".25" stroke-width="1" fill="none"/>
<circle cx="510" cy="206" r="94" stroke="{d}" stroke-opacity=".14" stroke-width="1" fill="none"/>
{links}{nodesvg}{circles}
<rect x="38" y="38" width="170" height="29" rx="14" fill="{c}" opacity=".14"/>
<circle cx="53" cy="52" r="4" fill="{c}"/>
<text x="67" y="56" font-family="Arial, sans-serif" fill="{c}" font-size="12" font-weight="700" letter-spacing="1.3">{escape(eyebrow.upper())}</text>
<text x="55" y="113" fill="#FFFFFF" opacity=".58" font-family="Arial, sans-serif" font-size="13" letter-spacing="2.8">SELECTED ENGINEERING WORK</text>
<g font-family="Arial, sans-serif">{texts}</g>
<path d="M54 340H310" stroke="#FFFFFF" opacity=".22"/>
<text x="54" y="366" font-family="Arial, sans-serif" fill="#FFFFFF" opacity=".66" font-size="12" letter-spacing="1">RILAN / PORTFOLIO</text>
<text x="587" y="365" font-family="Arial, sans-serif" text-anchor="end" fill="{c}" opacity=".84" font-size="13" font-weight="700">{index:02d}</text>
</g></svg>'''
 f=P/(slug+".svg");f.write_text(svg)
 return "./assets/images/covers/"+slug+".svg"
for ix,p in enumerate(data["portfolio"]["projects"],1):
 p["image"]=build(p["title"],p["slug"],p["category"],ix,{"ai":"Applied AI","applications":"Mobile systems","backend":"Backend & data","platform":"Platform & DevOps","research":"Research & labs"}.get(p["category"],"Full-stack"))
 p["imageDescription"]="Original illustrative artwork; not a product screenshot"
for ix,p in enumerate(data["blog"]["posts"],1):
 p["image"]=build(p["title"],"editorial-"+p["slug"],"ai" if ix==1 else "web development",ix,"Field notes")
for path in [DATA,ROOT/"data/exported-portfolio.json"]:
 path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
print("COVERS",len(list(P.glob("*.svg"))),"files","JSON synced")
