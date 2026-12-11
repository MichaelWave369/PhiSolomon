"use strict";
const test=require("node:test"),eq=require("node:assert/strict");
const {createHash}=require("node:crypto"),{readFileSync}=require("node:fs"),{join}=require("node:path");
const E=require("../src/engine"),B=require("../src/bael");
const bytes=readFileSync(join(__dirname,"../assets/01-Bael_seal.png"));
function oracle(n,edges){
  const d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));
  for(const [a,b] of edges)d[a][b]=d[b][a]=1;
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
  return d;
}
test("pinned historical image and explicit central-mark graph",()=>{
  eq.equal(createHash("sha256").update(bytes).digest("hex"),B.model.sourceSha256);
  const {ids,edges,graph,lines}=B.compile(B.model);
  eq.deepEqual([ids.length,edges.length,lines.length,E.metrics(graph).cycleRank],[39,52,52,14]);
  eq.equal(B.model.atlasEntry,1);
  // Positive control: the two closed foot rings each retain four distinct links.
  const edge=(a,b)=>graph[ids.indexOf(a)].includes(ids.indexOf(b));
  for(const ring of [["LL","LC1","LC2","LC3"],["RL","RC1","RC2","RC3"]]){
    for(let i=0;i<4;i++)eq.ok(edge(ring[i],ring[(i+1)%4]));
  }
});
test("nine comparison baselines match the link budget; eight preserve vertex degrees",()=>{
  const {edges,graph}=B.compile(B.model), n=graph.length;
  const testGraphs=[["trace",edges],["chord",B.chordRing(n,edges.length)]];
  const seen=new Set();
  for(const seed of B.seeds){
    const control=B.rewired(n,edges,seed);
    eq.deepEqual(E.graph(n,control).map(a=>a.length),graph.map(a=>a.length));
    const key=JSON.stringify(control.map(e=>[...e].sort((a,b)=>a-b).join(":")).sort());
    eq.ok(!seen.has(key));seen.add(key);
    testGraphs.push([seed,control]);
  }
  for(const [name,edgeList] of testGraphs){
    eq.equal(edgeList.length,52,String(name));
    const ref=oracle(n,edgeList),g=E.graph(n,edgeList);
    for(let i=0;i<n;i++)eq.deepEqual(E.pulse(g,i).distance,ref[i]);
    eq.equal(E.metrics(g).reachablePairs,741);
  }
  const r=B.compare();
  eq.ok(r.trace.meanHops<r.chord.meanHops);
  eq.ok(r.controls.every(c=>c.metrics.meanHops<r.trace.meanHops));
});
test("invalid authored lines and duplicate connections are refused",()=>{
  const x=structuredClone(B.model);x.strokes.push(["L","not-a-node"]);eq.throws(()=>B.compile(x),/invalid authored/);
  const y=structuredClone(B.model);y.strokes.push(["L","L1"]);eq.throws(()=>B.compile(y),/duplicate edge/);
  const z=structuredClone(B.model);z.nodes.L=[-1,1];eq.throws(()=>B.compile(z),/outside scan/);
});
test("retained trace benchmark equals fresh output",()=>{
  const m=JSON.parse(readFileSync(join(__dirname,"../research/bael-trace-metrics.json"),"utf8"));
  eq.deepEqual(m,B.compare());
});
