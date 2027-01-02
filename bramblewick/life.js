const villagers=['Will','Ada','Ned','Rose','Pip','Maud','Finn','Agnes','Edith','Moss','Wren','Rowan','Tom','Bess','Robin','Ivy','Edwin','Mabel','Isla','Ash'];
function updateVillagers(){
 const total=Math.min(43,Math.ceil(1+Math.pow(stats().pop-1,.73)));
 walkers=[];
 for(let i=0;i<total;i++){
  let hero=i===0,role=hero?'fellow':has('crown')&&i===1?'king':has('knights')&&i%4===2?'knight':'folk';
  let home=homes[(i*5+1)%homes.length];
  const u=home.x<0?1:-1;
  let path=[[home.x+u*home.w*.24,home.y+home.w*.23],[home.x*.73,home.y+40],[home.x*.48,57],[-5+(i*23)%63,55]];
  if(home.x>425)path=[[home.x,home.y+22],[534,24],[398,24],[270,43],[74,54]];
  if(home.y<-133)path=[[home.x,home.y+29],[home.x+u*48,home.y+48],[home.x+u*72,32]];
  if(has('roads')&&i%3===1){
   path=[];for(let j=0;j<36;j++)path.push(ring(0,-40,520,292,(i+j)*TAU/36))
  }
  if(role==='king')path=[[4,-94],[5,-40],[70,28],[60,60],[-26,55]];
  if(role==='knight'&&i%8===2)path=[[-8,-63],[-89,-44],[-164,-6],[-187,36],[-150,76],[9,73],[151,57],[212,15],[273,-42]];
  if(hero)path=g.done.length?[[-27,45],[-70,42],[-139,4],[-156,-22]]:[[-41,49],[-60,51],[-103,16],[-150,-1]];
  let h=hero?Math.max(35,58-1.8*g.done.length):role==='king'?51:role==='knight'?42:Math.max(27,42-g.done.length*1.3);
  let sum=0,trail=path.map(([x,y],j)=>{if(j)sum+=Math.hypot(x-path[j-1][0],y-path[j-1][1]);return {x,y,d:sum}});
  walkers.push({i,role,h,trail,sum,w:h*.8,name:role==='king'?'King Oswin':role==='knight'?'Dame Nell':villagers[i%villagers.length],actor:true,hero})
 }
}
function walk(v){
 const speed=v.hero?32:29+v.i%5*3,secs=v.sum/speed,sit=v.hero?3.6:1.5;
 let t=(anim+v.i*3.741)%(secs*2+sit*2);
 v.going=t<secs+sit;
 let d=cap((v.going?t-sit:t-secs-sit),0,secs)*speed;
 if(!v.going)d=v.sum-d;
 v.standing=d<=.1||d>=v.sum-.1;
 const end=Math.max(1,v.trail.findIndex(p=>p.d>=d-.0001)),a=v.trail[end-1],b=v.trail[end];
 const k=cap((d-a.d)/Math.max(.001,b.d-a.d),0,1);
 v.x=a.x+(b.x-a.x)*k;v.y=a.y+(b.y-a.y)*k;
 v.left=(b.x-a.x<0)===v.going;v.b=v.y;v.depth=v.y+4;
 v.swing=v.standing?0:Math.sin(anim*10+v.i);v.step=v.standing?0:Math.abs(v.swing);
 if(v.hero&&v.standing&&d>2)v.left=true
}
function drawFolk(v){
 const shade=['#327065','#ab4739','#5d6993','#994662','#bc7b29','#428599','#557236'][v.i%7];
 let ink='#482e22',skin=['#f2b880','#edb183','#ba7852','#f3bb82','#a96940'][v.i%5],hair=['#744226','#ae5627','#583725','#e8af58'][v.i%4];
 c.lineCap='round';c.lineJoin='round';
 for(let a of [-1,1]){
  let end=4*a+v.swing*a*3;
  stroke(c,[[a*3,-15],[end,-3],[end-2,-2]],ink,5.4)
 }
 polygon(c,[[-7,-26],[5,-26],[10,-10],[-9,-10]],shade,ink,1.4);
 stroke(c,[[-7,-17],[7,-17]],'#563723',2);
 ellipse(c,0,-30,9.8,10.2,ink);ellipse(c,-1,-30,8.7,9,skin);
 ellipse(c,1,-35.3,9,5,hair);ellipse(c,6,-32,4.5,7,hair);
 ellipse(c,-5,-30,1,1.45,ink);ellipse(c,-9,-28,2.3,1.6,skin);
 if(v.i%3===0){ellipse(c,0,-36,13,3,'#a56c2c');ellipse(c,0,-38,7,4,'#e8b759')}
 if(v.i%3===1){ellipse(c,5,-34,6,8,'#eee3b9',-.15);ellipse(c,0,-37,9,4,'#fff0ce')}
 let hand=3-5*v.swing;stroke(c,[[4,-23],[hand,-15]],ink,6.5);stroke(c,[[4,-23],[hand,-15]],shade,4.7);ellipse(c,hand,-14,2.8,2.8,skin)
}
function person(v){
 const h=v.h;
 c.save();c.translate(v.x,v.y);
 ellipse(c,2,0,h*.345,h*.09,'#4427186b');
 c.scale((v.left?1:-1)*h/44,h/44);
 c.translate(0,-v.step*1.7);
 if(v.role==='folk')drawFolk(v);
 else{
  const im=art[v.role],w=44*im.width/im.height;
  if(v.standing||v.role==='king'){c.drawImage(im,-w/2,-44,w,44)}
  else{
   const join=.77;c.drawImage(im,0,0,im.width,im.height*join,-w/2,-44,w,44*join);
   for(let j=0;j<2;j++){
    const f=j===0?-.25:.25;
    c.save();c.translate(w*f,-44*(1-join));c.rotate(f*v.swing*1.42);
    c.drawImage(im,im.width*.5*j,im.height*(join-.025),im.width*.5,im.height*(1.025-join),-w*.25,-1.1,w*.5,44*(1.025-join));c.restore()
   }
  }
 }
 if(!v.going&&!v.standing&&(v.hero||v.role==='folk'&&v.i%3!==0))c.drawImage(art[goods[v.hero?0:v.i%3]],-21,-26,18,14);
 c.restore()
}
function smoke(o){
 const chimney={shed:[.207,.044],cottage:[.27,.05],house:[.226,.034],forge:[.28,.048],inn:[.22,.068],pantry:[.25,.067]}[o.pic];
 if(!chimney||o.pic==='pantry')return;
 const s=o.w/137,x=o.x+o.w*chimney[0]*(o.flip?-1:1),y=o.b-o.h+o.h*chimney[1];
 for(let i=0;i<9;i++){
  const h=(anim*.224+i/9+Math.abs(o.x)*.31)%1,xx=x+(Math.sin(5*h-anim*1.25)*h*11+h*h*30)*s,yy=y-h*85*s;
  const a=.42*(1-h);
  ellipse(c,xx,yy,(3.5+9*h)*s,(5.6+9*h)*s,'rgba(255,248,220,'+a+')',.12)
 }
}
function drawObject(n){
 if(n.actor){person(n);return}
 if(n.wall){wall(n);return}
 if(n.smoke)smoke(n);
 const x=n.x,b=n.b,w=n.w,h=n.h;
 c.save();c.translate(x,b);if(n.flip)c.scale(-1,1);
 if(n.tapped&&clock-n.tapped<.33){
  let k=(clock-n.tapped)*3;
  c.rotate(Math.sin(k*TAU*1.5)*.044*(1-k))
 }
 c.drawImage(art[n.pic],-w/2,-h,w,h);
 if(n.pic==='shed'){
  halo(c,-.077*w,-.425*h,11,13,'#ffc734ac','#ffb32900')
 }
 c.restore()
}
function dust(x,y,count=10,type=0){
 for(let i=0;i<count;i++){
  const a=Math.random()*TAU,v=22+Math.random()*74;
  particles.push({x,y,dx:Math.cos(a)*v,dy:Math.sin(a)*v-68,s:1+Math.random()*3,color:pick(Math.random,[['#cf9134','#f5d287','#6a972b'],['#d6d1a5','#646151','#f7edb7'],['#d34727','#faad3b','#efd694'],['#f4dd9b','#fff6c3','#e6ba68']][type]),start:clock,life:.5+Math.random()*.47})
 }
}
function flyValue(i,n,x,y){
 fliers.push({i,n,x,y,start:clock});
 if(fliers.length>15)fliers.shift()
}
function drawFX(){
 particles=particles.filter(p=>clock-p.start<p.life);
 for(const p of particles){
  let a=clock-p.start;c.globalAlpha=1-a/p.life;ellipse(c,p.x+p.dx*a,p.y+p.dy*a+142*a*a,p.s,p.s*.61,p.color,8*a)
 }
 c.globalAlpha=1;
 fliers=fliers.filter(p=>clock-p.start<1.03);
 for(const p of fliers){
  let a=clock-p.start,x=cap(p.x,45,W-45),y=cap(p.y,90,H-120)-a*56;
  c.globalAlpha=cap(1.9-a*2,0,1);c.drawImage(art[goods[p.i]],x-31,y-19,28,24);
  c.font='bold 22px Georgia, serif';c.lineWidth=4;c.strokeStyle='#422917';c.fillStyle='#fff3bc';c.strokeText('+'+p.n,x,y);c.fillText('+'+p.n,x,y)
 }c.globalAlpha=1
}
function buildSite(){
 let p=current(),f=1-g.job.left/g.job.span;
 const sites=p.sites.length?p.sites:p.id==='hatch'?[[262,-184,87]]:p.id==='walls'?[[-160,327,89],[160,327,89]]:p.id==='roads'?[[-456,112,99],[418,-84,98]]:[[8,106,100]];
 for(let [x,y,w,flip,pic] of sites){
  const b=object(pic||p.pic,x,y,w,flip);
  c.save();c.translate(x,b.b);if(b.flip)c.scale(-1,1);
  ellipse(c,1,-w*.05,w*.57,w*.18,'#96693488');
  c.save();c.beginPath();c.rect(-w*.5,-b.h*f,w,b.h*f);c.clip();c.drawImage(art[b.pic],-w*.5,-b.h,w,b.h);c.restore();
  let h=b.h*(.45+.35*f);
  for(let u of [-.44,0,.44]){
   stroke(c,[[w*u,0],[w*u,-h]],'#684224',4);stroke(c,[[w*u-.5,0],[w*u-.5,-h]],'#d6924b',2)
  }
  for(let hh of [.15,.5,.87]){
   stroke(c,[[-w*.49,-hh*h],[w*.47,-hh*h]],'#644028',5);stroke(c,[[-w*.49,-hh*h-1],[w*.47,-hh*h-1]],'#d49c58',2)
  }
  stroke(c,[[-w*.44,0],[0,-h],[w*.44,0]],'#87502c',3);
  c.save();c.translate(w*.31,-h+Math.sin(anim*12)*5);c.rotate(Math.sin(anim*12)*.35);c.drawImage(art.hammer,-19,-21,39,39);c.restore();c.restore()
 }
}
function drawDragon(x,y,flip,size,f,index,shadow){
 const flap=Math.sin(f),ink='#38261a';
 const scales=['#2e7b51','#a34235','#3c6987','#af6932','#7360a1'][index%5],belly=index%2?'#ffcc69':'#eab962';
 c.save();c.translate(x,y);c.scale(flip?-size:size,size);c.rotate(.075*Math.cos(f/3));
 c.lineJoin='round';c.lineCap='round';
 if(shadow)c.globalAlpha=.3;
 function wing(a){
  c.save();c.scale(1,a);let reach=(a===1?41:46)+flap*14;
  const fix=a*flap*10;
  const struts=[[4,8],[9-fix,reach*.66],[58-fix,reach],[42,reach*.55],[40,reach*.26],[32,6],[22,1]];
  polygon(c,struts,shadow?'#353323':a===1?'#d58032':'#f0a442',shadow?'#353323':ink,2.5);
  if(!shadow){
   for(let [xx,yy] of struts.slice(2,6))stroke(c,[[9-fix,reach*.66],[xx,yy]],'#895328',1.5);
   stroke(c,struts.slice(0,3),scales,3)
  }c.restore()
 }
 wing(-1);
 let tail=[];
 for(let i=0;i<20;i++){let a=i/19;tail.push([7+a*86,Math.sin(a*6+f*.4)*a*12])}
 for(let i=1;i<tail.length;i++)stroke(c,[tail[i-1],tail[i]],shadow?'#353323':ink,16-i*.69);
 if(!shadow)for(let i=1;i<tail.length;i++)stroke(c,[tail[i-1],tail[i]],scales,13-i*.61);
 stroke(c,[[-33,-6],[-11,-4],[8,0],[24,0]],shadow?'#353323':ink,17);
 if(!shadow){
  stroke(c,[[-33,-6],[-11,-4],[8,0],[24,0]],scales,14);
  stroke(c,[[-33,0],[-12,3],[8,5]],belly,3)
 }
 polygon(c,[[-31,1],[-48,0],[-55,-6],[-51,-13],[-43,-14],[-36,-20],[-22,-23],[-30,-13],[-19,-14],[-27,-6]],shadow?'#353323':scales,shadow?'#353323':ink,2);
 if(!shadow){ellipse(c,-41,-11,3.4,2.6,'#ffe671');ellipse(c,-42,-11,1.5,2,ink)}
 wing(1);c.restore()
}
function dragonPass(shadow=false){
 if(!has('hatch'))return;
 const count=Math.min(5,1+g.fairs);
 for(let j=0;j<count;j++){
  let a=anim*(.186+j*.014)+j*TAU/count;
  let x=Math.cos(a)*(465-j*36),y=Math.sin(a)*(227-j*15)-94;
  const scale=(.88+.12*Math.sin(a))*(j?.82:1.07);
  drawDragon(x+(shadow?44:0),y+(shadow?58:-78),Math.sin(a)<0,scale,anim*4.6+j,j,shadow)
 }
}


