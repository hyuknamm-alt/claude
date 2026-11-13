/* ===== poses ===== */
const KNEEL={fx:0,fSh:rad(-5),fTh:rad(105),pa:0,ta:rad(-24),ha:rad(-46),nAnk:[546,-125],nFoot:-1.3,fFoot:0,nUA:rad(8),nFA:rad(-3),fUA:rad(-60),fFA:rad(56),lid:1,eye:0,chest:0,fl:0};
const K=(b,o)=>Object.assign({},b,o);
const AWAKE=K(KNEEL,{eye:1,chest:1,lid:.5,ha:rad(-40)});
const STAND=K(AWAKE,{fSh:rad(3),fTh:rad(8),ta:rad(-2),ha:rad(-4),nAnk:[150,-60],nFoot:0,nUA:rad(-4),nFA:rad(8),fUA:rad(4),fFA:rad(16),lid:.2});
const ANT=K(AWAKE,{ta:rad(-31),ha:rad(-45),fTh:rad(108),nUA:rad(14),nFA:rad(6),fUA:rad(-64)});
const PUSH=K(AWAKE,{lid:.4,fTh:rad(68),fSh:rad(-12),ta:rad(-17),ha:rad(-30),fUA:rad(-30),fFA:rad(50),nUA:rad(16),nFA:rad(12)});
const PUSH2=K(PUSH,{fTh:rad(63),ta:rad(-15.5),ha:rad(-27)});
const UP1=K(AWAKE,{lid:.3,fTh:rad(30),fSh:rad(-8),ta:rad(-9),ha:rad(-18),nAnk:[380,-90],nFoot:-.7,fUA:rad(4),fFA:rad(30),nUA:rad(8),nFA:rad(14)});
const STEP=K(AWAKE,{lid:.3,fTh:rad(14),fSh:rad(-2),ta:rad(-6),ha:rad(-12),nAnk:[240,-128],nFoot:-.3,fUA:rad(4),fFA:rad(20),nUA:rad(2),nFA:rad(10)});
const PLANT=K(AWAKE,{lid:.3,fTh:rad(18),fSh:rad(-8),ta:rad(-9),ha:rad(-15),nAnk:[150,-60],nFoot:0,nUA:rad(-2),nFA:rad(13),fUA:rad(6),fFA:rad(24)});
const LOOK=K(STAND,{ha:rad(24),ta:rad(2),lid:0});
const CROUCH=K(LOOK,{fTh:rad(36),fSh:rad(-26),ta:rad(-14),ha:rad(8),nUA:rad(-24),nFA:rad(-2),fUA:rad(-20),fFA:rad(2)});
const FLY={free:1,pel:[0,-568],pa:0,ta:rad(3),ha:rad(16),fTh:rad(-4),fSh:rad(-12),nTh:rad(-12),nSh:rad(-22),nFoot:-.6,fFoot:-.6,nUA:rad(-30),nFA:rad(-16),fUA:rad(-24),fFA:rad(-10),lid:0,eye:1,chest:1,fl:1};
function lerpPose(a,b,t){const o={};for(const k in a){const x=a[k],y=b[k];o[k]=Array.isArray(x)?[lerp(x[0],y[0],t),lerp(x[1],y[1],t)]:lerp(x,y,t)}return o}
function poseKeys(keys,t){if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++)if(t<keys[i+1][0]){let u=(t-keys[i][0])/(keys[i+1][0]-keys[i][0]);const e=keys[i+1][2];u=e==='in'?u*u:e==='out'?1-(1-u)*(1-u):u*u*(3-2*u);return lerpPose(keys[i][1],keys[i+1][1],u)}return keys[keys.length-1][1]}
const RISE=[[0,AWAKE],[1.6,AWAKE],[3.2,ANT],[4.0,ANT],[7.2,PUSH],[7.9,PUSH2],[10.2,UP1],[11.2,STEP,'in'],[11.65,PLANT,'in'],[12.7,STAND,'out'],[13.4,STAND],[14.7,LOOK]];
function poseRise(t){const q=(t>10.9&&t<12)?12:8;t=Math.floor(t*q+.001)/q;const p=Object.assign({},poseKeys(RISE,t));if(t>4&&t<10.2)p.ta+=(hash(Math.floor(t*8)*3.7)-.5)*rad(1.1);return p}

/* ===== assets ===== */
let A0,A1,BB,CC,DD,EE,RAY_A,RAY_B,RAY_C,RAY_D,MIST,MISTW,DEBRIS,PUFFS,FLOCK;
const CEL=mk(1600,2100),CG=CEL.getContext('2d'),CEL2=mk(1600,2100),CG2=CEL2.getContext('2d');let celKey='',cel2Key='';
function cel(key,fn){if(key!==celKey){celKey=key;CG.setTransform(1,0,0,1,0,0);CG.clearRect(0,0,1600,2100);g=CG;fn()}return CEL}
const CEL3=mk(1600,1000),CG3=CEL3.getContext('2d');let cel3Key='';
function cel3(key,fn){if(key!==cel3Key){cel3Key=key;CG3.setTransform(1,0,0,1,0,0);CG3.clearRect(0,0,1600,1000);g=CG3;fn()}return CEL3}
function cel2(key,fn){if(key!==cel2Key){cel2Key=key;CG2.setTransform(1,0,0,1,0,0);CG2.clearRect(0,0,1600,2100);g=CG2;fn(CG2)}return CEL2}
let OUT={};
function robotDual(p,v,lit,o){let out;if(lit!==1)out=drawRobot(p,v,PD,o);if(lit){if(lit!==1){g.save();g.beginPath();lit(g);g.clip()}out=drawRobot(p,v,PL,o);if(lit!==1)g.restore()}OUT=out;return out}
function pathHalf(c,nx,ny,d,seed){const tx=-ny,ty=nx;let first=true;for(let s=-2600;s<=2600;s+=30){const w=vnoise(s*.012,seed)*18+vnoise(s*.045,seed+1)*9,x=nx*(d+w)+tx*s,y=ny*(d+w)+ty*s;first?c.moveTo(x,y):c.lineTo(x,y);first=false}
  c.lineTo(nx*(d-5000)+tx*2600,ny*(d-5000)+ty*2600);c.lineTo(nx*(d-5000)-tx*2600,ny*(d-5000)-ty*2600);c.closePath()}
