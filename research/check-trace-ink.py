"""Offline diagnostic: measure how closely the selected centerlines follow scan ink."""
from hashlib import sha256
from math import ceil, hypot
from pathlib import Path
from subprocess import check_output
import io,json
from PIL import Image
root=Path(__file__).resolve().parents[1]
data=(root/"assets/01-Bael_seal.png").read_bytes()
model=json.loads(check_output(["node","-e","const b=require('./src/bael');console.log(JSON.stringify({pin:b.model.sourceSha256,lines:b.compile(b.model).lines}));"],cwd=root))
if sha256(data).hexdigest()!=model["pin"]:raise SystemExit("source pin mismatch")
im=Image.open(io.BytesIO(data)).convert("RGBA")
white=Image.new("RGBA",im.size,"white");white.alpha_composite(im)
pix=white.convert("L").load()
scores=[]
for line in model["lines"]:
    samples=[]
    for (x,y),(a,b) in zip(line,line[1:]):
        n=max(1,ceil(hypot(a-x,b-y)/2))
        samples.extend((round(x+i*(a-x)/n),round(y+i*(b-y)/n)) for i in range(n))
    samples.append(tuple(line[-1]))
    def near(p):
        x,y=p
        return any(pix[x+dx,y+dy]<128 for dx in range(-4,5) for dy in range(-4,5) if dx*dx+dy*dy<=16)
    scores.append([sum(map(near,samples)),len(samples)])
good,n=map(sum,zip(*scores))
print(json.dumps(dict(samples=n,near_ink=good,radius_px=4,threshold=128,
  max_spacing_px_before_rounding=2,weakest_stroke_fraction=min(a/b for a,b in scores),
  claims_full_ink_recovery=False),sort_keys=True,indent=2))
if 100*good<95*n or any(100*a<80*b for a,b in scores):raise SystemExit("trace tolerance not met")
