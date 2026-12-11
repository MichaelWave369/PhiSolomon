"use strict";
const {test}=require("node:test"), assert=require("node:assert/strict");
const A=require("../src/atlas.js"),E=require("../src/engine.js");
function oracle(n,edges,blocked=[]){
  const bad=new Set(blocked);
  const d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j&&!bad.has(i)?0:Infinity));
  for(const [i,j] of edges)if(!bad.has(i)&&!bad.has(j))d[i][j]=d[j][i]=1;
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
  return d;
}
test("atlas preserves 72 labels, nine districts, and modern/historical distinction",()=>{
  assert.equal(A.cells.length,72);assert.equal(A.districts.length,9);
  assert.equal(new Set(A.cells.map(x=>x.name)).size,72);
  assert.deepEqual(A.cells.map(x=>x.id),Array.from({length:72},(_,i)=>i+1));
  for(const d of A.districts)assert.equal(A.cells.filter(x=>x.district===d.id).length,8);
  assert.equal(A.cells[0].name,"Bael");assert.equal(A.cells[71].name,"Andromalius");
  assert.equal(A.cells.filter(x=>x.reference).length,3);
  assert.ok(A.cells.every(x=>x.traceStatus==="untraced"&&x.displayGeometry==="modern-synthetic"&&x.source.startsWith("https://commons.wikimedia.org/")));
});
for(const [name,g] of Object.entries(E.NETWORKS)){
  test(name+" pulse agrees with an independent all-pairs oracle",()=>{
    const ref=oracle(g.length,E.EDGE[name]);
    const m=E.metrics(g);let sum=0,max=0;
    for(let i=0;i<g.length;i++){
      const p=E.pulse(g,i);
      assert.deepEqual(p.distance,ref[i]); assert.equal(p.reached,72);
      for(let j=0;j<g.length;j++)if(i!==j){
        assert.ok(g[p.parent[j]].includes(j));assert.equal(p.distance[p.parent[j]],p.distance[j]-1);
        if(i<j){sum+=ref[i][j];max=Math.max(max,ref[i][j]);}
      }
    }
    assert.equal(m.diameter,max);assert.equal(m.hopSum,sum);assert.equal(m.reachablePairs,2556);
    assert.equal(m.edges,{city:81,ring:72,chord:81,grid:127}[name]);
    assert.equal(m.cycleRank,m.edges-71);
  });
}
test("isolated district cannot transmit; TTL is independent of isolation",()=>{
  const blocked=[0,1,2,3,4,5,6,7],g=E.NETWORKS.city,ref=oracle(72,E.EDGE.city,blocked);
  for(const source of [8,40,71])for(const ttl of [0,1,4,71]){
    const p=E.pulse(g,source,{blocked,ttl});
    assert.deepEqual(p.distance,ref[source].map(x=>x<=ttl?x:-1));
    assert.deepEqual(p,E.pulse(g,source,{blocked:[...blocked].reverse(),ttl}));
  }
  assert.equal(E.pulse(g,8,{blocked}).reached,64);
  assert.throws(()=>E.pulse(g,0,{blocked}),/source isolated/);
  assert.throws(()=>E.pulse(g,0,{ttl:100}),/TTL/);
  assert.throws(()=>E.pulse(g,0,{blocked:["0"]}),/blocked cells/);
});
test("geometry creates exact intersections, components, and an integer cycle rank",()=>{
  const t=E.topology(E.strokes);
  assert.deepEqual([t.metrics.vertices,t.metrics.edges,t.metrics.components,t.metrics.cycleRank],[13,16,1,4]);
  assert.ok(t.points.some(p=>p[0]===48&&p[1]===48));
  const cross=E.topology([[[0,1],[2,1]],[[1,0],[1,2]]]);
  assert.deepEqual([cross.metrics.vertices,cross.metrics.edges,cross.metrics.cycleRank],[5,4,0]);
  const disconnected=E.topology([[[0,0],[1,0]],[[0,1],[1,1]]]);
  assert.equal(disconnected.metrics.components,2);assert.equal(disconnected.metrics.diameter,null);
  const tJunction=E.topology([[[0,0],[2,0]],[[1,0],[1,1]]]);
  assert.equal(tJunction.metrics.edges,3);
});
test("unclear and malformed geometry and graphs fail closed",()=>{
  assert.throws(()=>E.topology([[[0,0],[2,0]],[[1,0],[3,0]]]),/overlapping/);
  assert.throws(()=>E.topology([[[0,0],[1,1]],[[0,1],[1,0]]]),/noninteger/);
  assert.throws(()=>E.topology([[[0,0],[0,0]]]),/zero-length/);
  assert.throws(()=>E.topology([[[0,0],[999,999]]]),/integer coordinates/);
  assert.throws(()=>E.graph(2,[[0,1],[1,0]]),/duplicate/);
  assert.throws(()=>E.graph(2,[[0,0]]),/invalid edge/);
});
test("simulation does not claim a routing advantage at equal link count",()=>{
  const city=E.metrics(E.NETWORKS.city),chord=E.metrics(E.NETWORKS.chord);
  assert.equal(city.edges,chord.edges);
  assert.ok(city.meanHops>chord.meanHops);
});

test("three historical images match their pinned Commons bytes",()=>{
  const {createHash}=require("node:crypto"),{readFileSync}=require("node:fs"),{join}=require("node:path");
  const pins={1:"e2732ec14d502c78aa8da8cb3e9715e6dcf117a4",42:"6c13b5f0a01698c3cb588b822ff8453054d57024",68:"2379350d3f695cd7f75b29fe8338c972198de390"};
  for(const cell of A.cells){
    if(!Object.hasOwn(pins,cell.id)){assert.equal(cell.image,null);continue;}
    const b=readFileSync(join(__dirname,"..",cell.image));
    assert.equal(b.subarray(1,4).toString(),"PNG");
    assert.equal(createHash("sha1").update(b).digest("hex"),pins[cell.id]);
  }
});
test("retained topology measurements match fresh output",()=>{
  const {execFileSync}=require("node:child_process"),{join}=require("node:path"),{readFileSync}=require("node:fs");
  const dir=join(__dirname,"..","research");
  const observed=JSON.parse(execFileSync(process.execPath,[join(dir,"measure.cjs")],{encoding:"utf8"}));
  assert.deepEqual(observed,JSON.parse(readFileSync(join(dir,"first-seal-metrics.json"),"utf8")));
});
