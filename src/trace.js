"use strict";
(()=>{
 const {model,compile,compare}=FirstTrace,{lines}=compile(model),samples=compare(),NS="http://www.w3.org/2000/svg";
 const $=id=>document.getElementById(id), canvas=$("drawing");
 const svg=(tag,attrs)=>{const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;};
 canvas.setAttribute("viewBox",model.viewBox.join(" "));
 canvas.append(svg("image",{href:"assets/01-Bael_seal.png",x:0,y:0,width:450,height:450}));
 for(const line of lines)canvas.append(svg("polyline",{points:line.map(p=>p.join(",")).join(" "),class:"trace-mark trace-stroke"}));
 for(const [id,[x,y]] of Object.entries(model.nodes)){
   const circle=svg("circle",{cx:x,cy:y,r:2.4,class:"trace-mark trace-point"});
   const title=svg("title",{});title.textContent=id;circle.append(title);canvas.append(circle);
 }
 for(const n of document.querySelectorAll('input[name="layers"]'))n.addEventListener("change",()=>{
   if(n.checked)canvas.setAttribute("class",n.value==="overlay"?"":n.value);
 });
 const {trace,chord,controls}=samples;
 $("geometry-summary").textContent=trace.vertices+" modeled vertices · "+trace.edges+" links · "+trace.cycleRank+" independent cycles";
 const range=xs=>[Math.min(...xs),Math.max(...xs)];
 const [lo,hi]=range(controls.map(c=>c.metrics.meanHops)),[dl,dh]=range(controls.map(c=>c.metrics.diameter));
 for(const values of [
   ["Bael trace",trace.meanHops.toFixed(2),trace.diameter],
   ["Equal-link chord ring",chord.meanHops.toFixed(2),chord.diameter],
   ["Degree-matched rewires (8)",lo.toFixed(2)+"–"+hi.toFixed(2),dl+"–"+dh]
 ]){
   const row=document.createElement("tr");
   for(const [i,x] of values.entries()){const p=document.createElement(i===0?"th":"td");if(i===0)p.scope="row";p.textContent=x;row.append(p);}
   $("comparisons").append(row);
 }
 $("finding").textContent="This trace uses fewer mean hops than the chord ring, but more than all eight degree-matched rewires.";
})();
