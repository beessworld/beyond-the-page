import {exhibits,routes,getStage,leg} from './content.js';

const q = selector => document.querySelector(selector);
const panel=q('#panel'), layout=q('#layout'), sheet=q('#sheet');
const initial={primary:'#da291c',accent:'#ffc72c',palette:'classic',seating:'mixed',signage:true,signStyle:'text',contrast:'high',packaging:'accent',kiosks:true,menus:true,status:true,brand:''};
const palettes={classic:['#da291c','#ffc72c'],garden:['#718b78','#fff3db'],coastal:['#343e68','#ffffff'],noir:['#252525','#ffc72c']};
const storage='beyond-the-page-design-v1';
let state={...initial};
try {
  const saved=JSON.parse(localStorage.getItem(storage));
  for(const [key,value] of Object.entries(initial)){
    if(typeof saved?.[key]===typeof value)state[key]=saved[key];
  }
} catch {}
let restaurant, mode='home', selected=0, customer='dine', step=0, elapsed=0, playing=false, congestion=false;
const pinOverlay=q('#pins');
const list=()=>routes[customer];
const save=()=>{
  try{localStorage.setItem(storage,JSON.stringify(state));}catch{}
  restaurant?.design(state,mode==='brand');
};

function openSheet(open){
  panel.hidden=!open;
  q('#sheet-toggle').textContent=open?'Collapse':'Expand';
  q('#sheet-toggle').setAttribute('aria-expanded',String(open));
}
function setMode(value){
  if(!['home','explore','journey','strategy','brand'].includes(value))value='home';
  mode=value;layout.dataset.mode=mode;
  sheet.hidden=mode==='home';openSheet(true);
  pinOverlay.hidden=mode!=='explore';
  document.querySelectorAll('nav button').forEach(button=>button.setAttribute('aria-current',String(button.dataset.mode===mode)));
  q('#sheet-label').textContent={explore:'EXPLORE THE RESTAURANT',journey:'FOLLOW THE CUSTOMER',strategy:'CHANGE THE STRATEGY',brand:'MAKE IT YOUR OWN'}[mode]||'';
  q('#view-name').textContent=mode==='brand'?'YOUR MINIATURE RESTAURANT':'THE MINIATURE RESTAURANT';
  playing=false;
  restaurant?.mode(mode);
  restaurant?.camera('reset');
  save();
  updateRoute();
  renderPanel();
}
function go(value){
  if(location.hash==='#'+value)setMode(value);
  else location.hash=value;
}
function choose(index,focus=true){
  selected=index;
  document.querySelectorAll('.pin').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
  openSheet(true);renderPanel();
  if(focus)restaurant?.focus(index);
}
function selectField(key,title,options){
  return '<label class="control">'+title+'<select data-setting="'+key+'">'+Object.entries(options).map(([id,label])=>'<option value="'+id+'"'+(state[key]===id?' selected':'')+'>'+label+'</option>').join('')+'</select></label>';
}
function checkbox(key,title){
  return '<label class="check"><input type="checkbox" data-setting="'+key+'" '+(state[key]?'checked':'')+'>'+title+'</label>';
}
function swatches(){
  return '<div class="swatches"><label class="control">Primary<input type="color" data-setting="primary"></label><label class="control">Accent<input type="color" data-setting="accent"></label></div>';
}
function renderPanel(){
  if(mode==='explore'){
    const [title,intro,why,takeaway]=exhibits[selected];
    panel.innerHTML='<div class="spot-list" aria-label="Exhibits">'+exhibits.map(([name],i)=>'<button data-spot="'+i+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(i===selected)+'">'+(i+1)+'</button>').join('')+'</div><h2>'+title+'</h2><p>'+intro+'</p><h3>Why it matters</h3><p>'+why+'</p><h3>Try it in your own brand</h3><p class="takeaway">'+takeaway+'</p>';
  }
  if(mode==='journey'){
    panel.innerHTML='<label class="control">Customer type<select id="customer"><option value="dine">Dine-in customer</option><option value="takeaway">Takeaway customer</option><option value="delivery">Delivery partner</option></select></label><div class="row" aria-label="Playback controls"><button data-play="play">Play</button><button data-play="pause">Pause</button><button data-play="restart">Restart</button><button data-play="next">Next step</button></div><section id="journey-stage" aria-live="polite"></section><label class="check"><input type="checkbox" id="congestion">Show possible pinch points</label><p class="muted">An illustrative walkthrough of possible visits. The highlighted areas show where routes may cross.</p>';
    q('#customer').value=customer;q('#congestion').checked=congestion;
    renderStage();
  }
  if(mode==='strategy'){
    panel.innerHTML='<h2>Test a design decision.</h2>'+selectField('palette','Colour palette',{classic:'Red & yellow',garden:'Green & cream',coastal:'Blue & white',noir:'Black & gold',custom:'Custom'})+swatches()+
      selectField('seating','Seating',{mixed:'Mixed seating',booths:'Booths',individual:'Individual tables',communal:'Communal tables',stools:'High stools'})+
      '<p class="muted">Compare who can sit together and how much space people have to move.</p><fieldset><legend>Wayfinding</legend>'+checkbox('signage','Physical directional signs')+selectField('signStyle','Sign language',{text:'Text-based',icon:'Icon-based'})+selectField('contrast','Sign contrast',{high:'High contrast',low:'Low contrast'})+'<p class="muted">Icons can speed recognition when they’re familiar. Check how easy each sign is to distinguish from its background.</p></fieldset>'+
      selectField('packaging','Packaging',{accent:'Accent colour with marks',primary:'Primary colour with marks',kraft:'Plain kraft'})+
      '<p class="muted">Compare how easily you recognise the carton, box and bag with different finishes.</p><fieldset><legend>Communication</legend>'+checkbox('kiosks','Self-service kiosks')+'<p class="muted">Kiosks support browsing and customisation. Some visitors still need staff help.</p>'+checkbox('menus','Digital menu boards')+'<p class="muted">Shared boards support scanning from a distance. Dense layouts can be hard to read.</p>'+checkbox('status','Order status displays')+'<p class="muted">Status boards can guide waiting customers. They depend on timely updates and a clear sightline.</p></fieldset><button data-reset>Reset restaurant</button>';
  }
  if(mode==='brand'){
    panel.innerHTML='<h2>Same space. Different strategy. Entirely your brand.</h2><p>The principles you’ve explored aren’t exclusive to McDonald’s. Use them to create meaningful experiences for your own brand.</p><label class="control">Brand name<input type="text" data-setting="brand" maxlength="34" placeholder="Your restaurant name" autocomplete="off"></label>'+swatches()+'<p class="muted">Your colours appear on the restaurant and its packaging. Rotate the model to compose your screenshot.</p><button class="primary" data-screenshot '+(restaurant?'':'disabled')+'>Save screenshot</button><a class="download" id="download" download="beyond-the-page-restaurant.png" hidden>Download PNG</a>';
    q('[data-setting=brand]').value=state.brand;
  }
  for(const key of ['primary','accent']){
    const input=q('[data-setting='+key+']');
    if(input)input.value=state[key];
  }
}
function renderStage(){
  const target=q('#journey-stage');
  if(!target)return;
  const [title,,,description]=getStage(list()[step]);
  target.innerHTML='<p class="eyebrow">STEP '+(step+1)+' / '+list().length+'</p><h2>'+title+'</h2><p>'+description+'</p>';
  q('[data-play=play]').disabled=playing;
  q('[data-play=pause]').disabled=!playing;
  q('[data-play=next]').disabled=step===list().length-1;
}
function updateRoute(){
  const points=list().flatMap((key,i)=>i?leg(list()[i-1],key).slice(1):[getStage(key).slice(1,3)]);
  restaurant?.route(points,mode==='journey');
  restaurant?.intersections(mode==='journey'&&congestion);
  drawWalk();
}
const journeyFocus={enter:[2.91,.02,4.47],menu:[.44,2.49,-4.75],order:[4.48,1.88,.69],pay:[4.76,1.44,.78],wait:[4.19,2.48,-4.77],pickup:[4.0,1.12,-2.14],exit:[3.02,.01,5.12],find:[3.67,1.85,-1.73],verify:[4.0,1.15,-2.14]};
function drawWalk(){
  const key=list()[step];
  const current=getStage(key).slice(1,3);
  const point=journeyFocus[key];
  if(step===0){restaurant?.walk(...current,Math.PI,current,0,point);return;}
  const points=leg(list()[step-1],list()[step]);
  const lengths=points.slice(1).map(([x,z],i)=>Math.hypot(x-points[i][0],z-points[i][1]));
  const total=lengths.reduce((sum,len)=>sum+len,0);
  const t=Math.min(1,elapsed/Math.max(.65,total/2.6));
  let distance=total*t;
  let segment=0;
  while(segment<lengths.length-1&&distance>lengths[segment])distance-=lengths[segment++];
  const [x,z]=points[segment],[nx,nz]=points[segment+1];
  const p=lengths[segment]?distance/lengths[segment]:1;
  restaurant?.walk(x+(nx-x)*p,z+(nz-z)*p,Math.atan2(nx-x,nz-z),current,t<1?Math.abs(Math.sin(elapsed*15))*.055:0,point);
}
function tick(dt){
  if(mode!=='journey'||(!playing&&elapsed===0))return;
  if(!playing)return;
  elapsed+=dt;
  drawWalk();
  const distance=step?leg(list()[step-1],list()[step]).slice(1).reduce((sum,[x,z],i)=>{const prev=leg(list()[step-1],list()[step])[i];return sum+Math.hypot(x-prev[0],z-prev[1]);},0):0;
  if(elapsed>Math.max(.65,distance/2.6)+1.5){
    if(step<list().length-1){step++;elapsed=0;}
    else playing=false;
    renderStage();
  }
}

