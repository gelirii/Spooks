'use strict';
let lastClock=0,lastUI=0,lastSave=0,hideAt=0,ready=false,ac=null,mode='',noticeUntil=0,oldPanel='',hold=null,holdTick=null,held=false,plots=[];
const icon=(pic,cls='')=>'<img class="'+cls+'" src="art/'+pic+'.webp" alt="">';
const popup=$('popup'),content=$('content');
function beep(type=0){
 if(!g.fx)return;
 try{
 ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 const dur=type===4?.34:.14,buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),d=buf.getChannelData(0);
 let z=0;for(let j=0;j<d.length;j++){
  let f=j/d.length;z=z*.68+(.5-Math.random())*.32;
  d[j]=(z*.46+Math.sin(j/ac.sampleRate*TAU*[165,535,255,104,760][type]*(1-.31*f))*.165)*Math.exp(-7*f)
 }
 let snd=ac.createBufferSource();snd.buffer=buf;snd.connect(ac.destination);snd.start()
 }catch(e){}
}
function announce(msg,sec=3){
 const n=$('notice');n.textContent=msg;n.classList.add('shown');noticeUntil=clock+sec
}
function costs(p,detail=false,all=false){
 return p.cost.map((v,i)=>{
  if(!v)return '';
  const short=g.r[i]<v;
  return '<span class="cost '+(short?'lacking':'')+'" title="'+names[i]+' · '+Math.floor(g.r[i])+' of '+v+'">'+icon(goods[i])+'<b>'+(all||detail&&short?Math.min(Math.floor(g.r[i]),v)+' / ':'')+v+'</b></span>'
 }).join('')
}
function supply(){
 $('supply').innerHTML=names.map((s,i)=>'<button class="stock" aria-label="Gather '+s+'" title="Gather '+s.toLowerCase()+'" id="s'+i+'">'+icon(goods[i])+'<span><strong id="r'+i+'">0</strong><small id="d'+i+'"></small></span></button>').join('');
 names.forEach((s,i)=>$('s'+i).onclick=()=>collect(i))
}
function refresh(force=false){
 let {pop,rate}=stats(),p=current(),job=!!g.job,short=missing(p),i=needed(),many=p.cost.filter(Boolean).length>1;
 const code=[p.id,job,short,i,...g.r.map(Math.floor),g.speed,g.fx,g.done.length,g.auto,g.fairs,g.extra.length].join('|');
 if(g.job)$('prog').style.transform='scaleX('+(1-g.job.left/g.job.span)+')';
 if(!force&&code===oldPanel)return;oldPanel=code;
 $('level').textContent=level();$('pop').textContent=pop;$('city').textContent=g.name;
 $('audio').querySelector('use').setAttribute('href','#music'+(g.fx?'On':'Off'));
 $('audio').setAttribute('aria-label','Turn sound effects '+(g.fx?'off':'on'));
 $('speedUp').querySelector('span').textContent=g.speed+'×';
 $('speedUp').setAttribute('aria-label','Game speed '+g.speed+' times. Change speed');
 for(let j=0;j<3;j++){
  $('r'+j).textContent=shorten(g.r[j]);$('d'+j).textContent='+'+rateText(rate[j])+'/s';
  $('s'+j).title=names[j]+' · '+Math.floor(g.r[j])+' in store · +'+rateText(rate[j])+' per game second. Tap to gather.';
 }
 let hint=$('hint');
 hint.hidden=g.done.length>0||g.first!==0||job||!short;
 $('project').textContent=p.name;
 $('overline').textContent=job?(p.id==='crown'?'Coronation':p.id==='fair'?'Feasting':p.id==='hatch'?'Hatching':'Building…'):g.auto&&!has('crown')?'Auto-build on':has('crown')?'Kingdom event':'Next project';
 $('thumb').src!=='art/'+p.pic+'.webp'&&$('thumb').getAttribute('src')!=='art/'+p.pic+'.webp'&&$('thumb').setAttribute('src','art/'+p.pic+'.webp');
 $('costs').classList.toggle('multi',many);
 $('costs').innerHTML=job?'<span class="aside">Work in progress</span>':costs(p,!many);
 let act=$('mainAction'),verb=job?'Helping':short?'Gather':p.id==='fair'?'Feast':p.id==='hatch'?'Hatch':p.id==='crown'?'Crown':'Build';
 if(job)verb='Help';
 act.classList.toggle('busy',job);
 $('verb').textContent=verb;
 act.setAttribute('aria-label',job?'Help finish '+p.name:short?'Gather '+names[i].toLowerCase()+' for '+p.name:verb+' '+p.name);
 let a=job?'hammer':short?goods[i]:p.id==='hatch'?'whelp':p.id==='crown'?'king':p.id==='fair'?'food':'hammer';
 if($('actionPic').getAttribute('src')!=='art/'+a+'.webp')$('actionPic').setAttribute('src','art/'+a+'.webp');
 if(!job)$('prog').style.transform='scaleX(0)';
}
function collect(i,x,y,node){
 if(!ready)return;
 const n=getResource(i);let b=$('s'+i);
 b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
 if(x==null){
  const q=specials[i],[sx,sy]=toScreen(q.x,q.y-q.h*.43);
  if(all.includes(q)&&sx>20&&sx<W-20&&sy>100&&sy<H-140){x=sx;y=sy;node=q}
  else{x=W*.5+Math.random()*60-30;y=H*.51}
 }
 if(node)node.tapped=clock;
 flyValue(i,n,x,y);dust(x,y,7,i);beep(i);refresh()
}
function action(){
 if(!ready)return;
 if(g.job){
  g.job.left=Math.max(0,g.job.left-.82);
  beep(3);if(g.job.left<=0)finish(false);
  refresh();return
 }
 if(missing())collect(needed());else startBuild()
}
function stopHold(){clearTimeout(hold);clearInterval(holdTick)}
function onBuild(p){
 stopHold();beep(3);renew(false);
 if(p.sites.length&&follow){
  let [sx,sy,w]=p.sites[0];let want=fit(),k=want.z;
  if((Math.abs(sx)+w*.55)*k>W*.46||Math.abs(sy-w*.7)*k>H*.36){
   aim.x=cap(sx*.45,-260,300);aim.y=sy*.38-34;aim.z=Math.min(k,W/(Math.abs(sx)*1.35+w*1.45))
  }
 }
 refresh(true);save()
}
function onFinish(p){
 const final=p.id==='crown',party=p.id==='fair';
 renew();
 if(final||party||p.id==='hatch'){festival=clock+(party?18:8);recentre()}
 let word=final?'Long live King Oswin!':party?'The summer fair is open!':p.id==='hatch'?'Bramble has hatched!':p.name+' complete';
 if(p.people&&!final)word+='  •  +'+p.people+(p.people===1?' villager':' villagers');
 announce(word,3.3);beep(4);
 const [x,y]=p.sites.length?toScreen(p.sites[0][0],p.sites[0][1]):[W/2,H*.42];
 dust(x,y,22,3);
 refresh(true);save();
 if(mode==='build'&&popup.open)showPlans();
 if(mode==='journal'&&popup.open)showJournal();
}
function open(title,html,section=''){
 mode=section;$('modalTitle').textContent=title;content.innerHTML=html;
 if(!popup.open)popup.showModal();content.scrollTop=0;
}
function closeModal(){if(popup.open)popup.close();mode=''}
const toggle=(key,title,desc,val)=>'<button class="line" data-option="'+key+'" role="switch" aria-checked="'+val+'"><span class="text"><b>'+title+'</b><span class="muted">'+desc+'</span></span><span class="switch '+(val?'on':'')+'">'+(val?'On':'Off')+'</span></button>';
function showPlans(){
 let set=unlocked();
 let html=has('crown')?'<p>Your city has its crown. Direct the next wave of settlers or hold a fair to welcome another dragon.</p>':toggle('auto','Auto-build','Start the selected project as soon as supplies arrive. Continue through to the coronation.',g.auto);
 if(!has('crown'))html+='<h2>'+(g.job?'Under construction':'Choose the next project')+'</h2>';
 if(g.job)html+='<div class="line">'+icon(current().pic)+'<div class="text"><b>'+current().name+'</b><span>'+current().effect+'</span></div></div><p class="muted">You can choose again as soon as the work is done.</p>';
 else for(let p of set){
  html+='<button class="line '+(p===current()?'selected':'')+'" data-select="'+p.id+'">'+icon(p.pic)+'<span class="text"><b>'+p.name+'</b><span>'+p.effect+'</span><span class="costrow">'+costs(p)+'</span></span><span class="switch '+(p===current()?'on':'')+'">'+(p===current()?'Next':'Pick')+'</span></button>'
 }
 if(has('crown'))html+='<h2>Add to the city</h2><p class="muted">Choose a building and tap a free plot. Every new building costs 90 timber, 75 stone and 60 food.</p>'+['cottage','house','market','chapel','inn','tower'].map((n,j)=>'<button class="line" data-place="'+n+'">'+icon(n)+'<span class="text"><b>'+['Cottage','Townhouse','Fruit stall','Chapel','Tavern','Watchtower'][j]+'</b></span><span class="switch">Place</span></button>').join('');
 else{
  let future=plans.filter(p=>!has(p.id)&&!available(p)&&p.id!=='fair');
  if(future.length)html+='<h2>Further ahead</h2>'+future.slice(0,5).map(p=>'<div class="line">'+icon(p.pic)+'<div class="text"><b>'+p.name+'</b><span class="muted">Needs '+p.after.filter(d=>!has(d)).map(d=>byId[d].name).join(' and ')+'</span></div></div>').join('')
 }
 open('Building plans',html,'build')
}
function showJournal(){
 const rows=g.done.slice().reverse().map(id=>byId[id]);
 let intro='<p>'+level()+' · '+stats().pop+' '+(stats().pop===1?'villager':'villagers')+' · '+g.done.length+' of 20 projects</p>';
 if(g.fairs)intro+='<p>Summer fairs held · '+g.fairs+'</p>';
 const items=rows.concat([{pic:'shed',name:'A shed in the woods',story:'Will arrived with an axe and an excellent plan. He would build a shed. That was the entire plan.'}]);
 open('Village journal',intro+items.map(p=>'<div class="line">'+icon(p.pic)+'<div class="text"><b>'+p.name+'</b><span>'+p.story+'</span></div></div>').join(''),'journal')
}
function howTo(){
 const {rate,pop}=stats();
 open(g.name,'<p>'+level()+' · '+pop+' '+(pop===1?'villager':'villagers')+'</p><p><b>Tap trees, rocks or berry bushes</b> to gather supplies. You can also tap the resource counters or hold Gather for whatever you need next.</p><p>Tap Build when the cost is covered. Help the crew to finish sooner or leave them to it. Open the hammer menu to pick the next project or switch on auto-build.</p><p>Drag the map to explore. Pinch or scroll to zoom. The centre button follows the growing town.</p><h2>Every game second</h2>'+names.map((n,i)=>'<div class="line"><b>'+n+'</b><strong>+'+rateText(rate[i])+'</strong></div>').join('')+'<p class="muted">Your villagers keep gathering for up to four hours while you’re away at normal speed.</p><button class="green" data-show="build">Building plans</button>')
}
function showSettings(){
 open('Settings',toggle('auto','Auto-build','Let the villagers build up to the palace on their own.',g.auto)+toggle('fx','Sound effects','Tools, gathering and building sounds.',g.fx)+toggle('quiet','Reduced motion','Skip camera easing and ambient movement.',g.quiet)+'<button class="line" data-show="speed"><b>Game speed</b><span class="switch">'+g.speed+'×</span></button><button class="line" data-show="watch"><b>Watch without controls</b><svg><use href="#eye"/></svg></button><button class="line" data-show="help"><b>How to play</b></button><h2>Saved game</h2><p class="muted">'+(bankOK?'Saved automatically in this browser on this device.':'Browser storage is blocked. This session cannot be saved.')+'</p><button class="plain" data-show="reset">Start a new village</button>','settings')
}
function setView(on){quiet=on;document.body.classList.toggle('hide',on);$('back').hidden=!on||!!placing}
function setSpeed(){
 g.speed=g.speed===1?2:g.speed===2?4:1;
 refresh(true);save();announce(g.speed+'× speed',1.3)
}
function handleOption(e){
 const btn=e.target.closest('button');if(!btn)return;
 const data=btn.dataset;
 if(data.option){
  let k=data.option;g[k]=!g[k];if(k==='fx')beep(3);
  if(mode==='settings')showSettings();else showPlans();
  refresh(true);save();return
 }
 if(data.select){
  if(g.job)return showPlans();
  g.chosen=data.select;let p=current();closeModal();refresh(true);announce(p.effect);save();return
 }
 if(data.place){closeModal();beginPlace(data.place);return}
 switch(data.show){
  case 'speed':setSpeed();showSettings();break;
  case 'build':showPlans();break;
  case 'help':howTo();break;
  case 'watch':closeModal();setView(true);break;
  case 'reset':open('Start again?','<p>This will erase the current village on this device and return Will to his shed.</p><button class="green" data-show="cancel">Keep my village</button><button class="plain" data-show="start">Erase and start again</button>');break;
  case 'start':closeModal();g=fresh();festival=0;anim=0;particles=[];fliers=[];noticeUntil=0;recentre(true);renew();refresh(true);save();break;
  case 'cancel':closeModal();break
 }
}
const extraCost=[90,75,60];
function beginPlace(type){
 if(extraCost.some((v,i)=>v>g.r[i])){announce('You’ll need 90 timber, 75 stone and 60 food.');return}
 plots=[];
 for(let y=-350;y<=305;y+=28)for(let x=-626;x<=630;x+=33){
  if(placeable(x,y)&&!plots.some(o=>dist(o.x,o.y,x,y)<110))plots.push({x,y})
 }
 if(!plots.length){announce('Every plot in the city is full.');return}
 placing=type;setView(true);recentre();$('placement').hidden=false;$('placeText').textContent='Tap a marked plot to build'
}
function stopPlace(){placing=null;setView(false);$('placement').hidden=true}
function drawPlots(){
 for(let pt of plots){
  let r=cap(16/cam.z,18,44);ellipse(c,pt.x,pt.y,r,r,'#315723');ellipse(c,pt.x,pt.y,r*.86,r*.86,'#e5c075');ellipse(c,pt.x,pt.y,r*.7,r*.7,'#466b28');
  for(let k=0;k<2;k++)stroke(c,[[pt.x-(k?0:r*.4),pt.y-(k?r*.4:0)],[pt.x+(k?0:r*.4),pt.y+(k?r*.4:0)]],'#fff8cf',r*.15)
 }
}
function addHome(x,y){
 const [wx,wy]=toWorld(x,y);let p=plots.find(pt=>Math.hypot(pt.x-wx,pt.y-wy)<Math.max(20,20/cam.z));
 if(!p)return;
 extraCost.forEach((v,i)=>g.r[i]-=v);g.extra.push({type:placing,...p});stopPlace();beep(4);renew();save();refresh(true);dust(x,y,18,3)
}
function tap(x,y){
 if(placing){addHome(x,y);return}
 if(quiet)return;
 let o=whatAt(x,y);
 if(!o){
  if(g.job)action();else collect(needed(),x,y);return
 }
 if(o.actor){
  if(o.hero)announce('Will the woodcutter  •  “Started with just the shed, I did.”');
  else if(o.role==='king')announce('King Oswin  •  “A round of pies for everyone!”');
  else if(o.role==='knight')announce('Dame Nell  •  “Keeping an eye on that goose.”');
  else announce(o.name+'  •  '+pick(Math.random,['“The berries are good this year.”','“I heard wings over the trees.”','“It’s a fine day for a walk.”','“Have you visited the shed?”']));
  return
 }
 if(o.kind>=0)return collect(o.kind,x,y,o);
 if(o.id==='gardens'){collect(2,x,y,o);return}
 if(o.id==='shed'){collect(0,x,y,o);return}
 if(o.id==='hatch'){dust(x,y,28,3);announce('Bramble would like another loaf.');return}
 if(byId[o.id]){
  const p=byId[o.id],i=p.gain.indexOf(Math.max(...p.gain));
  collect(i,x,y,o);announce(p.name+'  •  '+p.effect,2.5)
 }else collect(needed(),x,y,o)
}