function glow(c,x,y,r,col,al){if(al<=0)return;c.save();c.globalCompositeOperation='screen';soft(c,x,y,r,col,al);c.restore()}
function rays(c,img,al,x=0,y=0){if(al<=0)return;c.save();c.globalCompositeOperation='screen';c.globalAlpha=al;c.drawImage(img,x,y);c.restore()}
function mist(c,img,y,al,off){c.save();c.globalAlpha=al;const w=img.width;let x=-(((off%w)+w)%w);for(;x<W;x+=w)c.drawImage(img,x,y);c.restore()}
const shake=(f,a)=>[(hash(f*1.31)-.5)*2*a,(hash(f*2.73+5)-.5)*2*a];
function motes(c,t,n,al){if(!QUAL)n=n>>1;c.save();c.globalCompositeOperation='screen';for(let i=0;i<n;i++){const x=(hash(i*3.1)*W+Math.sin(t*.4+i)*30+t*6)%W,y=((hash(i*7.7)*H-t*(6+hash(i)*10))%H+H)%H,r=1+hash(i*1.9)*2.2;c.fillStyle=css([255,244,200],al*(.3+.7*hash(i*5.3))*(.6+.4*Math.sin(t*2+i)));c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.restore()}
function leafShape(c,x,y,s,rot,spin,c1,c2){const k=Math.cos(spin);c.save();c.translate(x,y);c.rotate(rot);c.scale(1,Math.abs(k)*.85+.15);c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(-s*.1,-s*.75,s,0);c.quadraticCurveTo(-s*.1,s*.7,-s,0);c.fillStyle=k>0?c1:c2;c.fill();if(s>4.5){c.lineWidth=Math.max(.8,s*.1);c.strokeStyle='rgba(38,58,36,.9)';c.stroke();c.beginPath();c.moveTo(-s*.9,0);c.lineTo(s*.6,0);c.lineWidth=.7;c.stroke()}c.restore()}
const LEAFC=[['#a9c460','#6f9a48'],['#c9cc66','#8aa64c'],['#7fae54','#4f8444'],['#e0c468','#b08e44']];
function blobc(c,x,y,r,seed){const n=12,Q=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=r*(.82+.36*hash(seed*3.3+i*1.7));Q.push([x+Math.cos(a)*k,y+Math.sin(a)*k*.92])}
  c.beginPath();c.moveTo((Q[n-1][0]+Q[0][0])/2,(Q[n-1][1]+Q[0][1])/2);for(let i=0;i<n;i++){const q=Q[i],nx=Q[(i+1)%n];c.quadraticCurveTo(q[0],q[1],(q[0]+nx[0])/2,(q[1]+nx[1])/2)}c.fill()}
function puff(c,x,y,r,seed,al,l=[236,228,196],d=[188,182,150]){c.globalAlpha=al;c.fillStyle=css(d);for(let i=0;i<4;i++)blobc(c,x+(hash(seed+i)-.5)*r*1.3+r*.12,y+(hash(seed+i*2+1)-.5)*r*.7+r*.14,r*(.55+hash(seed+i*5)*.3),seed+i);
  c.fillStyle=css(l);for(let i=0;i<4;i++)blobc(c,x+(hash(seed+i)-.5)*r*1.3-r*.06,y+(hash(seed+i*2+1)-.5)*r*.7-r*.1,r*(.46+hash(seed+i*5)*.26),seed+i+9);c.globalAlpha=1}
function fade(c,a,col='#000'){if(a<=0)return;c.save();c.globalAlpha=clamp(a);c.fillStyle=col;c.fillRect(0,0,W,H);c.restore()}

/* ===== shot 1 : the valley at dawn ===== */
function layersA(c,A,cam,base,drawMid){const d=base-cam;
  c.drawImage(A.L0,0,-base+d*.92);c.drawImage(A.L1,0,-cam);drawMid();c.drawImage(A.L2,0,-base+d*1.04);}
function shot1(c,t,f){const cam=lerp(20,400,ss(.3,9.4,t)),A=A0,k4=Math.floor(t*4),lit=t>6.4,Y0=lerp(668,744,ss(6.4,10,Math.floor(t*8)/8));
  const ce=cel('s1'+k4+(lit?Y0|0:''),()=>{BOIL=1;robotDual(KNEEL,{x:820,y:A.gy,s:.5},lit?gg=>pathHalf(gg,-.287,.958,-.287*820+.958*Y0,3):0,{t:k4/4,wind:1})});
  layersA(c,A,cam,400,()=>{mist(c,MIST,A.gy-330-cam,.75,t*7);c.drawImage(ce,0,-cam);mist(c,MIST,A.gy-150-cam,.6,-t*11+500)});
  mist(c,MIST,A.gy-40-cam,.4,t*16+900);
  const w=ss(5.5,10,t);glow(c,120,560-cam+300,900,[255,214,150],.35*w);rays(c,RAY_A,.5*w,0,-cam*.5-100);
  c.drawImage(A.L3,0,-500+(400-cam)*1.18);
  fade(c,1-ss(0,1.8,t))}

/* ===== shot 2 : first light on the face, the bird ===== */
const V2={x:674,y:2172,s:2.6};
function birdAt2(t,perch){ // returns [x,y,state,frame]
  const px=perch[0],py=perch[1];
  if(t<3)return null;
  if(t<4.8){const u=(t-3)/1.8,e=1-(1-u)*(1-u);return[lerp(1650,px,e),lerp(-60,py-8,e)+Math.sin(u*Math.PI)*-70+ (u>.85?-(1-u)*60:0),'fly',Math.floor(t*12)]}
  if(t<4.95)return[px,py,'crouch',0];if(t<5.6)return[px,py,'perch',0];if(t<6.2)return[px,py,'look',0];
  if(t<6.45){const u=(t-6.2)/.25;return[px-u*20,py-Math.sin(u*Math.PI)*12,'perch',0]}
  if(t<7.3)return[px-20,py,'perch',0];if(t<8.1)return[px-20,py,Math.floor(t*8)%2?'chirp':'perch',0];return[px-20,py,'look',0]}
function closeBG(c,z,warm){c.save();c.translate(800,450);c.scale(1+(z-1)*.5,1+(z-1)*.5);c.drawImage(BB.B0,-900,-550);c.restore();glow(c,150,120,900,[255,226,160],warm)}
function shot2(c,t,f){const z=1+.06*t/9,k12=Math.floor(t*12),k4=Math.floor(t*4),d=lerp(120,1250,ss(.3,7.5,k12/12));
  closeBG(c,z,.15+.3*ss(0,7,t));
  const o={t:k4/4+20,wind:.8};
  const ce=cel('s2'+k4,()=>{BOIL=2;drawRobot(KNEEL,V2,PD,o)}),ceL=cel3('s2l'+k4,()=>{BOIL=2;drawRobot(KNEEL,V2,PL,o)});OUT=LAST_OUT;
  const perch=OUT.perch,b=birdAt2(k12/12,perch);
  const c2=cel2('s2b'+k12,()=>{if(b){BOIL=k12;drawBird(b[0],b[1]+2,2.5,b[2],b[3],1)}});
  c.save();c.translate(800,450);c.scale(z,z);c.translate(-800,-450);c.drawImage(ce,0,0);c.save();c.beginPath();pathHalf(c,.5,.866,d,5);c.clip();c.drawImage(ceL,0,0);c.restore();c.drawImage(c2,0,0);c.restore();
  const w=ss(.5,6,t);rays(c,RAY_B,.55*w);motes(c,t,46,.5*w);
  c.save();c.translate(800,450);c.scale(z*1.12,z*1.12);c.drawImage(BB.B1,-900,-550);c.restore()}

