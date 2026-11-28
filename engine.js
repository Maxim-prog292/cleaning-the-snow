(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.FrostEngine=factory();})(globalThis,function(){
'use strict';
class Coverage{
 constructor(cols=100,rows=70){this.cols=cols;this.rows=rows;this.reset();}
 reset(){this.cells=new Uint8Array(this.cols*this.rows);this.count=0;}
 dab(x,y,rx,ry){if(![x,y,rx,ry].every(Number.isFinite)||rx<=0||ry<=0)return;const left=Math.max(0,Math.floor((x-rx)*this.cols)),right=Math.min(this.cols-1,Math.ceil((x+rx)*this.cols)),top=Math.max(0,Math.floor((y-ry)*this.rows)),bottom=Math.min(this.rows-1,Math.ceil((y+ry)*this.rows));for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){const k=j*this.cols+i;if(!this.cells[k]&&Math.hypot(((i+.5)/this.cols-x)/rx,((j+.5)/this.rows-y)/ry)<=1){this.cells[k]=1;this.count++;}}}
 get progress(){return this.count/this.cells.length;}
}
function interpolate(a,b,spacing){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/spacing));return Array.from({length:n},(_,i)=>({x:a.x+(b.x-a.x)*(i+1)/n,y:a.y+(b.y-a.y)*(i+1)/n}));}
return{Coverage,interpolate};});
