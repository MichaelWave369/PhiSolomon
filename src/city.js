"use strict";
(()=>{
const $=id=>document.getElementById(id), {cells,districts}=SealAtlas, E=PhiSolomonEngine;
const map=$("city"),NS="http://www.w3.org/2000/svg";
function svg(tag,attrs={},label=""){
  const n=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
  if(label)n.textContent=label;return n;
}
const detail=$("atlas"),iso=$("isolation");
const points=[], nodes=[], wires=[], c=380;
const directions=[[-1,0],[-.707,-.707],[0,-1],[.707,-.707],[1,0],[.707,.707],[0,1],[-.707,.707]];
let index=0, plan=null,frame=-1,timer=null;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
for(const r of [104,124,146,237,317,340])map.append(svg("circle",{cx:c,cy:c,r,class:"ornament"}));
for(const d of districts){
  const a=(d.id*40-90)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a);
  const x=c+236*ux,y=c+236*uy;
  map.append(svg("line",{x1:c+149*ux,y1:c+149*uy,x2:x,y2:y,class:"spoke"}));
  map.append(svg("circle",{cx:x,cy:y,r:58,class:"districtFill",stroke:d.color}));
  const q=c+315*ux,p=c+315*uy;
  map.append(svg("text",{x:q,y:p+5,fill:d.color,class:"mapLabel"},d.name.toUpperCase()));
  directions.forEach(([dx,dy])=>points.push([x+41*(dx*ux-dy*uy),y+41*(dx*uy+dy*ux)]));
  iso.add(new Option(d.name,String(d.id)));
}
map.append(svg("text",{x:c,y:c+7,class:"coreSigil"},"ΦΣ"));
map.append(svg("text",{x:c,y:c+29,class:"coreLabel"},"OBSERVATORY"));
map.append(svg("text",{x:c,y:c+47,class:"coreLabel"},"DISPLAY ONLY"));
for(const [a,b] of E.EDGE.city){
  const [x1,y1]=points[a],[x2,y2]=points[b];
  const n=svg("line",{x1,y1,x2,y2,class:"wire"+(Math.floor(a/8)!==Math.floor(b/8)?" bus":"")});
  map.append(n);wires.push([a,b,n]);
}
for(const [i,item] of cells.entries()){
  const d=districts[item.district], [x,y]=points[i], number=String(item.id).padStart(2,"0");
  detail.add(new Option(number+" · "+item.name,String(i)));
  const n=svg("g",{class:"cell"+(i%8===0?" portal":""),transform:"translate("+x+" "+y+")",
    tabindex:0,role:"button","aria-label":"Cell "+number+" "+item.name,"aria-pressed":"false"});
  n.style.setProperty("--cell",d.color);
  n.append(svg("title",{},d.name+" / "+item.name));
  n.append(svg("circle",{r:11}),svg("text",{y:3,class:"nodeLabel"},number));
  n.addEventListener("click",()=>choose(i));
  n.addEventListener("keydown",event=>{
    if(event.key==="Enter"||event.key===" "){event.preventDefault();choose(i);}
  });
  map.append(n);nodes.push(n);
}
function blocked(){const d=Number(iso.value);return d<0?[]:Array.from({length:8},(_,i)=>d*8+i);}
function paint(){
  const off=new Set(blocked()),active=i=>!!plan&&plan.distance[i]>=0&&plan.distance[i]<=frame;
  nodes.forEach((n,i)=>{
    n.classList.toggle("chosen",i===index);n.classList.toggle("active",active(i));
    n.classList.toggle("blocked",off.has(i));n.setAttribute("aria-pressed",String(i===index));
  });
  for(const [a,b,n] of wires)n.classList.toggle("flow",active(a)&&active(b)&&(plan.parent[a]===b||plan.parent[b]===a));
  $("step").disabled=Boolean(plan&&frame>=plan.layers.length-1)||off.has(index);
  $("send").disabled=off.has(index);
}
function cancel(){if(timer!==null){clearInterval(timer);timer=null;}}
function reset(){
  cancel();plan=null;frame=-1;$("limit").textContent=$("ttl").value;paint();
  $("status").textContent=blocked().includes(index)?"Source isolated. Choose a different cell or remove isolation.":"Origin: "+cells[index].name+". Ready to send.";
}
function choose(i){
  index=i;const cell=cells[i],d=districts[cell.district];detail.value=String(i);
  $("selected-number").textContent="CELL "+String(cell.id).padStart(2,"0");
  $("name").textContent=cell.name;$("district").textContent=d.name;$("purpose").textContent=d.purpose;
  $("record").href=cell.catalog;
  $("reference").hidden=!cell.reference;
  if(cell.reference)$("reference").href=cell.reference;else $("reference").removeAttribute("href");
  $("historical").hidden=!cell.image;
  if(cell.image){$("seal-image").src=cell.image;$("seal-image").alt="Historical seal of "+cell.name;}
  else {$("seal-image").removeAttribute("src");$("seal-image").alt="";}
  reset();
}
function prepare(){plan=E.pulse(E.NETWORKS.city,index,{ttl:Number($("ttl").value),blocked:blocked()});frame=-1;}
function step(){
  if(!plan)prepare(); if(frame<plan.layers.length-1)frame++;
  const seen=plan.layers.slice(0,frame+1).flat().length;
  const end=frame===plan.layers.length-1;
  $("status").textContent="Hop "+frame+" · "+seen+" / 72 reached"+(end?" · pulse complete":"");
  if(end)cancel();paint();
}
$("send").addEventListener("click",()=>{cancel();prepare();if(reducedMotion.matches){frame=plan.layers.length-2;step();return;}step();if(frame<plan.layers.length-1)timer=setInterval(step,125);});
$("step").addEventListener("click",()=>{cancel();step();});
$("reset").addEventListener("click",reset);
detail.addEventListener("change",()=>choose(Number(detail.value)));iso.addEventListener("change",reset);$("ttl").addEventListener("input",reset);
const trace=E.topology(E.strokes),glyph=$("glyph");
for(const s of E.strokes)glyph.append(svg("polyline",{points:s.map(p=>p.join(",")).join(" "),class:"glyphWire"}));
for(const [x,y] of trace.points)glyph.append(svg("circle",{cx:x,cy:y,r:2,class:"junction"}));
$("glyphStats").textContent=trace.metrics.vertices+" vertices · "+trace.metrics.edges+" edges · "+trace.metrics.cycleRank+" independent cycles.";
for(const [key,label] of [["city","PhiSolomon"],["ring","Ring"],["chord","Chord ring"],["grid","Grid"]]){
  const m=E.metrics(E.NETWORKS[key]),row=document.createElement("tr");
  for(const value of [label,m.edges,m.meanHops.toFixed(2),m.diameter]){
    const td=document.createElement("td");td.textContent=value;row.append(td);
  }
  $("metrics").append(row);
}
choose(0);
})();