/* ===== shot 3 : the heart ===== */
function chestF(t){if(t<1.2)return 0;if(t<1.32)return.45;if(t<1.75)return 0;if(t<1.9)return.6;if(t<2.15)return.08;if(t<2.35)return.8;if(t<2.55)return.3;return clamp(.6+(t-2.55)*.4,0,1)*(.9+.1*Math.sin(t*7))}
function shot3(c,t,f){const z=1+.05*t/5.5,k12=Math.floor(t*12),k4=Math.floor(t*4),ch=chestF(k12/12);
  closeBG(c,z,.4);
  const ce=cel('s3'+k4+'_'+ch.toFixed(2),()=>{BOIL=3;robotDual(K(KNEEL,{chest:ch}),{x:673.6,y:1900,s:3.2},gg=>pathHalf(gg,.5,.866,600,8),{t:k4/4+40,wind:.8})});
  c.save();c.translate(800,450);c.scale(z,z);c.translate(-800,-450);c.drawImage(ce,0,0);const h=OUT.heart;glow(c,h[0],h[1],160+420*ch,[120,255,224],.75*ch);glow(c,h[0],h[1],90,[240,255,246],.8*ch);c.restore();
  rays(c,RAY_B,.4);motes(c,t+30,40,.5);
  c.save();c.translate(800,450);c.scale(z*1.1,z*1.1);c.drawImage(BB.B1,-900,-550);c.restore()}

/* ===== shot 4 : the eyes open ===== */
function eyeF(t){if(t<.5)return 0;if(t<.62)return.4;if(t<.95)return 0;if(t<1.08)return.7;if(t<1.3)return.15;return clamp(.5+(t-1.3)*.8,0,1)}
function shot4(c,t,f){const z=1+.04*t/4,k12=Math.floor(t*12),k8=Math.floor(t*8),tq=k12/12,e=eyeF(tq),lid=lerp(1,.45,ss(1.3,2.3,k8/8)),ha=lerp(-46,-39,ss(2.5,3.6,k8/8));
  const sh=shake(f,ss(2.4,4,t)*3);
  closeBG(c,z,.5);
  const ce=cel('s4'+k8+'_'+e.toFixed(2),()=>{BOIL=4+(t>2.5?k8:0);robotDual(K(KNEEL,{eye:e,lid,ha:rad(ha),chest:1}),{x:744,y:2423,s:3},1,{t:k8/8+60,wind:1})});
  const pr=OUT.perch;let b;if(tq<2.3)b=[pr[0]-20,pr[1],tq<1.2?'look':'perch',0];else if(tq<2.5)b=[pr[0]-20,pr[1],'crouch',0];else{const u=tq-2.5;b=[pr[0]-20+u*u*900+u*120,pr[1]-u*520,'fly',k12]}
  const c2=cel2('s4b'+k12,cc=>{BOIL=k12;drawBird(b[0],b[1]+2,2.9,b[2],b[3],b[2]==='fly'?-1:1);
    for(let i=0;i<16;i++){const t0=2.5+hash(i)*1.4,dt=tq-t0;if(dt<0)continue;const x=300+hash(i*3)*700,y=200+hash(i*5)*200+dt*dt*500;cc.fillStyle=i%2?'#5a4a3a':'#6f9a48';blobc(cc,x,y,3+hash(i*7)*5,i)}});
  c.save();c.translate(800+sh[0],450+sh[1]);c.scale(z,z);c.translate(-800,-450);c.drawImage(ce,0,0);c.drawImage(c2,0,0);
  for(const q of[[OUT.eye,150],[OUT.eye2,90]]){glow(c,q[0][0],q[0][1],q[1]*(1+e),[150,255,226],.7*e);glow(c,q[0][0],q[0][1],q[1]*.4,[255,255,250],.8*e)}c.restore();
  rays(c,RAY_B,.6);motes(c,t+50,46,.55);
  c.save();c.translate(800,450);c.scale(z*1.1,z*1.1);c.drawImage(BB.B1,-900,-550);c.restore()}

/* ===== shot 5 : the earth trembles, birds burst from the treetops ===== */
function drawFlock(c,t,f){for(const b of FLOCK){const dt=t-b.t0;if(dt<0)continue;const e=1-Math.exp(-dt*1.6),x=b.x+b.vx*dt+Math.sin(dt*3+b.p)*8,y=b.y+b.vy*(dt*.55+e*.5)+Math.sin(dt*5+b.p)*4,s=b.s*(1+dt*.12),w=Math.floor(t*12+b.p*3)%4;
    c.fillStyle=b.lit?'#f0e2c0':'#2c3c4a';c.beginPath();const up=w<2?-1:.7,sp=w%2?.75:1;c.moveTo(x-9*s*sp,y+up*6*s);c.quadraticCurveTo(x-4*s,y+up*1*s,x,y+1.5*s);c.quadraticCurveTo(x+4*s,y+up*1*s,x+9*s*sp,y+up*6*s);c.quadraticCurveTo(x+4*s,y+3*s,x+1*s,y+3.5*s);c.lineTo(x-1*s,y+3.5*s);c.quadraticCurveTo(x-4*s,y+3*s,x-9*s*sp,y+up*6*s);c.fill()}}
