function ring(cx,cy,rx,ry,an){return [cx+Math.cos(an)*rx,cy+Math.sin(an)*ry]}
function lane(rx,ry,cy,w){road(Array.from({length:105},(_,i)=>ring(0,cy,rx,ry,TAU*i/104)),w,true)}
function ramparts(rx,ry,cy,size,num){
 const count=num*8;
 for(let i=0;i<count;i++){
  let a=i*TAU/count;
  const p=ring(0,cy,rx,ry,a),q=ring(0,cy,rx,ry,(i+1)*TAU/count);
  if(!(Math.abs(p[0]+q[0])<size*2.25&&p[1]>cy)&&!inRiver(p[0],p[1],2)){
   borders.push({wall:true,x:p[0],y:p[1],xx:q[0],yy:q[1],depth:(q[1]+p[1])*.5,ht:size,w:105,h:80});
  }
  if((i%8===0&&!inRiver(p[0],p[1],38)&&Math.abs(p[0])>15)||(Math.abs(p[0])<size*2.25&&p[1]>cy&&Math.abs(p[0])>(size>30?42:20))){
   const v=object('tower',p[0],p[1],size*1.43);v.depth+=size*.69;v.turret=true;borders.push(v)
  }
 }
}
function wall(o){
 const {x,y,xx,yy,ht:h}=o;
 let m=xx-x,n=yy-y,d=Math.hypot(m,n);
 c.save();c.translate(x,y);c.transform(m/d,n/d,0,1,0,0);
 const front=n>=0?'#ab8261':'#d3b080';
 c.fillStyle=front;c.fillRect(-1,-h,d+2,h);c.fillStyle='#6d5341';c.fillRect(-1,-3,d+2,3);c.fillRect(-1,-h,d+2,5);
 c.fillStyle='#ffe0a2';c.fillRect(-1,-h-2,d+2,4);
 let ct=Math.max(1,Math.round(d/11));
 for(let i=0;i<ct;i++){
  const a=i*d/ct;
  c.fillStyle='#6f553c';c.fillRect(a,-h-8,d/ct*.65,8);
  c.fillStyle=front;c.fillRect(a+1,-h-7,d/ct*.55,7);
  c.fillStyle='#ffdfa7';c.fillRect(a,-h-9,d/ct*.65,2.5);
  c.fillStyle='#80594470';c.fillRect(a,-h*.42-(i%2)*5,5,1.5)
 }c.restore()
}
function field(x,y,w,h,green=false,dir=0){
 t.save();t.translate(x,y);t.scale(1,.65);t.rotate(dir);
 const r=random(x*10+y|0);t.lineJoin='round';
 let corners=[[-w,-h],[w,-h],[w,h],[-w,h]];
 polygon(t,corners,'#97703f','#7c6334',3);
 for(let a=-w+4;a<w;a+=7){
  stroke(t,[[a,-h+2],[a,h-3]],green?'#4f7829':'#b9802f',5);
  for(let b=h-6;b>-h;b-=6){
   const xx=a+r()*3,yy=b+r()*3;
   ellipse(t,xx,yy,3,5,green?'#68922f':'#e3a839');ellipse(t,xx-.8,yy-2,2.4,3.3,green?'#a9c546':'#f5d465')
  }
 }t.restore()
}
function fences(x,y,n,drop,run=21){
 const pts=Array.from({length:n+1},(_,i)=>[x+run*i,y+drop*i]);
 for(let h of [6,13]){
  let p=pts.map(([a,b])=>[a,b-h]);stroke(t,p,'#573820',4);stroke(t,p.map(([a,b])=>[a,b-1]),'#b57a3e',2)
 }
 for(let [a,b] of pts){
  t.fillStyle='#553b29';t.fillRect(a-2.4,b-16,5,17);t.fillStyle='#97602f';t.fillRect(a-1.3,b-16,2.6,16);
  ellipse(t,a,b-16,2.8,1.7,'#dfab67')
 }
}
function placeable(x,y){
 return !inRiver(x,y,50)&&Math.hypot(x/705,(y+48)/395)<.95&&!homes.some(o=>dist(x,y,o.x,o.y)<(o.w+92)*.51)&&!borders.some(o=>dist(x,y,o.x,o.y)<46)
}
function populate(){
 homes=[];borders=[];
 function house(id,pic,x,y,w,f=false){
  let a=object(pic,x,y,w,f);a.id=id;a.kind=-1;
  a.smoke=['shed','cottage','house','forge','pantry','inn'].includes(pic);
  homes.push(a)
 }
 house('shed','shed',13,2,Math.max(94,147-4.3*g.done.length));
 for(let id of g.done){
  if(id==='keep'&&has('court')||id==='court'&&has('crown')||id==='nest'&&has('hatch'))continue;
  for(let [x,y,w,f,pic] of byId[id].sites)house(id,pic||byId[id].pic,x,y,w,!!f)
 }
 if(has('roads')){
  const r=random(751);
  for(let [ct,rx,ry,sz] of [[36,585,326,86],[28,460,249,79]]){
   for(let i=0;i<ct;i++){
    let a=(i+.5)*TAU/ct,[x,y]=ring(0,-40,rx,ry,a),w=sz*(.85+r()*.23);
    if(inRiver(x,y,w*.47)||Math.abs(x)<46&&y>0||Math.abs(y-36)<48||homes.some(h=>dist(x,y,h.x,h.y)<(h.w+w)*.475))continue;
    if((i%5===0||i%11===0)&&ry===249)continue;
    house('roads',pick(r,['cottage','house','house','pantry','inn','house','farm']),x,y,w,x>0)
   }
  }
 }
 for(const ex of g.extra)house('extra',ex.type,ex.x,ex.y,86,ex.x>0);
 if(has('gardens')){
   const r=random(940);
   for(let j=0;j<48;j++){
    let a=j*TAU/48,[x,y]=ring(0,-40,400,210,a);
    if(Math.abs(x)<61||inRiver(x,y,48)||homes.some(b=>dist(b.x,b.y,x,y)<b.w*.53+13))continue;
    if(j%3===0||j%3===1)house('gardens',j%2?'oak':'birch',x,y,r()*14+38,j%2)
   }
 }
 if(has('hatch'))house('hatch','whelp',258,-182,86);
 if(has('court'))ramparts(175,118,-170,26,8);
 if(has('walls'))ramparts(690,402,-42,42,16)
}
function clearTree(n){
 if(n.pic==='fern'&&g.done.length<2)return false;
 const d=Math.hypot(n.x,(n.y+40)*1.46);
 if(has('roads')&&d<668)return true;
 if(has('court')&&d<406)return true;
 if(g.done.length>3&&d<202+(g.done.length-4)*24)return true;
 if(has('fields')&&dist(n.x,n.y,-414,-214)<186)return true;
 if(has('bridge')&&n.x>265&&n.x<638&&n.y>-115&&n.y<200)return true;
 if(!g.done.length&&!g.job)return false;
 if(n.pic==='stump'&&n.w>36&&g.done.length<5)return false;
 let others=homes.slice(1);
 if(g.job)others.push(...current().sites.map(([x,y,w])=>({x,y,w})));
 return others.some(o=>dist(o.x,o.y,n.x,n.y)<(n.w+o.w)*.56||n.y>o.y&&n.y-o.y<n.h*.85&&Math.abs(n.x-o.x)<(o.w+n.w)*.38)
}
function paintTerrain(){
 const ratio=1.13;
 if(!terrain.width||terrain.width!==Math.ceil(worldW*ratio*2)){terrain.width=Math.ceil(worldW*ratio*2);terrain.height=Math.ceil(worldH*ratio*2)}
 t.setTransform(ratio,0,0,ratio,terrain.width/2,terrain.height/2);
 t.fillStyle=t.createPattern(art.meadow,'repeat');t.fillRect(-worldW,-worldH,worldW*2+1,worldH*2+1);
 halo(t,0,-12,325,188,'#fff3a548','#ffe58000');flowers();
 const paved=has('court');
 if(has('fields')){
  field(-475,-181,55,59,false,-.49);field(-328,-295,65,41,false,-.52);field(-583,-184,42,69,true,-.52)
 }
 if(has('gardens')){
  for(let i=0;i<28;i++){
   let a=TAU*(i+.55)/28,[x,y]=ring(0,-40,367,202,a);
   if(inRiver(x,y,52)||homes.some(h=>dist(x,y,h.x,h.y)<h.w*.49+40))continue;
   field(x,y,30,42,i%4!==0,a+.17)
  }
 }
 if(has('gardens')){
  for(let i=0;i<42;i++){
   let a=TAU*i/42,[x,y]=ring(0,-40,310,211,a);
   if(inRiver(x,y,29)||Math.abs(x)<55||homes.some(h=>dist(x,y,h.x,h.y)<h.w*.38+19))continue;
   field(x,y,21,27,i%3!==0,a)
  }
 }
 if(has('roads')){
  lane(523,294,-40,25);
  for(let i=0;i<8;i++){
   let a=TAU*i/8;let [x,y]=ring(0,-40,713,413,a);road([[x,y],ring(0,-40,507,292,a),ring(0,-40,224,144,a),[0,45]],21,true)
  }
 }
 if(paved)lane(211,146,-167,21);
 if(has('bridge'))road([[-555,37],[-318,65],[-94,55],[83,57],[253,44],[475,21],[660,24]],25,paved);
 if(has('keep'))road([[0,-117],[0,-53],[-13,-32],[-24,5],[-34,47]],26,paved);
 if(has('market'))road([[-28,51],[1,137],[-7,241],[2,348],[22,412],[65,435],[112,524]],24,paved);
 else{
  const way=[[-19,19],[-47,54],[-39,79],[-18,98],[3,114],[12,138],[6,156],[-19,182],[-34,208],[-38,244],[-26,265],[-2,292],[27,312],[63,341],[87,372],[93,401]];
  road(way,20,false,.48);
 }
 if(has('market'))yard(28,67,176,75);
 for(let b of homes){
  if(b.id==="gardens")continue;
  const u=b.flip?-1:1,bx=b.x-u*.2*b.w,by=b.y+.15*b.w;
  if(b.id==='shed')yard(0,15,165,81);
  else{
   if(!['roads','hatch','keep','court','crown'].includes(b.id)){
    let path=[[bx,by],[bx*.81,by+18],[bx*.5,42],[10,51]];
    if(by<-110&&bx<-235)path=[[bx,by],[bx-28,by+27],[-394,-43],[-351,68]];
    if(bx>420)path=[[bx,by],[521,by+18],[547,22]];
    road(path,13,paved)
   }
   yard(b.x,b.y,b.w*.86,b.w*.39)
  }
 }
 if(has('fields'))fences(-522,-109,5,-6);
 if(!has('market')){fences(75,-10,3,-10);fences(-129,23,2,8)}
 water();if(has('bridge'))bridge(24);
 if(has('roads')){bridge(-173);bridge(146)}
 for(let b of all){
  if(b.wall||b.w<20)continue;
  const w=b.w,k=b.nature?.38:.33;
  t.save();t.translate(b.x,b.y+1);t.transform(w/104,0,-.55*w/104,k*w/104,0,0);
  t.globalAlpha=b.nature?.28:.32;
  t.drawImage(sil[b.pic],-52,-sil[b.pic].height+(b.b-b.y)/w*104);
  t.restore();
  let wid=b.nature?w*.47:w*.63;
  halo(t,b.x+1,b.y+2,wid,wid*.38,'#463a1bbe','#47361900')
 }
}
function renew(complete=true){
 populate();
 all=[...forest.filter(n=>!clearTree(n)),...homes,...borders];all.sort((a,b)=>a.depth-b.depth);
 if(complete)paintTerrain();updateVillagers();
 if(follow)recentre()
}