function controls(){
 const fingers=new Map();
 let drag=null,spread=0,tapped=false;
 play.addEventListener('pointerdown',e=>{
  if(!ready)return;
  play.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===1){
   drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};tapped=true
  }else{
   let [a,b]=[...fingers.values()];spread=Math.hypot(a[0]-b[0],a[1]-b[1]);tapped=false;drag=null
  }
 });
 play.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId)){
   if(e.pointerType==='mouse')play.style.cursor=whatAt(e.clientX,e.clientY)?'pointer':'grab';
   return
  }
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size>=2){
   let [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(spread>2){zoomBy(d/spread,(a[0]+b[0])/2,(a[1]+b[1])/2);cam={...aim}}
   spread=d
  }else if(drag){
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>7||!tapped){
    tapped=false;follow=false;aim.x=drag.cx-dx/cam.z;aim.y=drag.cy-dy/cam.z;limitCam();cam.x=aim.x;cam.y=aim.y
   }
  }
 });
 function end(e){
  if(fingers.size===1&&tapped&&e.type==='pointerup')tap(e.clientX,e.clientY);
  tapped=false;fingers.delete(e.pointerId);drag=null
 }
 play.addEventListener('pointerup',end);play.addEventListener('pointercancel',end);
 play.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(cap(-e.deltaY*.002,-.3,.3)),e.clientX,e.clientY)},{passive:false});
 $('mainAction').onpointerdown=()=>{
  stopHold();held=false;
  if(!missing()||g.job)return;
  hold=setTimeout(()=>{
   held=true;holdTick=setInterval(()=>{if(g.job||!missing()){stopHold();return}collect(needed())},155)
  },350)
 };
 window.addEventListener('pointerup',stopHold);window.addEventListener('pointercancel',stopHold);
 $('mainAction').onclick=e=>{if(!held||e.detail===0)action();held=false};
 $('openPlan').onclick=$('details').onclick=$('blueprint').onclick=showPlans;
 $('journal').onclick=showJournal;$('settings').onclick=showSettings;$('village').onclick=howTo;
 $('audio').onclick=()=>{g.fx=!g.fx;beep();refresh(true);save();announce('Sound effects '+(g.fx?'on':'off'),1.5)};
 $('in').onclick=()=>zoomBy(1.37);$('out').onclick=()=>zoomBy(1/1.37);
 $('home').onclick=()=>recentre();$('speedUp').onclick=setSpeed;
 $('view').onclick=()=>setView(true);$('back').onclick=()=>setView(false);$('cancelPlace').onclick=stopPlace;
 $('close').onclick=closeModal;content.onclick=handleOption;
 popup.addEventListener('click',e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
 document.addEventListener('keydown',e=>{
  if(popup.open)return;
  if(e.key==='Escape'){stopPlace();return}
  if(e.code==='Space'&&e.target===document.body&&!quiet){e.preventDefault();action()}
  if(e.key==='='||e.key==='+')zoomBy(1.25);
  if(e.key==='-')zoomBy(.8);if(e.key==='0')recentre()
 });
 window.addEventListener('resize',resize);
 window.addEventListener('pagehide',()=>{if(ready){hideAt=Date.now();save()}});
 document.addEventListener('visibilitychange',()=>{
  if(!ready)return;
  if(document.hidden){hideAt=Date.now();stopHold();save()}
  else awaken()
 });
 window.addEventListener('pageshow',e=>{if(e.persisted&&ready)awaken()})
}
function awaken(){
 if(!hideAt)return;let delta=(Date.now()-hideAt)/1000;hideAt=0;
 resume(delta);renew();refresh(true);save();showAway();lastClock=performance.now()
}
function showAway(){
 if(away){
  let msg=away.built?'While you were away, the village finished '+away.built+' project'+(away.built===1?'':'s')+'.':'Welcome back! Your villagers gathered '+away.gain.map((n,i)=>n+' '+names[i].toLowerCase()).join(', ')+'.';
  announce(msg,5);away=null
 }
}
function frame(ts){
 requestAnimationFrame(frame);
 if(document.hidden||ts-lastClock<1000/30-1)return;
 let dt=lastClock?Math.min(5,(ts-lastClock)/1000):.02;lastClock=ts;
 clock+=dt;
 anim+=Math.min(.09,dt)*Math.sqrt(g.speed)*(g.quiet?.5:1);
 advance(dt*g.speed);
 if(clock-lastUI>.12){refresh();lastUI=clock}
 if(clock-lastSave>3){save();lastSave=clock}
 if(clock>noticeUntil)$('notice').classList.remove('shown');
 render(Math.min(dt,.12))
}
async function boot(){
 try{
  restore();supply();resize();await loadArt();makeForest();scatter();renew();controls();refresh(true);render(1);
  ready=true;$('loading').hidden=true;
  showAway();requestAnimationFrame(frame)
 }catch(e){
  console.error(e);$('loading').innerHTML='<span>Bramblewick</span><small>Couldn’t load the village.</small><button class="green" id="retry">Try again</button>';
  $('retry').onclick=()=>location.reload()
 }
}
boot()