document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {mode:next,camera,spot,play,reset,screenshot}=button.dataset;
  if(next)go(next);
  if(camera)restaurant?.camera(camera);
  if(spot!==undefined)choose(Number(spot));
  if(reset!==undefined){state={...initial};save();renderPanel();restaurant?.camera('reset');}
  if(screenshot!==undefined&&restaurant){
    const link=q('#download');
    link.href=restaurant.screenshot();
    link.hidden=false;
    link.click();
  }
  if(button.id==='sheet-toggle')openSheet(panel.hidden);
  if(play){
    if(play==='play'){
      if(step===list().length-1&&elapsed>0){step=0;elapsed=0;drawWalk();}
      playing=true;
    }
    if(play==='pause')playing=false;
    if(play==='restart'){step=0;elapsed=0;playing=false;drawWalk();}
    if(play==='next'&&step<list().length-1){step++;elapsed=100;playing=false;drawWalk();}
    renderStage();
  }
});
panel.addEventListener('input',event=>{
  const input=event.target;
  const key=input.dataset.setting;
  if(!key || !(key in initial))return;
  state[key]=input.type==='checkbox'?input.checked:input.value;
  if(key==='primary'||key==='accent'){
    state.palette='custom';
    const palette=q('[data-setting=palette]');
    if(palette)palette.value='custom';
    if(mode==='brand')state.packaging='accent';
  }
  if(key==='palette'&&palettes[state.palette]){
    [state.primary,state.accent]=palettes[state.palette];
    q('[data-setting=primary]').value=state.primary;
    q('[data-setting=accent]').value=state.accent;
  }
  save();
});
panel.addEventListener('change',event=>{
  if(event.target.id==='customer'){customer=event.target.value;step=0;elapsed=0;playing=false;updateRoute();renderStage();}
  if(event.target.id==='congestion'){congestion=event.target.checked;updateRoute();}
});
window.addEventListener('hashchange',()=>setMode(location.hash.slice(1)));
setMode(location.hash.slice(1));

try{
  const {createRestaurant}=await import('./restaurant.js');
  restaurant=createRestaurant(q('#stage'));
  exhibits.forEach(([title],index)=>{
    const button=document.createElement('button');
    button.className='pin';
    button.dataset.spot=index;button.textContent=index+1;button.title=title;
    button.setAttribute('aria-label',title);
    button.setAttribute('aria-pressed',String(index===selected));
    pinOverlay.append(button);restaurant.addPin(button);
  });
  restaurant.onSelect(choose);
  restaurant.tick(tick);
  setMode(mode);
}catch(error){
  console.warn('Unable to start the miniature',error);
  q('#fallback').hidden=false;
  q('#camera').hidden=true;
  let prev=performance.now();
  function tickFallback(now){tick(Math.min(.1,(now-prev)/1000));prev=now;requestAnimationFrame(tickFallback);}
  requestAnimationFrame(tickFallback);
}finally{
  q('#loading').hidden=true;
}


