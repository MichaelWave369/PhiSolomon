"use strict";
(function(root){
const must = (condition,message) => {if(!condition)throw new RangeError(message);};
const range=n=>Array.from({length:n},(_,i)=>i);
function graph(n,edges) {
  must(Number.isInteger(n)&&n>0&&n<=512&&Array.isArray(edges)&&edges.length<=8192,"graph budget");
  const adj=range(n).map(()=>[]), keys=new Set();
  for(const e of edges){
    must(Array.isArray(e)&&e.length===2,"edge shape");
    const [a,b]=e;
    must(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<n&&b>=0&&b<n&&a!==b,"invalid edge");
    const key=Math.min(a,b)+":"+Math.max(a,b);
    must(!keys.has(key),"duplicate edge");
    keys.add(key);adj[a].push(b);adj[b].push(a);
  }
  return Object.freeze(adj.map(a=>Object.freeze(a.sort((x,y)=>x-y))));
}
const rings = n=>range(n).map(i=>[i,(i+1)%n]);
const city = range(9).flatMap(d=>rings(8).map(([a,b])=>[8*d+a,8*d+b]))
  .concat(rings(9).map(([a,b])=>[8*a,8*b]));
const chord = rings(72).concat(range(9).map(i=>[8*i,(8*i+32)%72]));
const grid = range(72).flatMap(i=>[...(i%8<7?[[i,i+1]]:[]),...(i<64?[[i,i+8]]:[])]);
const EDGE = Object.freeze(Object.fromEntries(Object.entries({city,ring:rings(72),chord,grid})
  .map(([k,e])=>[k,Object.freeze(e.map(x=>Object.freeze(x)))])));
const NETWORKS=Object.freeze(Object.fromEntries(Object.entries(EDGE).map(([k,e])=>[k,graph(72,e)])));
function pulse(g,source,{ttl=g.length-1,blocked=[]}={}){
  must(Number.isInteger(source)&&source>=0&&source<g.length,"source");
  must(Number.isInteger(ttl)&&ttl>=0&&ttl<=g.length-1,"TTL");
  must(Array.isArray(blocked)&&blocked.length<=g.length&&blocked.every(i=>Number.isInteger(i)&&i>=0&&i<g.length),"blocked cells");
  const skip=new Set(blocked);
  must(!skip.has(source),"source isolated");
  const distance=Array(g.length).fill(-1), parent=Array(g.length).fill(-1), queue=[source], layers=[[source]];
  distance[source]=0;
  for(let i=0;i<queue.length;i++){
    const a=queue[i],d=distance[a]; if(d===ttl)continue;
    for(const b of g[a]){
      if(skip.has(b)||distance[b]!==-1)continue;
      distance[b]=d+1;parent[b]=a;queue.push(b);
      (layers[d+1]??=[]).push(b);
    }
  }
  return {distance,parent,layers,reached:queue.length};
}
function metrics(g){
  const visited=new Set();let components=0,diameter=0,sum=0,pairs=0;
  g.forEach((_,i)=>{
    const s=pulse(g,i);
    if(!visited.has(i)){components++;s.distance.forEach((d,j)=>{if(d>=0)visited.add(j);});}
    s.distance.forEach((d,j)=>{if(d>0&&i<j){diameter=Math.max(diameter,d);sum+=d;pairs++;}});
  });
  const edges=g.reduce((s,a)=>s+a.length,0)/2;
  return {vertices:g.length,edges,components,cycleRank:edges-g.length+components,
    diameter:components===1?diameter:null,reachablePairs:pairs,hopSum:sum,meanHops:pairs?sum/pairs:null};
}
// Bounded exact-integer polyline topology. Every drawn crossing is a junction.
// Refuse ambiguous overdraw and coordinates that would need rational vertices.
function topology(strokes){
  must(Array.isArray(strokes)&&strokes.length>0&&strokes.length<=64,"stroke budget");
  const segments=[], key=p=>p.join(","), cross=(a,b)=>a[0]*b[1]-a[1]*b[0],
    diff=(a,b)=>[a[0]-b[0],a[1]-b[1]],
    same=(a,b)=>key(a)===key(b);
  const on=(p,a,b)=>cross(diff(p,a),diff(b,a))===0&&p.every((v,i)=>v>=Math.min(a[i],b[i])&&v<=Math.max(a[i],b[i]));
  for(const stroke of strokes){
    must(Array.isArray(stroke)&&stroke.length>=2&&stroke.length<=65,"polyline budget");
    must(stroke.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isInteger(v)&&Math.abs(v)<=256)),"integer coordinates");
    for(let i=1;i<stroke.length;i++){
      const a=stroke[i-1],b=stroke[i];
      must(!same(a,b)&&segments.length<128,"zero-length or segment budget");
      segments.push({a,b,points:new Map([[key(a),a],[key(b),b]])});
    }
  }
  for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
    const s=segments[i],t=segments[j],u=diff(s.b,s.a),v=diff(t.b,t.a),w=diff(t.a,s.a);
    const den=cross(u,v);
    if(!den){
      if(cross(w,u)!==0)continue;
      const touching=new Map([s.a,s.b,t.a,t.b].filter(p=>on(p,s.a,s.b)&&on(p,t.a,t.b)).map(p=>[key(p),p]));
      must(touching.size<=1,"overlapping collinear strokes");
      for(const [k,p] of touching){s.points.set(k,p);t.points.set(k,p);}
    }else{
      const a=cross(w,v)/den,b=cross(w,u)/den;
      if(a<0||a>1||b<0||b>1)continue;
      const n=cross(w,v),nums=s.a.map((x,k)=>x*den+n*u[k]);
      must(nums.every(x=>x%den===0),"noninteger junction");
      const p=nums.map(x=>x/den);s.points.set(key(p),p);t.points.set(key(p),p);
    }
  }
  const pmap=new Map(),edges=[];
  for(const {a,b,points} of segments){
    const axis=a[0]!==b[0]?0:1;
    const ids=[...points.values()].sort((x,y)=>x[axis]-y[axis]).map(p=>{
      const k=key(p);if(!pmap.has(k))pmap.set(k,{id:pmap.size,p});return pmap.get(k).id;
    });
    for(let i=1;i<ids.length;i++)edges.push([ids[i-1],ids[i]]);
  }
  return {points:[...pmap.values()].map(x=>x.p),edges,metrics:metrics(graph(pmap.size,edges))};
}
const strokes=Object.freeze([
  [[16,48],[32,12],[64,12],[80,48],[64,84],[32,84],[16,48]],
  [[8,48],[88,48]], [[48,4],[48,92]]
].map(s=>Object.freeze(s.map(p=>Object.freeze(p)))));
const api=Object.freeze({graph,pulse,metrics,topology,strokes,EDGE,NETWORKS});
if(typeof module!=="undefined")module.exports=api;else root.PhiSolomonEngine=api;
})(globalThis);

