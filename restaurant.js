import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createRestaurant(host) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(37, 1, .1, 120);
  const renderer = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.46;
  host.append(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 7;
  controls.maxDistance = 52;
  controls.maxPolarAngle = Math.PI * .499;
  controls.autoRotateSpeed = .65;
  scene.add(new T.HemisphereLight(0xfff7e4, 0x8d7260, 2.15));
  const sun = new T.DirectionalLight(0xffe6c0, 3);
  sun.position.set(3, 12, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-10,right:10,top:10,bottom:-10,near:1,far:34});
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias = .035;
  scene.add(sun);
  const mat = (color, options={}) => new T.MeshStandardMaterial({color, roughness:.77, ...options});
  const a = mat('#da291c'), b = mat('#ffc72c'), pack = mat('#ffc72c');
  const cream = mat('#fff0d4'), charcoal = mat('#303037'), oak = mat('#ad7450');
  const metal = mat('#9a9c9d',{metalness:.35}), sole = mat('#44424a');
  const glass = mat('#aadbd8',{opacity:.25,transparent:true,depthWrite:false,roughness:.24});
  const leaf = mat('#567c5e'), white = mat('#fffdfa'), steel = mat('#565d64');
  const bun = mat('#dc934e'), green = mat('#73a83d'), kraft = mat('#ba8955'), coffee = mat('#6a3b2e');
  const tile = ['#dfb992','#ebc8a2','#e4c09a','#e8c5a1'].map(color=>new T.Color(color));
  const building = new T.Group();
  scene.add(building);
  const cube = new T.BoxGeometry(1,1,1);
  const tube = new T.CylinderGeometry(1,1,1,20);
  const globe = new T.SphereGeometry(1,16,12);
  const roundCache = new Map();
  function group(parent,x=0,y=0,z=0) {
    const object = new T.Group();
    object.position.set(x,y,z);
    parent.add(object);
    return object;
  }
  function mesh(geometry, material, parent, x,y,z, sx=1,sy=1,sz=1) {
    const object = new T.Mesh(geometry,material);
    object.position.set(x,y,z);
    object.scale.set(sx,sy,sz);
    object.castShadow = !material.transparent;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  const box = (p,m,x,y,z,w,h,d) => mesh(cube,m,p,x,y,z,w,h,d);
  const cyl = (p,m,x,y,z,r,h) => mesh(tube,m,p,x,y,z,r,h,r);
  const ball = (p,m,x,y,z,w,h,d) => mesh(globe,m,p,x,y,z,w,h,d);
  function rounded(p,m,x,y,z,w,h,d,r=.08) {
    const key = [w,h,d,r].join(',');
    if (!roundCache.has(key)) {
      const s = new T.Shape();
      const u=w/2-r,v=d/2-r;
      s.moveTo(-u,-v); s.lineTo(u,-v); s.lineTo(u,v); s.lineTo(-u,v); s.closePath();
      const g = new T.ExtrudeGeometry(s,{depth:Math.max(.014,h-2*r),bevelThickness:r,bevelSize:r,bevelSegments:3,steps:1});
      g.rotateX(-Math.PI/2);
      g.translate(0,-Math.max(.014,h-2*r)/2,0);
      roundCache.set(key,g);
    }
    return mesh(roundCache.get(key),m,p,x,y,z);
  }
  function cord(p,m,points,r=.035) {
    const curve = new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point)));
    return mesh(new T.TubeGeometry(curve,24,r,8,false),m,p,0,0,0);
  }
  function arch(p,m,x,y,z,scale=1) {
    const logo = group(p,x,y,z);
    logo.scale.setScalar(scale);
    for (const offset of [-.23,.23]) {
      cord(logo,m,[[-.23+offset,0,0],[-.13+offset,.47,0],[offset,.60,0],[.13+offset,.47,0],[.23+offset,0,0]],.045);
    }
    return logo;
  }
  function print(plane, painter) {
    const canvas = document.createElement('canvas');
    canvas.width=1024; canvas.height=256;
    painter(canvas.getContext('2d'),canvas.width,canvas.height);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    if (plane.material.map) plane.material.map.dispose();
    plane.material.map = texture;
    plane.material.needsUpdate = true;
  }
  function label(p,x,y,z,w,h,value,fg='#fff3db',bg='#252525') {
    const plane = mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide}),p,x,y,z);
    plane.castShadow=false;
    plane.receiveShadow=false;
    write(plane,value,fg,bg);
    return plane;
  }
  function write(plane,value,fg,bg) {
    const signature=JSON.stringify([value,fg,bg]);
    if(plane.userData.signature===signature)return;
    plane.userData.signature=signature;
    print(plane,(ctx,w,h)=>{
      if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);}
      ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.textAlign='center';
      ctx.font='900 122px Arial';
      ctx.fillText(value,w/2,h/2+3,w*.89);
    });
  }

  rounded(building,charcoal,0,-.34,.22,15.15,.46,11.05,.16);
  rounded(building,a,0,-.11,.22,14.96,.17,10.88,.07);
  box(building,cream,0,-.02,.14,14.65,.14,10.51);
  const tiles=new T.InstancedMesh(cube,mat('#fffdfa'),19*13);
  const tileTransform=new T.Object3D();
  tileTransform.scale.set(.765,.025,.753);
  let tileIndex=0;
  for(let x=0;x<19;x++) for(let z=0;z<13;z++) {
    tileTransform.position.set(-7.02+x*.78,.061,-4.69+z*.77);
    tileTransform.updateMatrix();
    tiles.setMatrixAt(tileIndex,tileTransform.matrix);
    tiles.setColorAt(tileIndex++,tile[(x*11+z*7+x*z)%4]);
  }
  tiles.receiveShadow=true;
  building.add(tiles);
  const shadow = new T.ShadowMaterial({opacity:.20});
  const floor = mesh(new T.PlaneGeometry(48,48),shadow,scene,0,-.59,0);
  floor.rotation.x=-Math.PI/2;
  box(building,cream,0,1.17,-5.05,14.7,2.35,.20);
  box(building,a,0,2.45,-5.03,14.8,.25,.28);
  box(building,b,0,2.27,-4.91,14.75,.08,.06);
  box(building,a,-7.25,.30,-.15,.2,.56,9.65);
  box(building,a,7.25,.25,-2.22,.2,.44,5.55);
  for (const z of [-4.9,-3.1,-1.3,.5,2.3,4.8]) box(building,charcoal,-7.24,1.32,z,.13,2.5,.11);
  box(building,glass,-7.24,1.43,-.05,.07,1.73,9.74);
  box(building,charcoal,-7.23,2.32,-.05,.12,.12,9.82);
  for (const [x,w] of [[-4.7,4.9],[5.65,3.15]]) {
    box(building,a,x,.24,4.92,w,.38,.16);
    box(building,glass,x,1.22,4.92,w,1.67,.08);
    box(building,charcoal,x,2.08,4.92,w,.11,.15);
    for (const px of [x-w/2,x,x+w/2]) box(building,charcoal,px,1.22,4.92,.09,1.73,.14);
  }
  const entrance = group(building,2.90,0,4.92);
  for (const x of [-.91,0,.91]) box(entrance,charcoal,x,1.07,0,.072,2.06,.16);
  box(entrance,glass,0,1.06,0,1.78,1.96,.065);
  box(entrance,charcoal,0,2.12,0,1.95,.11,.19);
  for(const x of [-.12,.12]) box(entrance,metal,x,1.04,.09,.044,.28,.045);
  rounded(building,charcoal,2.91,.097,4.37,1.62,.034,.69,.018);
  const facade = group(building,2.91,2.58,4.92);
  rounded(facade,a,0,0,0,3.1,.72,.31,.09);
  const logo = arch(facade,b,-1.12,-.19,.18,.65);
  const branding = label(facade,.32,0,.169,2.12,.51,'McDonald’s','#fff3db','#da291c');
  const wallLogo=arch(building,b,-5.1,1.47,-4.90,1.55);
  const wallName=label(building,-5.1,1.21,-4.932,2.86,.33,'McDonald’s','#fff3db','#da291c');

  const signs = [];
  function sign(x,y,z,w,h,words,icons) {
    const p = label(building,x,y,z,w,h,words);
    signs.push({p,words,icons});
    return p;
  }
  sign(2.9,2.16,5.035,1.63,.25,'ENTRANCE','➜');
  sign(5.36,1.37,5,1.27,.28,'EXIT','➜');
  sign(-5.9,2.12,-4.91,1.73,.28,'WASHROOM','WC');
  sign(.20,1.63,-1.73,2.14,.29,'ORDER HERE','▤');
  sign(3.67,1.63,-1.73,2.15,.29,'PICK UP HERE','▣');
  box(building,oak,-6,1.03,-4.89,1.1,1.9,.10);
  cyl(building,metal,-5.65,1,-4.79,.057,.04).rotation.x=Math.PI/2;

  function counter(x,w) {
    rounded(building,a,x,.51,-2.27,w,.86,.84,.09);
    for(let px=x-w/2+.12;px<x+w/2-.06;px+=.18) box(building,a,px,.51,-1.81,.075,.72,.05);
    rounded(building,cream,x,1.03,-2.25,w+.13,.14,.99,.065);
  }
  counter(-.23,3.05);counter(3.18,3.42);
  box(building,charcoal,-.34,1.12,-2.17,.31,.13,.25);
  const register=box(building,steel,-.34,1.31,-2.2,.47,.30,.09);
  register.rotation.x=-.22;
  label(building,-.34,1.32,-2.146,.38,.19,'PAY','#fff3db','#343e68');
  const menus = group(building);
  for (const [i,word] of ['BURGERS','MEALS','SIDES'].entries()) {
    const x=-.95+i*1.39;
    rounded(menus,charcoal,x,2.10,-4.77,1.31,.66,.11,.045);
    const screen=label(menus,x,2.1,-4.69,1.20,.55,word);
    print(screen,(ctx,w,h)=>{
      ctx.fillStyle=['#da291c','#ffc72c','#343e68'][i];ctx.fillRect(0,0,w,h);
      ctx.fillStyle=i===1?'#252525':'#fff3db';ctx.font='900 125px Arial';ctx.textBaseline='middle';ctx.fillText(word,35,128,660);
      for (const [j,c] of ['#e5a653','#6d983f','#733b2a','#df8b44'].entries()){
        ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(830,79+j*28,115,31,0,0,Math.PI*2);ctx.fill();
      }
    });
  }
  const status = group(building,4.19,2.08,-4.77);
  rounded(status,charcoal,0,0,0,2.12,.59,.14,.06);
  label(status,0,.105,.087,1.98,.22,'PREPARING  124','#fff3db','#343e68');
  label(status,0,-.121,.087,1.98,.22,'READY  123','#252525','#ffc72c');

  for(const [x,w] of [[-1.81,1.25],[-.33,1.48],[1.26,1.63],[3.33,1.68],[5.44,1.56]]) {
    rounded(building,steel,x,.51,-4.28,w,.83,.76,.05);
    rounded(building,metal,x,.98,-4.24,w+.07,.11,.86,.045);
  }
  for(const x of [.85,1.54]){
    box(building,charcoal,x,1.065,-4.23,.5,.09,.57);
    for(let j=0;j<6;j++) box(building,metal,x,1.12,-4.47+j*.09,.47,.025,.02);
  }
  rounded(building,steel,1.23,1.65,-4.51,2.04,.28,.7,.09);
  for(const z of [-4.45,-3.95,-3.45]) {
    rounded(building,charcoal,5.58,1.09,z,.58,.2,.37,.05);
    box(building,metal,5.58,1.11,z+.05,.40,.11,.29);
  }

  const kiosks = group(building);
  for(const x of [4.48,5.63]) {
    const kiosk=group(kiosks,x,0,.69);
    kiosk.rotation.y=-.32;
    rounded(kiosk,charcoal,0,.13,0,.72,.11,.61,.05);
    rounded(kiosk,a,0,.65,0,.34,1.04,.28,.075);
    rounded(kiosk,charcoal,0,1.42,0,.63,.75,.20,.08);
    const screen=label(kiosk,0,1.47,.116,.51,.56,'');
    print(screen,(ctx,w,h)=>{
      ctx.fillStyle='#fff3db';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#da291c';ctx.fillRect(0,0,w,55);
      ctx.fillStyle='white';ctx.font='bold 39px Arial';ctx.fillText('START ORDER',70,43);
      for(let i=0;i<6;i++){
        ctx.fillStyle=i%2?'#ffc72c':'#ead4a8';ctx.fillRect(69+(i%3)*312,67+Math.floor(i/3)*83,260,70);
      }
    });
    box(kiosk,metal,.27,1.13,.158,.135,.21,.13);
  }
  function person(p,x,z,shirt,skin,cap=false) {
    const human=group(p,x,0,z);
    for(const dx of [-.105,.105]){
      ball(human,sole,dx,.17,.06,.092,.075,.13);
      cyl(human,steel,dx,.29,0,.071,.28);
    }
    ball(human,shirt,0,.59,0,.23,.26,.145);
    for(const dx of [-.226,.226]){
      const arm=ball(human,shirt,dx,.56,.017,.067,.166,.072);
      arm.rotation.z=-dx*1.5;
      ball(human,skin,dx*1.12,.423,.04,.062,.074,.06);
    }
    ball(human,skin,0,.944,0,.145,.164,.135);
    ball(human,cap?a:coffee,0,1.02,-.029,.152,.105,.136);
    if(cap) ball(human,a,0,1.033,.079,.134,.024,.13);
    for(const dx of [-.047,.047]) ball(human,charcoal,dx,.965,.123,.012,.014,.013);
    return human;
  }
  const skin1=mat('#b9815d'),skin2=mat('#e7b591'),skin3=mat('#88543c'),blue=mat('#446789');
  person(building,-.52,-3.18,charcoal,skin1,true);
  const staff=person(building,2.81,-3.3,charcoal,skin3,true);staff.rotation.y=.44;
  person(building,6.12,-1.07,leaf,skin2).rotation.y=-1.9;
  person(building,1.99,.14,blue,skin1).rotation.y=2.7;
  const customer=person(scene,0,0,blue,skin3);
  customer.visible=false;

  function plant(x,z) {
    const p=group(building,x,.075,z);
    const pot = new T.CylinderGeometry(.25,.17,.35,18);
    mesh(pot,cream,p,0,.18,0);
    cyl(p,coffee,0,.356,0,.22,.024);
    for(let i=0;i<7;i++){
      const angle=i*2.399;
      const l=ball(p,leaf,Math.cos(angle)*.18,.58+(i%3)*.09,Math.sin(angle)*.18,.094,.25,.10);
      l.rotation.set(Math.sin(angle)*.61,angle,-Math.cos(angle)*.65);
    }
  }
  plant(-6.69,4.19);plant(-6.65,-3.59);plant(6.66,3.88);
  const bin=group(building,.89,0,4.24);
  rounded(bin,charcoal,0,.54,0,.68,.92,.55,.075);
  rounded(bin,cream,0,1.03,0,.72,.11,.59,.045);
  label(bin,0,.77,.283,.59,.23,'WASTE','#fff3db','#252525');

  const furniture=group(building);
  const packaging=[];
  const cartonGeometry=new T.CylinderGeometry(.13,.10,.22,5);
  function food(p,x,y,z,type) {
    const g=group(p,x,y,z);
    packaging.push(g);
    if(type==='fries'){
      mesh(cartonGeometry,pack,g,0,.11,0,1,1,.66);
      for(let i=0;i<7;i++){
        const fry=box(g,bun,-.088+i*.029,.226+(i%3)*.027,((i%2)-.5)*.07,.018,.14,.023);
        fry.rotation.z=(i-3)*-.075;
      }
      arch(g,cream,0,.071,.085,.106);
    } else if(type==='box'){
      rounded(g,pack,0,.054,0,.30,.093,.27,.036);
      rounded(g,cream,0,.106,0,.29,.038,.25,.017);
      const badge=arch(g,pack,0,.135,.061,.15);
      badge.rotation.x=-Math.PI/2;
    } else {
      rounded(g,pack,0,.19,0,.30,.36,.18,.038);
      cord(g,kraft,[[-.09,.345,0],[-.072,.455,0],[.058,.455,0],[.09,.345,0]],.016);
      arch(g,cream,0,.12,.096,.17);
    }
    return g;
  }
  food(building,3.36,1.1,-2.18,'bag');
  food(building,3.86,1.1,-2.22,'box'); food(building,4.21,1.1,-2.19,'fries');
  function table(x,z,type,withFood) {
    const g=group(furniture,x,.08,z);
    const high=type==='stools', booth=type==='booths', communal=type==='communal';
    const w=communal?2.62:booth?1.63:high?2.5:1.06;
    const d=high?.65:communal?1.06:.87;
    const h=high?1.13:.82;
    rounded(g,oak,0,h,0,w,.115,d,.054);
    for(const px of (w>1.4?[-w*.28,w*.28]:[0])){
      cyl(g,charcoal,px,h/2,0,.068,h);
      cyl(g,steel,px,.038,0,.23,.063);
    }
    if(withFood){
      rounded(g,charcoal,-.18,h+.076,0,.68,.031,.45,.014);
      food(g,-.33,h+.09,0,'fries');food(g,-.06,h+.09,.016,'box');
    }
    if(booth){
      for(const side of [-1,1]){
        const seat=group(g,0,0,side*.70);
        rounded(seat,oak,0,.19,0,w+.14,.34,.39,.053);
        rounded(seat,a,0,.43,0,w+.16,.21,.52,.095);
        rounded(seat,a,0,.70,side*.21,w+.17,.57,.22,.094);
        for(const px of [-.55,0,.55]) box(seat,b,px,.73,side*.093,.015,.32,.015);
      }
      return;
    }
    const sides=high?[1]:[-1,1];
    const offsets=high||communal?[-.79,0,.79]:[0];
    for(const side of sides) for(const px of offsets){
      const chair=group(g,px,0,side*(d/2+.33));
      const seat=high?.77:.41;
      if(high){
        cyl(chair,charcoal,0,seat/2,0,.054,seat);
        cyl(chair,steel,0,.04,0,.19,.06);
        cyl(chair,steel,0,.30,0,.15,.026);
        cyl(chair,b,0,seat,0,.21,.10);
      } else {
        for(const dx of [-.15,.15]) for(const dz of [-.15,.15]) cyl(chair,steel,dx,seat/2,dz,.027,seat);
        rounded(chair,b,0,seat,0,.44,.105,.43,.05);
        for(const dx of [-.13,.13]) cyl(chair,steel,dx,.58,side*.164,.023,.34);
        rounded(chair,a,0,.72,side*.161,.42,.20,.085,.04);
      }
    }
    if(high) g.rotation.y=Math.PI/2;
  }
  let seating;
  function setSeating(value){
    if(seating===value)return;
    seating=value;
    for(let i=packaging.length-1;i>=0;i--) if(packaging[i].parent?.parent===furniture) packaging.splice(i,1);
    furniture.traverse(object=>{
      if(object.isMesh && object.geometry.type==='TubeGeometry')object.geometry.dispose();
    });
    furniture.clear();
    const spots=[[-5.54,-1.62,'booths'],[-5.54,.76,'booths'],[-5.67,3.28,'stools'],[-2.88,2.95,'communal'],[-2.48,.30,'individual'],[-.73,2.05,'individual']];
    for(const [i,[x,z,type]] of spots.entries()){
      if(value==='stools' && i>3)continue;
      table(value==='communal' && (i===4||i===5)?x+.38:x,z,value==='mixed'?type:value,i%2===0);
    }
  }

  const path=group(scene), overlaps=group(scene), touch=group(scene);
  const routeMat=mat('#343e68'), overlapMat=new T.MeshBasicMaterial({color:'#da291c',transparent:true,opacity:.38,depthWrite:false});
  const ring=mesh(new T.TorusGeometry(.53,.039,8,36),new T.MeshBasicMaterial({color:'#ffc72c'}),touch,0,.11,0);
  ring.rotation.x=-Math.PI/2;
  touch.visible=false;
  for(const [x,z] of [[2.9,3.32],[3.02,-.78],[4.18,-1.05]]){
    const disc=cyl(overlaps,overlapMat,x,.095,z,.68,.02);disc.castShadow=false;
  }
  overlaps.visible=false;

  const pinPoints=[
    [2.7,3.08,4.97],[-5.4,1.24,.65],[.19,1.92,-1.73],[5.07,2.04,.67],
    [3.71,1.81,-2.12],[4.43,2.44,-4.71],[.91,2.77,-4.3],[1.9,.24,1.48]
  ];
  const pinButtons=[];
  const projected=new T.Vector3();
  const targets=pinPoints.map(([x,y,z],i)=>new T.Sphere(new T.Vector3(x,y-[.40,.52,.29,.60,.62,.34,.93,.18][i],z),i===1?1.0:.66));
  const raycaster=new T.Raycaster();
  const hit=new T.Vector3();
  let down;
  let selectObject=()=>{};
  renderer.domElement.addEventListener('pointerdown',event=>{
    down=event.isPrimary && event.button===0?[event.clientX,event.clientY]:null;
  });
  renderer.domElement.addEventListener('pointerup',event=>{
    if(activeMode!=='explore'||!down||Math.hypot(event.clientX-down[0],event.clientY-down[1])>7)return;
    const rect=renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera({x:2*(event.clientX-rect.left)/rect.width-1,y:1-2*(event.clientY-rect.top)/rect.height},camera);
    let closest=Infinity,index=-1;
    for(const [i,target] of targets.entries()){
      if(!raycaster.ray.intersectSphere(target,hit))continue;
      const dist=hit.distanceToSquared(camera.position);
      if(dist<closest){closest=dist;index=i;}
    }
    if(index>=0)selectObject(index);
  });
  let activeMode='home', flight=null, top=false, interacting=false, topPadding=1;
  const homeTarget=new T.Vector3(0,.42,0);
  const homeOffset=new T.Vector3(14,12.4,19);
  const focusTarget=new T.Vector3();
  const clock=new T.Clock();
  let onTick=()=>{};
  function frameTarget(){
    return homeOffset.clone().multiplyScalar(topPadding).add(homeTarget);
  }
  function move(position,target){
    flight={from:camera.position.clone(), aim:controls.target.clone(),position,target,ms:performance.now()};
  }
  controls.addEventListener('start',()=>{flight=null;interacting=true;});
  controls.addEventListener('end',()=>{interacting=false;});
  function resize(){
    const {clientWidth:w,clientHeight:h}=host;
    if(!w||!h)return;
    const previous=topPadding;
    camera.aspect=w/h;
    topPadding=Math.max(1,1.25/camera.aspect);
    if(activeMode==='home' || Math.abs(previous-topPadding)>.2){
      if(top) camera.position.set(0,23*topPadding,.015);
      else camera.position.copy(frameTarget());
      controls.target.copy(homeTarget);
      flight=null;
    }
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  }
  const observer=new ResizeObserver(resize);observer.observe(host);
  camera.position.copy(frameTarget());controls.target.copy(homeTarget);resize();
  function render(){
    const dt=Math.min(clock.getDelta(),.05);
    onTick(dt);
    controls.autoRotate=activeMode==='home' && !flight && !interacting && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(flight){
      const p=Math.min(1,(performance.now()-flight.ms)/650);
      const t=p*p*(3-2*p);
      camera.position.lerpVectors(flight.from,flight.position,t);
      controls.target.lerpVectors(flight.aim,flight.target,t);
      if(p===1)flight=null;
    }
    controls.update(dt);
    renderer.render(scene,camera);
    pinButtons.forEach((button,i)=>{
      const p=projected.set(...pinPoints[i]).project(camera);
      const visible=p.z<1&&Math.abs(p.x)<.955&&Math.abs(p.y)<.90;
      button.hidden=!visible;
      button.style.left=(50+p.x*50)+'%';button.style.top=(50-p.y*50)+'%';
    });
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
  return {
    canvas:renderer.domElement,
    addPin(button){pinButtons.push(button);},
    onSelect(fn){selectObject=fn;},
    tick(fn){onTick=fn;},
    mode(value){activeMode=value;},
    camera(action){
      const offset=camera.position.clone().sub(controls.target);
      if(action==='reset'){top=false;move(frameTarget(),homeTarget.clone());}
      if(action==='top'){
        if(top){top=false;move(frameTarget(),homeTarget.clone());}
        else {top=true;move(new T.Vector3(0,24*topPadding,.025),homeTarget.clone());}
      }
      if(action==='in'||action==='out')move(controls.target.clone().add(offset.setLength(T.MathUtils.clamp(offset.length()*(action==='in'?.8:1.24),7,52))),controls.target.clone());
      if(action==='left'||action==='right')move(controls.target.clone().add(offset.applyAxisAngle(new T.Vector3(0,1,0),action==='left'?.47:-.47)),controls.target.clone());
      document.querySelector('[data-camera=top]').textContent=top?'Isometric view':'Floor plan';
    },
    focus(index){
      top=false;
      document.querySelector('[data-camera=top]').textContent='Floor plan';
      focusTarget.set(...pinPoints[index]);
      focusTarget.y=Math.max(.65,focusTarget.y-.5);
      const angle=index===1?new T.Vector3(4,5,7):new T.Vector3(7,6.5,8.3);
      move(focusTarget.clone().addScaledVector(angle,Math.max(1,topPadding*.8)),focusTarget.clone());
    },
    design(s,brandMode){
      const name=brandMode?s.brand.trim():'';
      a.color.set(s.primary);b.color.set(s.accent);
      pack.color.set(s.packaging==='kraft'?'#ba8955':s.packaging==='accent'?s.accent:s.primary);
      setSeating(s.seating);
      for(const item of packaging){
        for(const child of item.children) if(child.isGroup) child.visible=s.packaging!=='kraft'&&!name;
      }
      kiosks.visible=s.kiosks;menus.visible=s.menus;status.visible=s.status;
      for(const {p,words,icons} of signs){
        p.visible=s.signage;
        write(p,s.signStyle==='text'?words:icons,s.contrast==='high'?'#fff3db':'#a9856a',s.contrast==='high'?'#252525':'#b8997e');
      }
      const brandInk=a.color.r*.2126+a.color.g*.7152+a.color.b*.0722>.30?'#252525':'#fff3db';
      write(branding,name||'McDonald’s',brandInk,s.primary);
      write(wallName,name||'McDonald’s',brandInk,s.primary);
      logo.visible=wallLogo.visible=!name;
    },
    route(points,visible){
      path.clear();path.visible=customer.visible=touch.visible=visible;
      if(!visible)return;
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1], [nx,nz]=points[i];
        const n=Math.ceil(Math.hypot(nx-x,nz-z)/.30);
        for(let j=0;j<n;j++){
          const dot=cyl(path,routeMat,x+(nx-x)*j/n,.091,z+(nz-z)*j/n,.060,.017);
          dot.castShadow=false;
        }
      }
    },
    intersections(value){overlaps.visible=value;},
    walk(x,z,angle,highlight,bob,point){
      customer.position.set(x,bob,z);customer.rotation.y=angle;
      touch.position.set(point?.[0]??highlight[0],point?.[1]??0,point?.[2]??highlight[1]);
    },
    screenshot(){
      renderer.render(scene,camera);
      const image=document.createElement('canvas');
      image.width=renderer.domElement.width;image.height=renderer.domElement.height;
      const ctx=image.getContext('2d');
      ctx.fillStyle='#fff3db';ctx.fillRect(0,0,image.width,image.height);ctx.drawImage(renderer.domElement,0,0);
      return image.toDataURL('image/png');
    }
  };
}



