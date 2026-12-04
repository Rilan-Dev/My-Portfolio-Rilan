"""Compare the five text-first PDF CVs with their companion TXT files."""
import pathlib,subprocess,re,json,unicodedata,collections,sys
def normalize(s):return re.sub(r'\s+',' ',unicodedata.normalize('NFKC',s)).strip().casefold()
def words(s):return re.findall(r"[\w@.+-]+",normalize(s))
out=[]
for pdf in sorted(pathlib.Path("public/downloads").glob("*.pdf")):
 info=subprocess.check_output(["pdfinfo",str(pdf)],text=True)
 text=subprocess.check_output(["pdftotext","-raw",str(pdf),"-"],text=True)
 normalized=normalize(text)
 expected=collections.Counter(words(pdf.with_suffix(".txt").read_text()))
 actual=collections.Counter(words(text));coverage=sum((expected&actual).values())/sum(expected.values())
 sections={x:normalize(x) in normalized for x in ["Professional summary","Experience","Selected engineering work","Technical skills","Education"]}
 order=[normalized.find(normalize(x)) for x in sections]
 pages=int(re.search(r"^Pages:\s+(\d+)",info,re.M).group(1))
 tagged=bool(re.search(r"^Tagged:\s+yes",info,re.M))
 out.append({"file":pdf.name,"pages":pages,"tagged":tagged,"word_coverage":round(coverage,4),"sections":sections,"section_order":all(a<b for a,b in zip(order,order[1:])),"replacement_characters":text.count("\ufffd"),"ok":pages==1 and tagged and coverage>=.95 and all(sections.values()) and order==sorted(order) and "\ufffd" not in text})
print(json.dumps(out,indent=2))
sys.exit(0 if len(out)==5 and all(x["ok"] for x in out) else 1)
