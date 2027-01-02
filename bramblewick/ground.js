function scatter(){
 const r=random(4493);decor=[];
 for(let i=0;i<1470;i++){
  const x=(r()-.5)*2110,y=(r()-.5)*1700;
  if(!inRiver(x,y,7))decor.push({x,y,s:.35+r()*.88,k:r(),n:2+Math.floor(r()*7),color:pick(r,['#ffebac','#fff7e3','#f4ba44','#fff5d3','#edd46b','#c9aaec'])})
 }
}
function flowers(){
 const r=random(1433);
 for(let {x,y,s,k,n,color} of decor){
  if(Math.abs(x)<130&&Math.abs(y)<37)continue;
  for(let j=0;j<n;j++){
   let xx=x+(r()-.5)*28*s,yy=y+(r()-.5)*14*s;
   if(k<.19){
    ellipse(t,xx+1,yy+1,3.2*s,1.7*s,'#48502059');
    ellipse(t,xx,yy,2.7*s,1.75*s,'#87805d');ellipse(t,xx-.4,yy-.7,2.3*s,1*s,'#d4c295')
   }else{
    let a=(r()*4+3)*s;
    ellipse(t,xx,yy,a*.8,1.4*s,'#56651f64');
    ellipse(t,xx-1.1,yy-a*.31,s,a*.56,'#66802a',-.6);ellipse(t,xx+1,yy-a*.33,s,a*.52,'#738a2c',.72);
    ellipse(t,xx,yy-a+1,1.85*s,1.5*s,'#886519a1');
    if(k<.23){ellipse(t,xx,yy-a,3*s,2*s,'#bd5229');ellipse(t,xx-.75,yy-a-.65,1*s,.7*s,'#fff0b1')}
    else{ellipse(t,xx,yy-a,1.75*s,1.7*s,color);ellipse(t,xx+.65,yy-a,.75*s,.75*s,'#df9619')}
   }
  }
 }
}
function water(){
 const r=random(3982);
 function band(a,col){const pts=[];for(let y=-worldH;y<=worldH;y+=3)pts.push([river(y)+edge(y)+a,y]);for(let y=worldH;y>=-worldH;y-=3)pts.push([river(y)-edge(y)-a,y]);polygon(t,pts,col)}
 band(9,'#999149a3');band(6,'#d6b578');band(2,'#897350');band(.5,'#436d67');band(-2,'#73b39c');band(-6,'#5aa8a3');band(-11,'#449aa0');band(-18,'#3e9198');
 for(let i=0;i<2150;i++){
  const y=r()*worldH*2-worldH,v=r()*2-1;
  ellipse(t,river(y)+v*edge(y)*.93,y,1+r()*7,.3+r()*.95,pick(r,['#bfe6c874','#b9e6d138','#284f641f','#447c8f42']),-.1)
 }
 for(let d of [-1,1]){let pts=[];for(let y=-worldH;y<=worldH;y+=3)pts.push([river(y)+d*(edge(y)-2)+Math.sin(y/2),y]);stroke(t,pts,'#e3eacb98',1.1)}
 for(let [x,y,w,d] of shore){
  if(r()<.65){ellipse(t,x+2,y+1,w*1.3,w*.83,'#43564080');ellipse(t,x,y,w,w*.8,'#706f56');ellipse(t,x-.5,y-.8,w*.94,w*.67,pick(r,['#a29671','#a6a88b','#c8bf93']));ellipse(t,x-.6,y-w*.54,w*.59,.65,'#ece1b4')}
  else for(let i=0;i<4;i++)ellipse(t,x+r()*6-3,y-w*.9,.8,w*1.7,pick(r,['#959d49','#526f43','#72843c']),r()-.5)
 }
}
function road(pts,w=20,paved=false,alpha=1){
 const r=random(Math.floor(3412+pts[0][0]+pts[0][1]));t.save();t.globalAlpha=alpha;
 t.lineJoin='round';t.lineCap='round';
 let line=[];
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[x,y]=pts[i],n=Math.ceil(Math.hypot(a-x,b-y)/8);
  for(let j=0;j<n;j++)line.push([a+(x-a)*j/n,b+(y-b)*j/n])
 }
 line.push(pts[pts.length-1]);
 const pale=paved?'#dcc6a1':'#e7c37d',dark=paved?'#998568':'#b89150';
 stroke(t,line,'#9c823629',w*1.61);stroke(t,line,'#c4a35f85',w*1.27);stroke(t,line,dark+'ab',w*1.07);stroke(t,line,pale,w);
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[x,y]=line[i],ang=Math.atan2(y-b,x-a);
  t.save();t.translate(x,y);t.rotate(ang);
  for(let j=0;j<9;j++){
   let xx=r()*10-5,yy=(r()-.5)*w*1.28;
   ellipse(t,xx,yy,r()*3+1,r()*1.8+.4,pick(r,[pale+'92',dark+'59','#f9d99895','#f7d69871']))
  }
  if(paved){
   stroke(t,[[0,-w/2],[0,w/2]],'#846e563f',.85);
   for(let j=1;j<3;j++){let l=w*(j/3-.5);stroke(t,[[-7,l],[0,l]],'#937f6259',1)}
  }t.restore()
 }t.restore()
}
function yard(x,y,w,h){
 const r=random(78444+Math.round(x));
 halo(t,x,y,w,h,'#d9ad68ef','#dfb65c00');
 for(let i=0;i<190;i++){
  let a=r()*TAU,l=Math.sqrt(r());
  ellipse(t,x+Math.cos(a)*l*w*.79,y+Math.sin(a)*l*h*.79,l<.78?r()*13+4:r()*6+.5,l<.8?r()*6+.5:r()*2+.5,pick(r,['#ba8b5059','#ecc27854','#e1b16b68','#ffe4a535','#c99a5467']))
 }
}
function bridge(y){
 let x=river(y),w=edge(y)+27;
 t.save();t.translate(x,y);t.rotate(-.06);
 t.fillStyle='#293e3873';t.fillRect(-w+4,-15,2*w,45);
 for(let i=-w;i<w;i+=7){t.fillStyle=(Math.floor(i)%2===0?'#c18c54':'#d8a665');t.fillRect(i,-18,6.7,36);t.fillStyle='#755436';t.fillRect(i,-18,.7,36)}
 for(let b of [-19,18]){
  stroke(t,[[-w,b-5],[w,b-5]],'#704427',5);stroke(t,[[-w,b-7],[w,b-7]],'#daa970',2);
  for(let j=0;j<=5;j++){let xx=(j/5*2-1)*w;t.fillStyle='#664125';t.fillRect(xx-2.5,b-12,5,15);ellipse(t,xx,b-12,3,2,'#e7b976')}
 }t.restore()
}