function shot5(c,t,f){const A=A0,cam=400,k8=Math.floor(t*8),k12=Math.floor(t*12),amp=ss(.2,1.2,t)*5*(1-.4*ss(3.4,4.5,t)),sh=shake(f,amp);
  const p=K(AWAKE,{ha:rad(lerp(-46,-40,ss(1.6,3,k8/8))),ta:rad(-24+(t>.5?(hash(k8)-.5)*.9:0))});
  c.save();c.translate(800+sh[0],450+sh[1]);c.scale(1.035,1.035);c.translate(-800,-450);
  const ce=cel('s5'+k8,()=>{BOIL=10+k8;robotDual(p,{x:820,y:A.gy,s:.5},gg=>pathHalf(gg,-.287,.958,-.287*820+.958*820,3),{t:k8/8,wind:2})});
  layersA(c,A,cam,400,()=>{mist(c,MIST,A.gy-330-cam,.7,t*9+70);c.drawImage(ce,0,-cam);
    const h=OUT.heart,e=OUT.eye;glow(c,h[0],h[1]-cam,60,[130,255,224],.7);glow(c,e[0],e[1]-cam,34,[170,255,230],.8);
    // dirt shaking loose
    for(let i=0;i<40;i++){const t0=.4+hash(i*1.7)*3.6,dt=k12/12-t0;if(dt<0)continue;const x=760+hash(i*3.3)*330,y0=A.gy-cam-60-hash(i*5.1)*300,y=y0+dt*dt*520;if(y>A.gy-cam+6)continue;c.fillStyle=i%3?'#4a4238':'#5f8a44';blobc(c,x,y,1.6+hash(i*9)*2.4,i)}
    for(let i=0;i<8;i++){const t0=.6+i*.42,dt=k8/8-t0;if(dt<0||dt>1.5)continue;puff(c,790+hash(i*4)*330,A.gy-cam-4-dt*10,12+dt*20,i*7+Math.floor(dt*4),.7*(1-dt/1.5))}
    mist(c,MIST,A.gy-150-cam,.5,-t*14+500)});
  drawFlock(c,k12/12,f);
  mist(c,MIST,A.gy-40-cam,.35,t*18+900);glow(c,120,460,900,[255,214,150],.4);rays(c,RAY_A,.55,0,-300);
  // leaves shaken from the foreground canopy
  for(let i=0;i<26;i++){const t0=.5+hash(i*2.3)*3,dt=k12/12-t0;if(dt<0)continue;const x=hash(i*7.1)*1600+Math.sin(dt*3+i)*26,y=-20+hash(i*3.7)*200+dt*150;leafShape(c,x,y,5+hash(i)*7,dt*3+i,dt*7+i,'#3e6a48','#2a4c3c')}
  c.drawImage(A.L3,0,-500);c.restore()}

/* ===== shot 6 : the rise ===== */
const V6={x:760,y:1380,s:.66};
function mkDebris(){const r=RNG(55),a=[],js=['shN','elN','wrN','neck','headTop','shF','back','heart','nKnee','fKnee','pel','wrF','headTop','shN','back'];
  for(let i=0;i<300;i++){let t0=r()<.2?r()*3.6:3.9+r()*8.6;if(r()<.16)t0=11.6+r()*.5;const J=solve(poseRise(t0)),j=J[js[(r()*js.length)|0]];
    a.push({t0,x:V6.x+(j[0]+(r()-.5)*170)*V6.s,y:V6.y+(j[1]+(r()-.5)*90)*V6.s,vx:(r()-.5)*70,ty:r()<.45?0:r()<.85?1:2,s:r(),gy:V6.y-8+r()*30})}return a}
function mkPuffs(){const r=RNG(66),a=[];for(let i=0;i<10;i++)a.push({t0:4.2+r()*5,x:V6.x+(-120+r()*520)*V6.s,y:V6.y-6,vx:(r()-.5)*40,r:26+r()*24});
  for(let i=0;i<20;i++){const side=r()<.5?-1:1;a.push({t0:11.65+r()*.25,x:V6.x+(150+side*(40+r()*120))*V6.s,y:V6.y-4-r()*14,vx:side*(60+r()*160),r:34+r()*40})}
  for(let i=0;i<8;i++)a.push({t0:6.8+r()*1.2,x:V6.x+(480+r()*120)*V6.s,y:V6.y-6,vx:20+r()*50,r:22+r()*20});return a}
function shot6(c,t,f){const C=CC,k12=Math.floor(t*12),tq=k12/12,cam=lerp(lerp(600,330,ss(4.2,12.6,t)),235,ss(13,15,t));
  const thud=t>11.65?Math.exp(-(t-11.65)*3.2)*16:0,sh=shake(f,1.2+ss(3.5,7,t)*2.2*(1-ss(10,11,t))+thud);
  const p=poseRise(t),k8=Math.floor(t*8),tl=(solve(poseRise(t-.3)).neck[0]-solve(p).neck[0])*.004+Math.sin(t*1.3)*.012;
  c.save();c.translate(800+sh[0],450+sh[1]);c.scale(1.04,1.04);c.translate(-800,-450);
  c.drawImage(C.C0,0,-cam*.88);rays(c,RAY_C,.4,0,-cam*.88);c.drawImage(C.C1,0,-cam);
  const key=(t>10.9&&t<12)?'a'+k12:'b'+k8;
  const ce=cel('s6'+key,()=>{BOIL=20+(t>1.6&&t<12.8||t>13.4?(t>10.9&&t<12?k12:k8):0);drawRobot(p,V6,PL,{t,poseFn:poseRise,wind:1.5,tl:clamp(tl,-.25,.25)})});
  OUT=LAST_OUT;
  const c2=cel2('s6d'+k12,cc=>{for(const d of DEBRIS){const dt=tq-d.t0;if(dt<0)continue;let x,y;
      if(d.ty===0){y=d.y+dt*30+dt*dt*640;x=d.x+d.vx*dt;if(y>d.gy)continue;cc.fillStyle=d.s<.5?'#4c4036':'#6a5a46';blobc(cc,x,y,2+d.s*5,d.s*99)}
      else{y=Math.min(d.gy,d.y+dt*(90+d.s*70));x=d.x+d.vx*Math.min(dt,(d.gy-d.y)/(90+d.s*70))+(y<d.gy?Math.sin(dt*4+d.s*20)*16:0);const lc=LEAFC[(d.s*40|0)%4];
        if(d.ty===2){cc.strokeStyle='#4a5a34';cc.lineWidth=1.6;cc.beginPath();const a=y<d.gy?dt*3+d.s*9:d.s*3;cc.moveTo(x-Math.cos(a)*12,y-Math.sin(a)*12);cc.lineTo(x+Math.cos(a)*12,y+Math.sin(a)*12);cc.stroke();leafShape(cc,x+Math.cos(a)*12,y+Math.sin(a)*12,5,a+1,0,lc[0],lc[1])}
        else leafShape(cc,x,y,4+d.s*5,y<d.gy?dt*3+d.s*9:d.s*6,y<d.gy?dt*8+d.s*5:0,lc[0],lc[1])}}
    for(const q of PUFFS){const dt=Math.floor((t-q.t0)*8)/8;if(dt<0||dt>1.8)continue;const e=1-Math.exp(-dt*2.2);puff(cc,q.x+q.vx*e,q.y-e*26,q.r*(.35+e),q.t0*31+Math.floor(dt*4),dt<1?1:.75*(1-(dt-1)/.8)+.25*(dt<1.6?1:0),[232,222,186],[178,170,134])}});
  c.drawImage(ce,0,-cam);c.drawImage(C.C1b,0,C.gy-64-cam);
  if(OUT.heart){const h=OUT.heart,e=OUT.eye,e2=OUT.eye2;glow(c,h[0],h[1]-cam,90,[130,255,224],.75);glow(c,e[0],e[1]-cam,46,[170,255,232],.85);glow(c,e2[0],e2[1]-cam,26,[170,255,232],.7)}
  c.drawImage(c2,0,-cam);
  rays(c,RAY_C,.42,0,-cam);glow(c,640,150-cam,900,[255,240,180],.22+.2*ss(12,15,t));motes(c,t,50,.4);
  c.drawImage(C.C2,0,-cam*1.15-110);c.restore()}
