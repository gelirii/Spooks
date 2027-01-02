/* Bramblewick • settlement simulation. All time is measured in game seconds. */
'use strict';
const names = ['Timber','Stone','Food'], goods=['wood','stone','food'];
const plan = (id,name,pic,after,cost,gain,people,effect,story,sites=[])=>({id,name,pic,after:after.split(' ').filter(Boolean),cost,gain,people,effect,story,sites});
const plans = [
 plan('lumber','Timber yard','lumber','',[10,0,0],[1.05,0,0],1,'A woodcutter gathers timber for you.','Will has an axe, a spare saw and, at last, somebody to talk to.',[[-182,-56,129]]),
 plan('pantry','Forager’s hut','pantry','lumber',[14,0,4],[0,0,.85],2,'Foragers bring in a steady supply of food.','Ada knows twelve kinds of mushroom. Eleven are going in the soup.',[[192,-51,113]]),
 plan('quarry','Stone quarry','quarry','lumber',[20,0,4],[0,1.2,0],3,'Stonecutters haul rock from the hillside.','Beneath the moss the masons found pale, fine-grained stone.',[[-340,29,139]]),
 plan('homes','First cottages','cottage','pantry',[27,4,16],[.6,0,.38],5,'Two families join the woodland camp.','Smoke curls from the chimneys. For the first time children are playing by the stream.',[[120,117,103],[-289,-114,107,1]]),
 plan('fields','Barley farm','farm','homes quarry',[38,26,26],[0,0,1.55],4,'Plant barley and put up a barn.','A scarecrow went up before the barn. The crows are very fond of him.',[[-345,-232,137]]),
 plan('bridge','River crossing','tower','homes quarry',[39,21,36],[.5,.45,0],3,'A bridge opens the far bank to settlers.','The first to cross was a goose. The second was the toll keeper.',[[564,88,93,0,'cottage'],[537,-51,92,1,'house']]),
 plan('market','Market square','market','homes quarry',[51,34,39],[.75,.5,.65],6,'Local traders bring in all three goods.','The stalls sell everything from hot pies to suspiciously small horses.',[[-87,115,99],[238,104,84,1]]),
 plan('forge','Blacksmith','forge','market',[60,51,51],[.3,1.55,0],3,'Better tools help the quarry produce more stone.','The smith’s first commission was a dozen picks. The second was a weathercock.',[[-191,185,118]]),
 plan('mill','Flour mill','mill','fields bridge',[74,47,65],[0,0,1.9],4,'Turn the barley harvest into fresh loaves.','The miller is paid in flour. The baker pays in buns.',[[531,-179,126]]),
 plan('inn','The Drowsy Drake','inn','market fields',[83,51,99],[1.25,.6,.55],7,'Travellers settle near the riverside inn.','A traveller swears she saw a green wing above the pines.',[[292,12,109,1],[-316,131,93,1,'house']]),
 plan('keep','Stone keep','keep','forge inn mill',[124,125,171],[1,1,1],8,'Raise the first tower above the village.','From the battlements you can see the glint of something gold in the hills.',[[0,-152,169]]),
 plan('knights','Knights’ hall','barracks','keep',[112,150,156],[.55,1.7,.6],6,'Recruit knights to patrol the roads.','Dame Nell has sworn to protect every soul in town, including the goose.',[[202,197,134,1]]),
 plan('bell','Bell tower','chapel','keep',[138,150,182],[1.5,.55,1.25],7,'Ring the bell to welcome new families.','On a clear day the bells carry all the way to the coast.',[[-464,-39,103],[-482,73,101,0,'cottage'],[-445,169,101,1,'house']]),
 plan('court','Castle ward','castle','knights bell',[170,184,194],[1.2,2,.8],12,'Enclose the keep with towers and a gate.','It took five knights and one well-placed carrot to get the goose out of the gatehouse.',[[0,-152,229]]),
 plan('roads','Borough lanes','house','court',[201,193,211],[2,1.5,2],24,'Lay a ring road lined with townhouses.','The town crier has asked for a shorter route. There are more doors than he bargained for.'),
 plan('nest','Dragon’s roost','nest','court',[184,205,198],[1,1.2,1.2],4,'Give a mysterious golden egg a home.','It was warm to the touch. Last night somebody heard it purr.',[[262,-184,113]]),
 plan('hatch','Hatch the dragon','whelp','nest',[174,160,276],[2,1,2.5],0,'Coax a friendly dragon out with warm bread.','Bramble sneezed, toasted six loaves, then fell asleep in the flour.'),
 plan('gardens','King’s gardens','farm','roads',[230,226,247],[1.5,1.5,3],12,'Plant kitchen gardens and orchards.','The gardeners have set aside a suspiciously large patch for dragon peppers.'),
 plan('walls','City walls','tower','roads knights',[290,315,316],[2,3,1.5],16,'Raise a curtain wall around the city.','The last stone is in place. There are two gates and one very large cat flap.'),
 plan('crown','Crown the king','palace','walls hatch gardens',[356,375,402],[3,3,3],30,'Raise the palace and crown a woodland king.','The king’s first decree protects the little shed where it all began. His second declares Friday a pie day.',[[0,-152,279]]),
 plan('fair','Summer fair','book','crown',[381,300,427],[0,0,0],0,'Hold a feast with fireworks and a new dragon.','An evening of dancing, blackberry pies and dragon races over the rooftops.')
];
const byId = Object.fromEntries(plans.map(p=>[p.id,p]));
const key='bramblewick.save.v1';
function fresh(){return {r:[0,0,0],done:[],chosen:'lumber',job:null,time:0,stamp:Date.now(),speed:1,auto:false,fx:false,fairs:0,first:0,quiet:false,extra:[],name:'Bramblewick'};}
let g=fresh(),bankOK=true,away=null;
function save(){
 g.stamp=Date.now();
 try{localStorage.setItem(key,JSON.stringify(g))}catch(e){bankOK=false}
}
function has(id){return g.done.includes(id)}
function available(p){return !has(p.id)&&p.after.every(has)}
function unlocked(){return plans.filter(available)}
function current(){return g.job?byId[g.job.id]:available(byId[g.chosen])?byId[g.chosen]:unlocked()[0]}
function stats(){
 let rate=[.45,.09,.13],pop=1;
 for(const d of g.done){let p=byId[d];pop+=p.people;for(let i=0;i<3;i++)rate[i]+=p.gain[i]}
 for(const d of g.extra){pop+=d.type==='cottage'?4:d.type==='house'?6:1}
 return {rate,pop}
}
function level(){
 return has('crown')?'Royal city':has('walls')?'Walled city':has('court')?'Castle town':has('keep')?'Market town':has('market')?'Village':has('homes')?'Hamlet':has('lumber')?'Woodland outpost':'Woodland camp'
}
function lack(p=current()){return p.cost.map((x,i)=>Math.max(0,x-Math.floor(g.r[i])))}
function missing(p=current()){return lack(p).some(Boolean)}
function needed(){
 let idx=0,deficit=lack(),rates=stats().rate;
 for(let i=1;i<3;i++) if(deficit[i]/rates[i]>deficit[idx]/rates[idx])idx=i;
 return idx
}
function canBuild(p){return available(p)&&!g.job&&!missing(p)}
function startBuild(p=current(),silent=false){
 if(!canBuild(p))return false;
 for(let i=0;i<3;i++)g.r[i]-=p.cost[i];
 g.chosen=p.id;
 let total=2+Math.min(4,.24*g.done.length);
 g.job={id:p.id,span:total,left:total};
 if(!silent)onBuild(p);
 return true
}
function finish(silent){
 const p=current();
 if(p.id==='fair')g.fairs++;
 else g.done.push(p.id);
 g.job=null;
 g.chosen=unlocked()[0].id;
 if(!silent)onFinish(p)
}
function advance(dt,silent=false){
 if(dt<=0)return;
 let rate=stats().rate;
 for(let n=0;dt>1e-7&&n<120;n++){
  const autobuild=g.auto&&!has('crown');
  if(!g.job&&autobuild&&canBuild(current()))startBuild(current(),silent);
  let step=g.job?Math.min(dt,g.job.left):dt;
  if(!g.job&&autobuild){
   const wait=Math.max(...current().cost.map((c,i)=>(c-g.r[i])/rate[i]));
   step=Math.min(dt,Math.max(.001,wait+.00001));
  }
  for(let i=0;i<3;i++)g.r[i]=Math.min(99999,g.r[i]+rate[i]*step);
  dt-=step;g.time+=step;
  if(g.job&&(g.job.left-=step)<=.00001){finish(silent);rate=stats().rate}
 }
}
function resume(seconds){
 const old=g.r.slice(),count=g.done.length;
 advance(Math.min(14400,seconds),true);
 if(seconds>40)away={gain:g.r.map((x,i)=>Math.max(0,Math.floor(x-old[i]))),built:g.done.length-count,seconds:Math.min(14400,seconds)};
}
function restore(){
 try{
 const j=JSON.parse(localStorage.getItem(key));
 if(j&&Array.isArray(j.done)&&j.done.every(k=>byId[k])&&byId[j.chosen]&&j.r.length===3){
   g=Object.assign(fresh(),j);resume((Date.now()-g.stamp)/1000)
 }
 }catch(e){bankOK=false}
}
function yieldFor(i){return 2+Math.floor(g.done.length*.37)+Math.floor(stats().rate[i]*.78)}
function getResource(i){
 let n=yieldFor(i);
 g.r[i]=Math.min(99999,g.r[i]+n);g.first|=1<<i;
 return n
}
function shorten(n){
 n=Math.floor(n);
 return n>=10000?(n/1000).toFixed(1)+'k':String(n)
}
function rateText(n){return (Math.round(n*100)/100).toString()}

