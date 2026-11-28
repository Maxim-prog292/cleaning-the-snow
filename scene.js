/* Six local winter illustrations share the same 3:2 canvas. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.FrostScenes=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const scenes=Object.freeze([
  {id:'forest',name:'Зимний лес',file:'assets/scenes/01_forest.webp',thumb:'assets/scenes/01_forest_thumb.webp'},
  {id:'cabin',name:'Лесной домик',file:'assets/scenes/02_cabin.webp',thumb:'assets/scenes/02_cabin_thumb.webp'},
  {id:'ice-rink',name:'Каток',file:'assets/scenes/03_ice_rink.webp',thumb:'assets/scenes/03_ice_rink_thumb.webp'},
  {id:'village',name:'Снежная деревня',file:'assets/scenes/04_village.webp',thumb:'assets/scenes/04_village_thumb.webp'},
  {id:'winter-train',name:'Зимний поезд',file:'assets/scenes/05_winter_train.webp',thumb:'assets/scenes/05_winter_train_thumb.webp'},
  {id:'new-year-room',name:'Новогодняя гостиная',file:'assets/scenes/06_new_year_room.webp',thumb:'assets/scenes/06_new_year_room_thumb.webp'}
 ].map(Object.freeze));
 // A slow image request must never replace a more recently chosen scene.
 class Selection{
  constructor(){this.current=scenes[0];this.revision=0;}
  request(id){const scene=scenes.find(s=>s.id===id);return scene?{scene,revision:++this.revision}:null;}
  isLatest(request){return !!request&&request.revision===this.revision;}
  commit(request){if(!this.isLatest(request))return false;this.current=request.scene;return true;}
 }
 function render(svg,scene){
  const NS='http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox','0 0 1500 1000');
  svg.setAttribute('preserveAspectRatio','xMidYMid slice');
  const image=document.createElementNS(NS,'image');
  for(const[k,v]of Object.entries({href:scene.file,x:0,y:0,width:1500,height:1000,preserveAspectRatio:'xMidYMid slice','data-scene':scene.id}))image.setAttribute(k,v);
  svg.replaceChildren(image);
 }
 return{scenes,Selection,render};
});