let LAST_OUT={};

/* ===== shot 7 : ignition, the ring of wind, launch ===== */
function ring(c,cx,cy,r,age,k,half){const ry=r*.37,al=1-ss(.5,1,age);if(al<=0||r<4)return;c.save();
  c.beginPath();if(half<0)c.rect(-100,-100,W+300,cy+100);else c.rect(-100,cy,W+300,H+100);c.clip();
  c.globalCompositeOperation='screen';for(const q of[[110,.1],[60,.14],[26,.2]]){c.strokeStyle=css([255,240,180],q[1]*al);c.lineWidth=q[0]*(.4+r/900);c.beginPath();c.ellipse(cx,cy,r*.97,ry*.97,0,0,TAU);c.stroke()}
  c.globalCompositeOperation='source-over';const n=70;for(let i=0;i<n;i++){const a=i/n*TAU+hash(i)*.07,sn=Math.sin(a),cs=Math.cos(a),ps=.45+.55*(sn*.5+.5),wob=1+.03*vnoise(i*.6,k);
    const x=cx+cs*r*wob,y=cy+sn*ry*wob,s=(5+11*hash(i*3.3+(k>>1)*.37))*ps*(.5+r/700),tg=Math.atan2(cs*ry,-sn*r);
    c.save();c.translate(x,y);c.rotate(tg);c.scale(2.8+hash(i*7)*2,1);c.globalAlpha=.4*al;c.fillStyle='#d8c898';blobc(c,.1*s,s*.3,s,i+k);c.globalAlpha=.8*al;c.fillStyle='#fffbe8';blobc(c,0,0,s*.8,i+k+7);c.restore()}
  c.lineCap='round';for(let i=0;i<22;i++){const a0=hash(i*5.1+(k>>1))*TAU,len=.08+hash(i*2.3)*.22,rq=.86+hash(i*9.1)*.12;c.strokeStyle=css([255,252,236],.7*al);c.lineWidth=(1.2+hash(i)*2.2)*(.5+r/900);c.beginPath();c.ellipse(cx,cy,r*rq,ry*rq,0,a0,a0+len);c.stroke()}
  c.restore()}
function shot7(c,t,f){const D=DD,k12=Math.floor(t*12),k8=Math.floor(t*8),tq=k12/12,TL=5.0,cx=D.cx-50-20,cy=D.cy-50-10;
  const sh=shake(f,(t>2?Math.exp(-(t-2)*1.5)*10:0)+ss(3.4,5,t)*4*(t<TL?1:0)+(t>TL?Math.exp(-(t-TL)*1.3)*44:0));
  const z=1+.03*t/7.5;c.save();c.translate(800,450);c.scale(z,z);c.translate(-800+sh[0],-450+sh[1]);
  c.drawImage(D.D0,-50,-50);
  const r1=t>2?1500*(1-Math.exp(-(tq-2)*.75)):0,r2=t>TL?2100*(1-Math.exp(-(tq-TL)*1.1)):0;
  if(t>2)ring(c,cx+20,cy,r1,(tq-2)/3.6,k12,-1);if(t>TL)ring(c,cx+20,cy,r2,(tq-TL)/2.6,k12+50,-1);
  // the giant
  let p,view={x:cx,y:cy,s:.34},fl=0;
  if(tq<1.2)fl=0;else if(tq<2)fl=(k12%3===0)?.5:0;else fl=.8+.3*hash(k12)+ss(3.4,5,tq)*.9;
  if(tq<3.4)p=K(LOOK,{fl});else if(tq<TL)p=K(lerpPose(LOOK,CROUCH,ss(3.4,4.5,k8/8)),{fl,ta:lerpPose(LOOK,CROUCH,ss(3.4,4.5,k8/8)).ta+(hash(k12)-.5)*rad(1.5)});
  else{const dt=tq-TL+1/24;p=K(FLY,{pel:[0,-568-17000*dt*dt-700*dt],fl:2.6});view.sy=dt<.2?1.35:1.15}
  const gone=tq>TL+.42;
  if(!gone){const ce=cel('s7'+k12,()=>{BOIL=40+k12;drawRobot(p,view,PG,{noVines:t>=TL,t,wind:3,seed:k12})});
    if(t>1.2){const J=LAST_OUT.J;glow(c,cx+60,cy-10,60+fl*90,[255,226,150],.5*Math.min(1,fl))}
    c.drawImage(ce,0,0)}
  // launch column + dust
  if(t>TL){const dt=tq-TL;for(let i=0;i<18;i++){const yy=cy-30-i*46,ta=dt-i*.018;if(ta<0)continue;const e=1-Math.exp(-ta*1.4);puff(c,cx+40+Math.sin(i*1.9)*14*(1+e*2)+e*i*3,yy-e*20,(22+hash(i)*14)*(1+e*1.6)*(1-i*.02),i*13+Math.floor(ta*5),clamp(1.25-ta*.42),[255,246,218],[226,196,150])}
    for(let i=0;i<16;i++){const a=i/16*TAU,e=1-Math.exp(-dt*1.8);puff(c,cx+40+Math.cos(a)*e*230,cy-6+Math.sin(a)*e*70,(26+hash(i*3)*26)*(.5+e),i*17+Math.floor(dt*5),clamp(1.2-dt*.5),[244,232,196],[196,180,140])}}
  c.drawImage(D.D1,-50,-50);
  if(t>2)ring(c,cx+20,cy,r1,(tq-2)/3.6,k12,1);if(t>TL)ring(c,cx+20,cy,r2,(tq-TL)/2.6,k12+50,1);
  // leaves torn loose by the ring
  for(let i=0;i<110;i++){const a=hash(i*1.3)*TAU,d0=hash(i*2.9),r0=i<50?r1:r2,tt=i<50?tq-2:tq-TL;if(tt<.1||r0<=0)continue;const rr0=r0*(.5+.5*d0)-30,up=Math.sin(Math.min(tt*1.2,Math.PI))*(40+90*hash(i*5.3));const x=cx+20+Math.cos(a)*rr0,y=cy+Math.sin(a)*rr0*.37-up;const lc=LEAFC[i%4];leafShape(c,x,y,(2.4+hash(i*7)*4)*(.6+.5*(Math.sin(a)*.5+.5)),tt*5+i,tt*9+i,lc[0],lc[1])}
  if(t>1.9&&t<2.2)glow(c,cx+40,cy,500,[255,244,200],.8);
  glow(c,380,160,900,[255,236,170],.3);rays(c,RAY_D,.4,-50,-50);
  c.restore();
  if(t>TL)fade(c,Math.exp(-(t-TL)*5)*.9,'#fff6dc')}

