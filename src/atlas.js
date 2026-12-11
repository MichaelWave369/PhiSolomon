"use strict";
(function(root){
const names = "Bael|Agares|Vassago|Samigina|Marbas|Valefor|Amon|Barbatos|Paimon|Buer|Gusion|Sitri|Beleth|Leraje|Eligos|Zepar|Botis|Bathin|Sallos|Purson|Marax|Ipos|Aim|Naberius|Glasya-Labolas|Bune|Ronove|Berith|Astaroth|Forneus|Foras|Asmoday|Gaap|Furfur|Marchosias|Stolas|Phenex|Halphas|Malphas|Raum|Focalor|Vepar|Sabnock|Shax|Vine|Bifrons|Uvall|Haagenti|Crocell|Furcas|Balam|Alloces|Camio|Murmur|Orobas|Gremory|Ose|Amy|Orias|Vapula|Zagan|Valac|Andras|Haures|Andrealphus|Cimejes|Amdusias|Belial|Decarabia|Seere|Dantalion|Andromalius".split("|");
const districts = [
  ["Genesis","Initialization & formation","#efad70"],["Mnemosyne","Memory & persistence","#ecd27d"],
  ["Logos","Logic & mathematics","#9fdaa6"],["Nexus","Communication & routing","#7ce0ca"],
  ["Chronos","Timing & synchronization","#82c7ea"],["Aether","Signal processing","#a8baff"],
  ["Oracle","Prediction & inference","#c5a8ed"],["Forge","Adaptation & optimization","#e8a0cc"],
  ["Guardian","Verification & isolation","#f3ada7"]
].map(([name,purpose,color],i)=>Object.freeze({id:i,name,purpose,color}));
const catalog = "https://en.wikisource.org/wiki/The_Lesser_Key_of_Solomon";
const source = "https://commons.wikimedia.org/wiki/File:The_Book_of_the_Goetia_(Mathers-Crowley,_1904).djvu";
const examples = {1:"01-Bael_seal.png",42:"42-Vepar_seal01.png",68:"68-Belial_seal.png"};
const cells = names.map((name,i)=>Object.freeze({
  id:i+1,name,district:Math.floor(i/8),catalog,source,
  reference: examples[i+1] ? "https://commons.wikimedia.org/wiki/File:"+examples[i+1] : null,
  image:examples[i+1] ? "assets/"+examples[i+1] : null,
  traceStatus:"untraced",displayGeometry:"modern-synthetic"
}));
const exports = Object.freeze({districts:Object.freeze(districts),cells:Object.freeze(cells),catalog,source});
if(typeof module!=="undefined")module.exports=exports; else root.SealAtlas=exports;
})(globalThis);

