"use strict";
const {NETWORKS,metrics,topology,strokes}=require("../src/engine.js");
const {cells,districts}=require("../src/atlas.js");
console.log(JSON.stringify({schema:"phisolomon.first-seal.metrics.v1",
  atlas:{entries:cells.length,districts:districts.length,specificReferenceImages:cells.filter(x=>x.reference).length,historicalTracings:0},
  graphModel:"simple undirected unweighted graph",
  graphs:Object.fromEntries(Object.entries(NETWORKS).map(([k,g])=>[k,metrics(g)])),
  syntheticGlyph:topology(strokes).metrics},null,2));