/* ===== shot 8 : into the golden sky ===== */
const BZ=[[980,2180],[1100,1420],[330,1120],[720,240]];
function bez(u){const v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;return[a*BZ[0][0]+b*BZ[1][0]+c*BZ[2][0]+d*BZ[3][0],a*BZ[0][1]+b*BZ[1][1]+c*BZ[2][1]+d*BZ[3][1]]}
const uOf=t=>1-Math.pow(1-clamp(t/7.4),2.3),tOf=u=>7.4*(1-Math.pow(1-u,1/2.3)),sOf=u=>lerp(.5,.03,Math.pow(u,.62));
function shot8(c,t,f){const E=EE,k12=Math.floor(t*12),tq=k12/12+.02,cam=lerp(1100,0,ss(.2,7.6,t)),u=uOf(tq);
  c.drawImage(E.E0,0,-cam);
  const ce=cel('s8'+k12,()=>{const cc=g;
    // trail (shadow pass then light pass)
    const pts=[];for(let ui=0;ui<u;ui+=.006){const age=tq-tOf(ui),q=bez(ui),s=sOf(ui);pts.push([q[0]+age*14*s*Math.sin(ui*40),q[1]+age*10*s,s*(30+150*Math.pow(Math.min(age,5),.55)),age,ui])}
    for(let pass=0;pass<2;pass++){cc.fillStyle=pass?'#fff6dc':'#e9c69a';for(let i=0;i<pts.length;i++){const q=pts[i],r=q[2]*(.75+.5*hash(i*1.7+Math.floor(q[3]*3)*.31)),ox=(hash(i*3.1)-.5)*q[2]*.9,oy=(hash(i*4.7)-.5)*q[2]*.9;
        if(pass===0)blobc(cc,q[0]+ox+r*.2,q[1]+oy+r*.22,r,i);else blobc(cc,q[0]+ox-r*.06,q[1]+oy-r*.08,r*.84,i+3)}}
    // hot core
    cc.save();cc.globalCompositeOperation='lighter';for(let i=pts.length-1;i>=0;i--){const q=pts[i];if(q[3]>.9)break;const a=1-q[3]/.9;cc.fillStyle=css([255,236,170],.5*a);blobc(cc,q[0],q[1],q[2]*.5*a+2,i)}cc.restore();
    if(u<.985){const q=bez(u),q2=bez(Math.min(1,u+.004)),s=sOf(u),an=Math.atan2(q2[0]-q[0],-(q2[1]-q[1]));BOIL=60+k12;
      drawRobot(K(FLY,{fl:1.5}),{x:q[0],y:q[1]+568*s,s,rot:an},PG,{noVines:1,seed:k12})}
    // leaves carried up in the wake
    for(let i=0;i<46;i++){const h1=hash(i*1.9),tt=tq-h1*.8;if(tt<0)continue;const x=980+Math.cos(i*2.4+tt*(2+h1*2))*(60+tt*(90+150*hash(i*3)))+tt*30,y=2150-tt*(260+380*hash(i*5))+tt*tt*26;const lc=LEAFC[i%4];leafShape(cc,x,y,6+hash(i*7)*12,tt*4+i,tt*8+i,lc[0],lc[1])}});
  c.drawImage(ce,0,-cam);
  if(u<.985){const q=bez(u),s=sOf(u);glow(c,q[0],q[1]-cam,60+300*s,[255,240,190],.8)}else{const a=clamp(1-(tq-tOf(.985))*.7);glow(c,BZ[3][0],BZ[3][1]-cam,120,[255,250,220],a);c.save();c.globalCompositeOperation='screen';c.strokeStyle=css([255,252,230],a);c.lineWidth=2;c.beginPath();c.moveTo(BZ[3][0]-60*a,BZ[3][1]-cam);c.lineTo(BZ[3][0]+60*a,BZ[3][1]-cam);c.moveTo(BZ[3][0],BZ[3][1]-cam-40*a);c.lineTo(BZ[3][0],BZ[3][1]-cam+40*a);c.stroke();c.restore()}
  c.drawImage(E.E1,0,-cam*1.3);
  glow(c,300,1830-cam,1000,[255,236,180],.35);
  fade(c,1-ss(0,.5,t),'#fff6dc')}

/* ===== shot 9 : leaves drifting down in sunlight ===== */
function shot9(c,t,f){const A=A1,cam=lerp(100,60,ss(0,9,t)),k12=Math.floor(t*12),tq=k12/12;
  const leaves=(lo,hi)=>{for(let i=lo;i<hi;i++){const h1=hash(i*1.7),h2=hash(i*3.9),sz=i<12?18+h1*16:4+h2*8,vy=(70+h2*70)*(i<12?1.7:1),tt=tq+4,x=(h1*1900-150+Math.sin(tt*(.9+h2)+i)*(50+60*h2)+tt*24)%1700-50,y=((h2*1700+vy*tt)%1150)-120;const lc=LEAFC[i%4];leafShape(c,x,y,sz,tt*(1.5+h1)+i,tt*(4+h2*3)+i,lc[0],lc[1])}};
  layersA(c,A,cam,100,()=>{mist(c,MISTW,A.gy-320-cam,.6,t*8);leaves(40,90);mist(c,MISTW,A.gy-140-cam,.5,-t*12+400)});
  // the bird comes back
  const bx=760,by=A.gy+13-100+(100-cam)*1.04;let b=null;const bt=tq-3.6;
  if(bt>0&&bt<1.6){const u=bt/1.6,e=1-(1-u)*(1-u);b=[lerp(1700,bx,e),lerp(300,by,e)-Math.sin(u*Math.PI)*60,'fly',k12]}else if(bt>=1.6)b=[bx,by,bt<1.75?'crouch':bt<2.6?'perch':'look',0];
  if(b){const c2=cel2('s9'+k12,()=>{BOIL=k12;drawBird(b[0],b[1],1.5,b[2],b[3],1)});c.drawImage(c2,0,0)}
  rays(c,RAY_A,.75,0,-140);glow(c,160,200,1000,[255,236,170],.45);motes(c,t,60,.5);leaves(12,40);
  c.drawImage(A.L3,0,-200+(100-cam)*1.18);leaves(0,12);
  fade(c,1-ss(0,.8,t),'#fff6dc');fade(c,ss(7.2,8.8,t))}

