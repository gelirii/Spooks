'use strict';
const $=s=>document.getElementById(s),play=$('world'),c=play.getContext('2d',{alpha:false});
const art={},sil={},TAU=Math.PI*2;
const pictures='meadow oak fir birch rocks berries maple fern stump pine shed lumber cottage pantry quarry farm house market mill forge keep castle barracks palace tower chapel nest inn wood stone food fellow knight king hammer book whelp'.split(' ');
const loadArt=()=>Promise.all(pictures.map(n=>new Promise((ok,fail)=>{
 const i=new Image;art[n]=i;
 i.onload=()=>{if(n!=='meadow'){
 const a=document.createElement('canvas');a.width=104;a.height=Math.round(i.height/i.width*a.width);
 const ax=a.getContext('2d');ax.drawImage(i,0,0,a.width,a.height);ax.globalCompositeOperation='source-in';ax.fillStyle='#2d371f';ax.fillRect(0,0,a.width,a.height);sil[n]=a}
 ok()};i.onerror=fail;i.src='art/'+n+'.webp'
})));
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function pick(r,list){return list[Math.floor(r()*list.length)]}
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(x,y,a,b)=>Math.hypot(x-a,(y-b)*1.48);
function ellipse(ctx,x,y,w,h,col,ang=0){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,w,h,ang,0,TAU);ctx.fill()}
function polygon(ctx,pts,color,line,width=1){ctx.beginPath();pts.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}}
function stroke(ctx,pts,color,width){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
function halo(ctx,x,y,w,h,color,edge){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);const a=ctx.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,color);a.addColorStop(1,edge||'rgba(0,0,0,0)');ctx.fillStyle=a;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
let W=0,H=0,px=1,clock=0,anim=0,age=0,festival=0,cam={x:0,y:-15,z:1},aim={...cam},follow=true,quiet=false,placing=null;
let terrain=document.createElement('canvas'),t=terrain.getContext('2d'),pattern=null,all=[],forest=[],specials=[],homes=[],decor=[],particles=[],walkers=[],dragons=[],shore=[],borders=[],hitboxes=[],fliers=[],startTime=0;
const worldW=1120,worldH=900;
const toScreen=(x,y)=>[W*.5+(x-cam.x)*cam.z,H*focusY()+(y-cam.y)*cam.z],toWorld=(x,y)=>[cam.x+(x-W*.5)/cam.z,cam.y+(y-H*focusY())/cam.z];
function focusY(){return quiet?.5:(W<650?.473:.458)}
function fit(){
 const count=g.done.length;
 const bw=Math.min(495+count*57,1540),bh=Math.min(520+count*27,1110);
 const needW=has('bridge')?Math.max(1320,bw):bw;
 let z=Math.min(W/needW,H/bh,2.15);
 if(W<650&&H>W*1.18)z=Math.min(W/(count<5?448+count*48:Math.max(735,needW*.84)),H/bh);
 return {x:has('bridge')&&!has('roads')?30:0,y:count>=10?-82:count>=4?-36:-12,z}
}
function limitCam(){
 aim.z=cap(aim.z,Math.max(.205,Math.min(W/1850,H/1440)),Math.max(2.8,fit().z*2.2));
 aim.x=cap(aim.x,-820,820);aim.y=cap(aim.y,-620,620);
}
function recentre(now=false){aim=fit();follow=true;if(now)cam={...aim}}
function resize(){
 W=play.clientWidth;H=play.clientHeight;px=Math.min(devicePixelRatio||1,2,Math.sqrt(2950000/(W*H)));
 play.width=Math.round(W*px);play.height=Math.round(H*px);
 if(follow)recentre(true);else limitCam()
}
function zoomBy(f,x=W*.5,y=H*focusY()){
 const orig=toWorld(x,y);follow=false;aim.z*=f;limitCam();
 aim.x=orig[0]-(x-W*.5)/aim.z;aim.y=orig[1]-(y-H*focusY())/aim.z;limitCam()
}
function river(y){return 406+Math.sin(y/128+.4)*52+Math.sin(y/54+.9)*19+.00015*y*y}
function edge(y){return 31+Math.sin(y/67)*6+Math.cos(y/17)*2.5+Math.sin(y/7)}
function inRiver(x,y,buf=0){return Math.abs(x-river(y))<edge(y)+buf}
function makeForest(){
 const rng=random(807);
 forest=[];specials=[];shore=[];
 function add(pic,x,y,w,target=-1,flip=false){
  let n=object(pic,x,y,w,flip);n.nature=true;n.key=forest.length;n.kind=pic==='rocks'?1:pic==='berries'?2:pic==='fern'?-1:0;
  if(target>=0)specials[target]=n;
  forest.push(n);return n
 }
 add('oak',-181,-16,181,0);add('fir',163,-55,141);add('rocks',164,66,76,1);add('berries',-129,94,63,2);
 add('fern',-202,7,44);add('stump',99,24,43);add('fern',196,78,29);
 add('birch',-75,-117,112);add('fir',-258,-89,143);
 add('maple',271,27,148);add('pine',239,-94,95);add('fir',-20,-165,97);add('oak',99,-170,152);
 add('fir',-245,95,124);add('berries',261,105,60);add('oak',-301,75,169);
 add('rocks',-294,138,53);add('birch',339,105,120);add('stump',-122,-19,31);
 add('maple',-303,-50,113);add('pine',-359,36,149);
 add('fern',-85,-70,35);add('fern',138,-43,42);add('rocks',-145,-109,55);
 add('oak',-220,260,191);add('fir',222,250,152);add('birch',-121,286,120);add('pine',123,295,137);
 add('fern',82,138,46);add('fern',-163,156,39);add('rocks',303,-104,47);
 add('pine',-203,-151,123);add('fir',-143,-154,137);add('pine',34,-121,80);
 add('berries',76,-85,36);add('fir',264,177,114);
 for(let i=0;i<3600;i++){
  const x=rng()*3000-1500,y=rng()*2560-1280;
  if((Math.abs(x)<330&&y<285&&y>-205)||inRiver(x,y,20)||dist(x,y,0,0)<290)continue;
  if(Math.sin(.018*x)+Math.cos(.014*y)+Math.sin(.02*y+.021*x)<-1.18&&rng()<.91)continue;
  const pic=pick(rng,['oak','fir','oak','fir','birch','maple','fir','pine','birch','pine','oak','fir','oak','berries','rocks','fern','fir','pine','fir','oak','oak','birch','maple']);
  const w=(pic==='fern'||pic==='berries'||pic==='rocks'?39:pic==='fir'?107:pic==='pine'?90:136)*(.68+rng()*.48);
  if(forest.some(b=>Math.abs(b.x-x)<(b.w+w)*.305&&Math.abs(b.y-y)<(b.w+w)*.244))continue;
  add(pic,x,y,w,-1,rng()>.47)
 }
 for(let i=0;i<700;i++){
  const y=rng()*1950-975,d=rng()>.5?1:-1;
  shore.push([river(y)+d*(edge(y)+rng()*11-6),y,1+rng()*5,d]);
 }
}
function object(pic,x,y,w,flip=false){
 let h=w*art[pic].height/art[pic].width;
 const base=({oak:.023,maple:.025,fir:.028,pine:.028,birch:.027,rocks:.125,berries:.13,fern:.11,stump:.11,tower:.105,nest:.11})[pic]??.16;
 return {x,y,w,h,pic,b:y+base*w,flip,depth:y+.05*w}
}

