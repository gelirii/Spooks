let pinBoxes=[];
function drawPins(){
 pinBoxes=[];
 if(quiet||placing||g.done.length>=3)return;
 for(let i=0;i<3;i++){
  let m=specials[i];if(!all.includes(m)||g.first&(1<<i))continue;
  let [x,y]=toScreen(m.x+(i===0?22:0),m.b-m.h*(i===0?.64:.9));
  if(x<21||x>W-20||y<70||y>H-116)continue;
  let s=W<650?17:20;y+=3*Math.sin(clock*2.7+i)-3;
  c.save();c.translate(x,y);c.shadowColor='#35240b80';c.shadowOffsetY=3;c.shadowBlur=4;
  polygon(c,[[-9,s-5],[0,s+9],[9,s-5]],'#ffe19a','#4d301a',2);
  ellipse(c,0,0,s+2,s+2,'#583817');c.shadowColor='transparent';
  ellipse(c,0,0,s+.3,s+.3,'#f5d18b');ellipse(c,0,0,s-2,s-2,'#473921');
  c.drawImage(art[goods[i]],-s*.75,-s*.64,s*1.5,s*1.28);c.restore();
  pinBoxes.push({x,y,i,m})
 }
}
function ambient(){
 if(!g.quiet){
  for(let i=0;i<95;i++){
   let x=((i*3761+anim*17)%1764)-882,y=((i*1277+anim*6+Math.sin(anim*.9+i)*12)%1200)-600;
   let f=(Math.sin(anim*1.3+i*3.12)+1)*.35;
   ellipse(c,x,y,1.9,1,'rgba(255,250,187,'+f+')',anim*.8+i)
  }
  for(let i=0;i<8;i++){
   let x=(i*437%700)-350+Math.sin(anim*.89+i)*38,y=(i*265%436)-196+Math.cos(anim*.76+i)*23;
   c.save();c.translate(x,y);c.rotate(Math.sin(i+anim)*.5);let wing=1.5+Math.cos(anim*21+i);
   ellipse(c,-wing,0,wing,3.1,'#ffeec5',-.37);ellipse(c,wing,0,wing,3.1,i%2?'#ffd477':'#ffffef',.37);c.restore()
  }
  for(let i=0;i<3;i++){
   let x=((anim*42+i*36)%1640)-832,y=-273+i*15+Math.sin(anim*.52)*49;
   let dh=Math.sin(anim*4.25+i*3)*6;stroke(c,[[x-9,y-dh],[x-5,y-dh*.7-2],[x,y],[x+5,y-dh*.7-2],[x+9,y-dh]],'#34291cbb',1.9)
  }
 }
}
function fireworks(){
 if(festival<=clock)return;
 for(let j=0;j<7;j++){
  const f=(clock*.62+j*.735)%1,col=['#ffcd53','#dd5345','#fff4b4','#f29542','#ed8294','#fff7a1','#ffb64d'][j];
  const x=480*Math.sin(j*9.5+Math.floor(clock*.62+j*.735)*54),y=-242+Math.sin(j*7.225)*170;
  c.globalAlpha=1-f;for(let i=0;i<32;i++){
   const a=i/32*TAU,r=(84+18*Math.cos(i*32))*Math.sqrt(f);
   let xx=x+Math.sin(a)*r,yy=y+Math.cos(a)*r+86*f*f;
   stroke(c,[[xx-Math.sin(a)*12,yy-Math.cos(a)*12],[xx,yy]],col,2.9);ellipse(c,xx,yy,3,3,'#fff7ca')
  }
 }c.globalAlpha=1
}
function riverFX(){
 if(g.quiet)return;
 for(let i=0;i<110;i++){
  let y=(i*68.8+anim*14)%1590-795,x=river(y)+16*Math.sin(i*3.13);
  if(has('bridge')&&Math.abs(y-24)<25||has('roads')&&(Math.abs(y+173)<25||Math.abs(y-146)<25))continue;
  let a=Math.sin(anim*2.4+i)*.24+.31;
  ellipse(c,x,y,1+a*15,1,'rgba(226,255,236,'+a+')',-.14)
 }
}
function render(dt){
 let ease=g.quiet?1:1-Math.exp(-dt*6.2);
 for(let k of ['x','y','z'])cam[k]+=(aim[k]-cam[k])*ease;
 const z=cam.z, [x,y]=toScreen(0,0);
 c.setTransform(px*z,0,0,px*z,px*x,px*y);c.imageSmoothingEnabled=true;
 c.lineCap='round';c.lineJoin='round';
 const [l,u]=toWorld(0,0),[r,b]=toWorld(W,H);
 if(l<-worldW||r>worldW||u<-worldH||b>worldH){
  if(!pattern)pattern=c.createPattern(art.meadow,'repeat');c.fillStyle=pattern;c.fillRect(l-4,u-4,r-l+8,b-u+8)
 }
 c.drawImage(terrain,-worldW,-worldH,2*worldW,2*worldH);
 riverFX();dragonPass(true);
 for(const v of walkers)walk(v);
 let ordered=all.filter(o=>o.x+o.w*.57>l&&o.x-o.w*.57<r&&o.y+o.w*.25>u&&o.y-o.h<b).concat(walkers).sort((a,b)=>a.depth-b.depth);
 hitboxes=ordered;
 for(let n of ordered)drawObject(n);
 if(g.job)buildSite();
 ambient();dragonPass();fireworks();
 if(placing)drawPlots();
 c.setTransform(px,0,0,px,0,0);
 drawFX();drawPins()
}
function whatAt(x,y){
 for(let s of pinBoxes)if(Math.hypot(s.x-x,s.y-y)<28)return s.m;
 const [a,b]=toWorld(x,y);
 for(let k=hitboxes.length-1;k>=0;k--){
  let n=hitboxes[k];if(n.wall||n.turret||n.pic==='fern')continue;
  if(Math.abs(n.x-a)<Math.max(n.w*.45,12/cam.z)&&b<=n.b+4&&b>n.b-n.h*.96)return n
 }
 return null
}