/* ===== timeline ===== */
const SHOTS=[[0,shot1],[10,shot2],[19,shot3],[24.5,shot4],[28.5,shot5],[33,shot6],[48,shot7],[55.5,shot8],[64.5,shot9]],END=73.6;
const cv=document.getElementById('c'),X=cv.getContext('2d');const SM=mk(400,225),SG=SM.getContext('2d');let GRAIN=null;
let QUAL=1,slow=0;
function post(c,f){if(QUAL){SG.globalCompositeOperation='source-over';SG.drawImage(cv,0,0,400,225);SG.globalCompositeOperation='multiply';SG.drawImage(SM,0,0);
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=.3;c.imageSmoothingQuality='high';c.drawImage(SM,0,0,W,H);c.restore()}
  const v=c.createRadialGradient(800,450,520,800,450,1000);v.addColorStop(0,'rgba(20,24,40,0)');v.addColorStop(1,'rgba(20,24,40,.3)');c.fillStyle=v;c.fillRect(0,0,W,H);
  c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.055;c.translate(-(hash(f)*256|0),-(hash(f*3.1)*256|0));c.fillStyle=GRAIN;c.fillRect(0,0,W+256,H+256);c.restore()}
function render(t){t=clamp(t,0,END-.01);const f=Math.floor(t*FPS+.0001),tf=f/FPS;let i=SHOTS.length-1;while(SHOTS[i][0]>tf)i--;
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle='#000';X.fillRect(0,0,W,H);
  SHOTS[i][1](X,tf-SHOTS[i][0],f);post(X,f);if(tf>END-1)fade(X,1)}
const _dr=drawRobot;drawRobot=function(p,v,pal,o={}){const r=_dr(p,v,pal,o);LAST_OUT=r;return r};

/* ===== sound ===== */
let AC=null,MG=null,audioT0=0;
function startAudio(){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  MG=AC.createGain();MG.gain.value=.85;const comp=AC.createDynamicsCompressor();MG.connect(comp);comp.connect(AC.destination);
  const dl=AC.createDelay(1);dl.delayTime.value=.31;const fb=AC.createGain();fb.gain.value=.38;const lp=AC.createBiquadFilter();lp.frequency.value=1800;const wet=AC.createGain();wet.gain.value=.35;dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(MG);
  const T=audioT0=AC.currentTime+.08,nb=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const env=(gn,pts)=>{gn.gain.setValueAtTime(pts[0][1],T+pts[0][0]);for(let i=1;i<pts.length;i++)gn.gain.linearRampToValueAtTime(pts[i][1],T+pts[i][0])};
  const noise=(type,fq,q,pts,dst=MG)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=fq;fl.Q.value=q;const gn=AC.createGain();gn.gain.value=0;env(gn,pts);s.connect(fl);fl.connect(gn);gn.connect(dst);s.start(T+pts[0][0]);s.stop(T+pts[pts.length-1][0]+.1);return fl};
  const tone=(type,f0,pts,fpts,dst=MG)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,T+pts[0][0]);if(fpts)for(const q of fpts)o.frequency.linearRampToValueAtTime(q[1],T+q[0]);const gn=AC.createGain();gn.gain.value=0;env(gn,pts);o.connect(gn);gn.connect(dst);o.start(T+pts[0][0]);o.stop(T+pts[pts.length-1][0]+.1);return o};
  noise('bandpass',420,.5,[[0,0],[2,.05],[28,.05],[33,.09],[47,.06],[50,.22],[53,.5],[55.5,.3],[64,.1],[72,.05],[73.5,0]]);
  noise('lowpass',70,.7,[[26.5,0],[29,.7],[33,.5],[40,.6],[44.5,.8],[46,.2],[48,.15],[50.1,.8],[53,1.6],[55.5,.8],[62,0]]);
  tone('sine',58,[[20.2,0],[20.3,.1],[20.5,0],[20.75,.12],[21,.02],[21.3,.14],[24,.14],[48,.16],[53,.25],[54,0]]);tone('sine',87,[[21.3,0],[24,.05],[53,.08],[54,0]]);
  const groan=(t,d,f0,f1,v)=>{const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f0*3;bp.Q.value=5;const gg=AC.createGain();gg.gain.value=1;bp.connect(gg);gg.connect(MG);gg.connect(dl);
    const o=tone('sawtooth',f0,[[t,0],[t+d*.25,v],[t+d*.8,v*.7],[t+d,0]],[[t+d*.5,f1],[t+d,f1*.8]],bp);const l=AC.createOscillator();l.frequency.value=6.5;const lg=AC.createGain();lg.gain.value=f0*.07;l.connect(lg);lg.connect(o.frequency);l.start(T+t);l.stop(T+t+d);
    noise('bandpass',f0*14,22,[[t,0],[t+d*.3,v*.5],[t+d*.6,v*.15],[t+d,0]],gg)};
  groan(28.2,2.2,44,52,.3);groan(36.4,3.6,42,60,.55);groan(40,3.2,66,48,.5);groan(43,2,52,78,.45);groan(46.4,1.8,60,84,.3);groan(51.4,1.8,50,90,.4);
  for(const q of[[37.2,1300],[38.6,900],[41.1,1600],[42.2,1100],[43.6,1900]])noise('bandpass',q[1],30,[[q[0],0],[q[0]+.05,.5],[q[0]+.35,0]]);
  tone('sine',70,[[44.63,0],[44.66,1.3],[45.6,0]],[[45.3,26]]);noise('lowpass',300,.7,[[44.63,0],[44.66,.9],[45.1,0]]);
  noise('highpass',2500,.5,[[49.95,0],[50.02,.35],[50.5,.08],[53,.2],[53.5,.5],[57,.1],[62,0]]);noise('bandpass',170,.6,[[50,0],[50.1,.9],[51,.5],[53,1.1],[53.2,2.4],[56,1.2],[63,.1],[66,0]]);
  tone('sine',90,[[53,0],[53.04,1.6],[55,0]],[[54.6,22]]);
  const chirp=(t,f,v=.07)=>{for(let k=0;k<2+((t*7|0)%3);k++){const s=t+k*.11;tone('sine',f,[[s,0],[s+.012,v],[s+.07,0]],[[s+.03,f*1.3],[s+.07,f*.9]],dl)}};
  for(const q of[[1.4,3200],[2.9,2600],[3.3,3600],[5.2,2900],[6.6,3400],[8.3,2500],[11,3100],[13.4,3700],[15.2,4100],[15.6,3900],[17.5,4100],[17.9,4300],[18.3,4000],[21.5,2800],[25.3,3300],[66.3,3000],[67.7,3600],[69.8,4100],[70.2,3900],[71.2,4200]])chirp(q[0],q[1]);
  for(let i=0;i<40;i++)chirp(29.2+Math.random()*2.4,2400+Math.random()*2400,.05);noise('bandpass',1400,1.2,[[29.1,0],[29.5,.16],[31.5,.1],[32.6,0]]);
  // music : soft pads + bell motif
  const mf=n=>440*Math.pow(2,(n-69)/12);const pad=(t,d,notes,v)=>{for(const n of notes)for(const dt of[-4,4]){const o=tone('triangle',mf(n),[[t,0],[t+Math.min(2,d*.4),v],[t+d-.4,v*.8],[t+d+1.6,0]],null,dl);o.detune.value=dt;const o2=tone('sine',mf(n),[[t,0],[t+Math.min(2,d*.4),v*.8],[t+d+1.6,0]]);o2.detune.value=-dt}};
  const bell=(t,n,v=.09)=>{tone('sine',mf(n),[[t,0],[t+.01,v],[t+.4,v*.3],[t+1.8,0]],null,dl);tone('sine',mf(n)*2.01,[[t,0],[t+.01,v*.3],[t+.5,0]],null,dl);tone('triangle',mf(n),[[t,0],[t+.01,v*.4],[t+.6,0]])};
  pad(0,10,[50,57,64],.018);pad(10,9,[47,54,57,62],.02);pad(19,5.5,[43,50,59,66],.022);pad(24.5,4,[45,52,61],.024);pad(28.5,4.5,[47,54,59,62],.03);pad(33,7,[43,55,59,62],.032);pad(40,4.5,[45,57,61,64],.034);pad(44.5,3.5,[47,59,62,66],.036);pad(48,5.5,[43,50,55,59,67],.04);
  pad(53.5,11,[38,45,50,54,57,62,66,69],.04);pad(64.5,8,[38,50,57,64,66],.026);
  for(const q of[[14.8,74],[15.3,78],[16.1,81],[20.4,66],[21.4,69],[26,74],[26.6,73],[33.5,62],[36,66],[38.5,69],[41,73],[44.9,74],[46.8,78],[47.5,81],
    [53.6,74,.13],[54.1,78,.13],[54.6,81,.13],[55.4,86,.14],[56.6,85,.12],[57.2,81,.12],[58,83,.12],[59.2,81,.12],[59.8,78,.12],[60.6,74,.12],[61.6,76,.12],[62.4,78,.12],[63.4,81,.13],[65,74],[66,78],[67.2,76],[68.6,74],[70.4,69],[71.4,62]])bell(q[0],q[1],q[2]||.08)}

/* ===== boot ===== */
const stat=document.getElementById('stat'),ui=document.getElementById('ui'),btn=document.getElementById('play');
const tick=()=>new Promise(r=>setTimeout(r,16));
let playing=false,tStart=0,lastF=-1;
async function boot(){const steps=[['새벽 골짜기를 칠하는 중…',()=>{A0=paintA(0)}],['금빛 아침을 칠하는 중…',()=>{A1=paintA(1)}],['숲 안쪽을 칠하는 중…',()=>{BB=paintB();CC=paintC()}],['나무 바다를 칠하는 중…',()=>{DD=paintD()}],['하늘과 구름을 칠하는 중…',()=>{EE=paintE()}],
    ['빛과 안개…',()=>{RAY_A=mkRays(1600,1300,-260,-200,rad(18),rad(58),11,[255,226,160],11);RAY_B=mkRays(1600,900,-300,-260,rad(20),rad(60),9,[255,230,170],12);RAY_C=mkRays(1600,1500,640,-120,rad(52),rad(128),12,[255,240,180],13);RAY_D=mkRays(1700,1000,380,170,rad(8),rad(80),9,[255,236,170],14);
      MIST=mkMist(2400,330,[206,224,220],15);MISTW=mkMist(2400,330,[255,240,200],16);const n=mk(256,256),x=n.getContext('2d'),d=x.createImageData(256,256),r=RNG(7);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);GRAIN=X.createPattern(n,'repeat');
      DEBRIS=mkDebris();PUFFS=mkPuffs();const rf=RNG(88);FLOCK=[];for(let i=0;i<58;i++){const x0=60+rf()*1480;FLOCK.push({x:x0,y:170+rf()*190,t0:.75+rf()*1.5+Math.abs(x0-820)*.0006,vx:(x0-820)*.22+(rf()-.5)*120,vy:-(170+rf()*200),s:.55+rf()*.6,p:rf()*6,lit:rf()<.22})}}]];
  for(const s of steps){stat.textContent=s[0];await tick();s[1]();await tick()}
  const q=new URLSearchParams(location.search);window.__render=render;window.__ready=true;
  if(q.has('t')){ui.style.display='none';render(parseFloat(q.get('t')));return}
  render(9.6);stat.textContent='';btn.style.display='';document.getElementById('mute').style.display='';
  btn.onclick=()=>start(true);document.getElementById('mute').onclick=()=>start(false)}
function start(sound){ui.style.display='none';celKey='';if(AC){try{AC.close()}catch(e){}AC=null}if(sound)startAudio();tStart=performance.now()+(sound?80:0);lastF=-1;if(!playing){playing=true;requestAnimationFrame(loop)}}
function loop(now){if(!playing)return;const t=(now-tStart)/1000;if(t>=END){playing=false;render(END-.02);document.getElementById('title').textContent='다시 보기';ui.style.display='';ui.classList.add('end');return}
  const f=Math.floor(Math.max(0,t)*FPS);if(f!==lastF){lastF=f;const a=performance.now();render(f/FPS);const d=performance.now()-a;slow=d>46?slow+1:Math.max(0,slow-.5);if(slow>40)QUAL=0}requestAnimationFrame(loop)}
addEventListener('keydown',e=>{if(e.key==='r'||e.key==='R')start(!!AC);if(e.key==='f'||e.key==='F'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()}});
boot();
