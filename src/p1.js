'use strict';
/* ===== core utils ===== */
const W=1600,H=900,FPS=24,TAU=Math.PI*2,rad=d=>d*Math.PI/180;
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
function RNG(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(n){const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,seed=0){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return(hash(i+seed*57.31)*(1-u)+hash(i+1+seed*57.31)*u)*2-1}
const HAS_FILTER=(()=>{try{const c=mk(2,2).getContext('2d');c.filter='blur(2px)';return c.filter==='blur(2px)'}catch(e){return false}})();

/* ===== gouache painter ===== */
let R=RNG(1);
const rr=(a,b)=>a+(b-a)*R();
function jit(c,a=14){const v=(R()-.5)*a;return[clamp(c[0]+v+(R()-.5)*a*.7,0,255),clamp(c[1]+v+(R()-.5)*a*.7,0,255),clamp(c[2]+v+(R()-.5)*a*.7,0,255)]}
function dab(c,x,y,rx,ry,a,col,al=1,n=7,j=.5){const cs=Math.cos(a),sn=Math.sin(a);c.globalAlpha=al;c.fillStyle=css(col);c.beginPath();
  for(let i=0;i<n;i++){const t=i/n*TAU,k=1-j*.5+R()*j,px=Math.cos(t)*rx*k,py=Math.sin(t)*ry*k,qx=x+px*cs-py*sn,qy=y+px*sn+py*cs;i?c.lineTo(qx,qy):c.moveTo(qx,qy)}
  c.closePath();c.fill();c.globalAlpha=1}
function soft(c,x,y,r,col,al,sy=1){c.save();c.translate(x,y);c.scale(1,sy);const gr=c.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,css(col,al));gr.addColorStop(.5,css(col,al*.45));gr.addColorStop(1,css(col,0));c.fillStyle=gr;c.fillRect(-r,-r,r*2,r*2);c.restore()}
function band(c,w,y0,y1,col,al){const gr=c.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,css(col,0));gr.addColorStop(.5,css(col,al));gr.addColorStop(1,css(col,0));c.fillStyle=gr;c.fillRect(0,y0,w,y1-y0)}
function vgrad(c,w,y0,y1,stops){const gr=c.createLinearGradient(0,y0,0,y1);for(const s of stops)gr.addColorStop(s[0],css(s[1],s[2]==null?1:s[2]));c.fillStyle=gr;c.fillRect(0,y0,w,y1-y0)}
function gradAt(stops,t){for(let i=0;i<stops.length-1;i++)if(t<=stops[i+1][0])return mix(stops[i][1],stops[i+1][1],clamp((t-stops[i][0])/(stops[i+1][0]-stops[i][0])));return stops[stops.length-1][1]}
function brushSky(c,w,y0,y1,stops,n,al=.4){for(let i=0;i<n;i++){const y=rr(y0,y1),t=(y-y0)/(y1-y0);dab(c,rr(-50,w+50),y,rr(50,190),rr(5,15),rr(-.06,.06),jit(gradAt(stops,t),9),al,9,.4)}}
function clump(c,x,y,r,p,dens=1,ld=-1){const n=Math.ceil(24*dens*Math.max(1,r/24)),s=Math.max(2,r*.2);
  for(let i=0;i<n;i++){const a=R()*TAU,q=Math.sqrt(R())*r;dab(c,x+Math.cos(a)*q,y+Math.sin(a)*q*.85,s*rr(.7,1.4),s*rr(.4,.8),R()*TAU,jit(p.d,12))}
  for(let i=0;i<n*.8;i++){const a=R()*TAU,q=Math.sqrt(R())*r*.8;dab(c,x+ld*r*.15+Math.cos(a)*q,y-r*.2+Math.sin(a)*q*.8,s*rr(.6,1.2),s*rr(.35,.7),R()*TAU,jit(p.m,14))}
  for(let i=0;i<n*.5;i++){const a=R()*TAU,q=Math.sqrt(R())*r*.55;dab(c,x+ld*r*.3+Math.cos(a)*q,y-r*.38+Math.sin(a)*q*.7,s*rr(.5,1),s*rr(.3,.6),R()*TAU,jit(p.l,14))}
  for(let i=0;i<n*.2;i++){const a=R()*TAU,q=Math.sqrt(R())*r*.35;dab(c,x+ld*r*.42+Math.cos(a)*q,y-r*.52+Math.sin(a)*q*.6,s*rr(.4,.8),s*rr(.25,.5),R()*TAU,jit(p.h,10))}}
const GREENS=[{d:[36,64,58],m:[60,102,70],l:[112,150,80],h:[178,198,108]},{d:[48,76,48],m:[86,122,58],l:[140,168,74],h:[206,214,122]},{d:[30,58,64],m:[48,90,86],l:[88,132,106],h:[146,180,134]},{d:[44,70,40],m:[74,108,50],l:[126,152,62],h:[190,200,96]}];
function gpal(haze,amt,mode,dark=0){return GREENS.map(g=>{const o={};for(const k in g){let v=g[k];if(mode===1){if(k==='l')v=mix(v,[226,200,92],.28);if(k==='h')v=mix(v,[255,238,150],.5);if(k==='m')v=mix(v,[120,140,60],.15)}else if(mode===0){v=mix(v,[44,82,104],.42);if(k==='h')v=mix(v,[226,196,160],.3)}else if(mode===2){if(k==='l')v=mix(v,[200,200,96],.2);if(k==='h')v=mix(v,[250,240,160],.4)}
  if(dark)v=mix(v,[14,28,32],dark);o[k]=mix(v,haze,amt)}return o})}
const TRUNK=[[92,78,66],[54,48,48],[156,134,104]];
function tpal(haze,amt,mode,dark=0){return TRUNK.map(v=>{if(mode===0)v=mix(v,[56,84,100],.35);if(dark)v=mix(v,[14,24,30],dark);return mix(v,haze,amt)})}
function tree(c,x,y,h,pals,tk,o={}){const p=pals[(R()*pals.length)|0],tw=h*rr(.035,.05)*(o.thick||1),lean=rr(-.08,.08)*h,top=h*rr(.6,.72),pts=[];
  for(let i=0;i<=8;i++){const t=i/8;pts.push([x+lean*t*t+Math.sin(t*5+h)*h*.012,y-top*t,tw*(1-t*.7)])}
  c.fillStyle=css(tk[0]);c.beginPath();c.moveTo(pts[0][0]-pts[0][2]*1.7,y+4);for(const q of pts)c.lineTo(q[0]-q[2],q[1]);for(let i=8;i>=0;i--)c.lineTo(pts[i][0]+pts[i][2],pts[i][1]);c.lineTo(pts[0][0]+pts[0][2]*1.6,y+4);c.closePath();c.fill();
  for(let i=0;i<h*.45;i++){const t=R(),k=Math.min(7,(t*8)|0),q=pts[k],u=R()*2-1;dab(c,q[0]+u*q[2]*.75,q[1]-R()*top/8,Math.max(1,q[2]*.16),top*.03,rr(-.15,.15),jit(u>-.1?tk[1]:tk[2],10),.75)}
  const cx=x+lean*.8,cy=y-h*.74,rx=h*rr(.26,.36)*(o.wide||1),ry=h*rr(.2,.28);
  c.strokeStyle=css(tk[1]);c.lineCap='round';
  for(let i=0;i<5;i++){const t=rr(.45,.95),q=pts[Math.min(8,(t*8)|0)],ex=cx+rr(-1,1)*rx*.8,ey=cy+rr(-.6,.5)*ry;c.lineWidth=Math.max(1,tw*rr(.25,.45));c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo((q[0]+ex)/2+rr(-10,10),(q[1]+ey)/2+h*.04,ex,ey);c.stroke()}
  const n=o.n||Math.round(rr(11,17)),cl=[];for(let i=0;i<n;i++){const a=R()*TAU,q=Math.sqrt(R());cl.push([cx+Math.cos(a)*q*rx,cy+Math.sin(a)*q*ry,h*rr(.07,.13)])}
  cl.sort((a,b)=>b[1]-a[1]);for(const k of cl)clump(c,k[0],k[1],k[2],p,o.dens||1)}
function conifer(c,x,y,h,pals,tk){const p=pals[2],tw=h*.022;c.fillStyle=css(tk[0]);c.beginPath();c.moveTo(x-tw,y+3);c.lineTo(x-tw*.2,y-h);c.lineTo(x+tw*.2,y-h);c.lineTo(x+tw,y+3);c.fill();
  for(let i=0;i<h*.12;i++)dab(c,x+rr(.1,.8)*tw,y-R()*h*.4,Math.max(1,tw*.2),h*.02,0,jit(tk[1],8),.8);
  const tiers=Math.round(h/22),s=Math.max(2.2,h*.015);
  for(let i=0;i<tiers;i++){const t=i/tiers,ty=y-h*(.26+.74*t),wd=h*.2*(1-t*.86)+4;
    for(let k=0;k<wd*1.3;k++){const u=R()*2-1,px=x+u*wd,py=ty+Math.abs(u)*wd*.4+rr(-3,6);const q=R();const col=q<.38?p.d:(u<.1&&q>.72?p.l:(u<-.3&&q>.9?p.h:p.m));dab(c,px,py,s*rr(1,1.9),s*rr(.4,.7),u*.55+rr(-.2,.2),jit(col,12))}}}
function ridge(c,w,y,amp,size,pals,seed,fill){const p=pals[seed%pals.length];c.fillStyle=css(p.d);c.beginPath();c.moveTo(-20,y+fill);for(let x=-20;x<=w+20;x+=10)c.lineTo(x,y+vnoise(x*.004,seed)*amp+vnoise(x*.02,seed+3)*amp*.3);c.lineTo(w+20,y+fill);c.fill();
  for(let x=-20;x<w+20;x+=size*.75){const yy=y+vnoise(x*.004,seed)*amp+vnoise(x*.02,seed+3)*amp*.3;clump(c,x+rr(-3,3),yy+rr(-2,4),size*rr(.75,1.35),pals[(R()*pals.length)|0],.55)}}
function mountain(c,w,y,amp,col,seed,fill){c.fillStyle=css(col);c.beginPath();c.moveTo(-20,y+fill);for(let x=-20;x<=w+20;x+=8)c.lineTo(x,y-Math.abs(vnoise(x*.0022,seed))*amp-vnoise(x*.011,seed+5)*amp*.18);c.lineTo(w+20,y+fill);c.fill();
  for(let i=0;i<220;i++){const x=rr(0,w),yy=y-Math.abs(vnoise(x*.0022,seed))*amp*R()+rr(0,fill*.5);dab(c,x,yy,rr(14,50),rr(3,8),rr(-.4,.1),jit(col,12),.5)}}
function grass(c,w,y0,y1,p,n,flw){for(let i=0;i<n;i++){const t=Math.pow(R(),.8),y=lerp(y0,y1,t),s=3+t*9,q=R();dab(c,rr(-10,w+10),y,s*rr(.25,.45),s*rr(1,2.2),rr(-.45,.45),jit(q<.4?p.d:q<.8?p.m:q<.96?p.l:p.h,14))}
  if(flw)for(let i=0;i<flw;i++){const t=R(),y=lerp(y0+6,y1,t),x=rr(0,w),s=1.3+t*2.6,col=[[250,246,232],[250,222,120],[236,170,190],[176,170,230]][(R()*4)|0];for(let k=0;k<1+R()*4;k++)dab(c,x+rr(-14,14)*(1+t),y+rr(-6,6),s*rr(.8,1.3),s*rr(.7,1.1),R()*3,jit(col,8),1,6,.3)}}
function frond(c,x,y,len,ang,p,s){for(let i=0;i<14;i++){const t=i/14,a=ang+t*t*(ang>-1.57?1:-1)*.9,px=x+Math.cos(ang)*len*t+Math.cos(a)*len*t*.2,py=y+Math.sin(ang)*len*t+t*t*len*.35;const L=s*(1-t*.6);
  dab(c,px-Math.sin(a)*L,py+Math.cos(a)*L*.4,L*1.1,L*.32,a+1.2,jit(R()<.5?p.d:p.m,10));dab(c,px+Math.sin(a)*L,py-Math.cos(a)*L*.4,L*1.1,L*.32,a-1.2,jit(R()<.6?p.m:p.l,10))}}
function fernBush(c,x,y,sz,p){const n=7+(R()*5|0);for(let i=0;i<n;i++)frond(c,x+rr(-6,6),y,sz*rr(.7,1.2),-1.57+rr(-1.25,1.25),p,sz*.11)}
function rock(c,x,y,rw,rh,mode,gp){const base=mode===0?[92,104,110]:[132,128,112];dab(c,x,y,rw,rh,0,jit(mix(base,[30,40,48],.45),8),1,9,.3);dab(c,x-rw*.12,y-rh*.18,rw*.8,rh*.7,0,jit(base,8),1,9,.3);dab(c,x-rw*.3,y-rh*.42,rw*.45,rh*.3,-.2,jit(mix(base,[230,220,190],.35),8),1,8,.3);
  for(let i=0;i<rw*.8;i++)dab(c,x+rr(-.8,.6)*rw,y-rh*rr(.45,.95)*Math.sqrt(1-Math.pow(rr(-.8,.8),2)),rr(3,7),rr(2,4),rr(-.5,.5),jit(R()<.5?gp.m:gp.l,12))}
let NOISE_PAT=null;
function grainOver(c,w,h,al=.05){if(!NOISE_PAT){const n=mk(256,256),x=n.getContext('2d'),d=x.createImageData(256,256),r=RNG(99);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);NOISE_PAT=n}
  c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=al;c.fillStyle=c.createPattern(NOISE_PAT,'repeat');c.fillRect(0,0,w,h);
  // long dry-brush streaks (paper tooth)
  const r=RNG(5);c.globalAlpha=.035;for(let i=0;i<260;i++){c.fillStyle=r()<.5?'#fff':'#123';c.fillRect(r()*w,r()*h,60+r()*240,1+r()*2)}c.restore()}
function blurInto(src,px){if(!HAS_FILTER)return src;const o=mk(src.width,src.height),x=o.getContext('2d');x.filter=`blur(${px}px)`;x.drawImage(src,0,0);return o}

/* ===== BG A : misty valley (mode 0 dawn / 1 golden) ===== */
function paintA(mode){R=RNG(4242);const w=1600,h=mode?1000:1300,gy=mode?790:1090,hy=gy-430;
  const haze=mode?[255,236,188]:[158,186,192];
  const sky=mode?[[0,[112,166,204]],[.5,[190,214,200]],[.85,[255,232,172]],[1,[255,240,200]]]:[[0,[58,90,118]],[.45,[112,146,160]],[.8,[214,192,166]],[1,[240,206,160]]];
  const L0=mk(w,h),a=L0.getContext('2d');
  vgrad(a,w,0,hy+80,sky.map(s=>[s[0],s[1]]));brushSky(a,w,0,hy+60,sky,520,.42);
  soft(a,210,hy-10,620,mode?[255,246,206]:[255,222,170],mode?.9:.7,.7);
  // dawn stratus streaks
  for(let i=0;i<46;i++){const y=hy-rr(40,330),x=rr(-100,1500);const cc=mode?[255,244,214]:mix([246,198,170],[150,170,186],clamp((hy-y)/380));for(let k=0;k<5;k++)dab(a,x+rr(-90,90),y+rr(-5,5),rr(60,170),rr(3,8),rr(-.04,.02),jit(cc,8),.5,9,.4)}
  mountain(a,w,hy+10,150,mix(haze,[70,104,128],mode?.32:.42),7,600);band(a,w,hy-60,hy+60,haze,.5);
  mountain(a,w,hy+50,100,mix(haze,[52,92,104],mode?.42:.52),19,600);band(a,w,hy-10,hy+110,haze,.55);
  ridge(a,w,hy+70,16,9,gpal(haze,.66,mode),3,600);band(a,w,hy+60,hy+140,haze,.55);
  ridge(a,w,hy+125,18,14,gpal(haze,.5,mode),5,600);band(a,w,hy+120,hy+210,haze,.5);
  ridge(a,w,hy+190,20,22,gpal(haze,.36,mode),8,600);band(a,w,hy+190,hy+300,haze,.45);
  for(let i=0;i<16;i++)soft(a,rr(0,w),hy+rr(90,260),rr(120,260),haze,.3,.35);
  grainOver(a,w,h);
  // L1 mid trees
  const L1=mk(w,h),b=L1.getContext('2d'),tp=gpal(haze,mode?.2:.14,mode),tk=tpal(haze,.22,mode),ts=[];
  for(let i=0;i<19;i++)ts.push([i*92-40+rr(-36,36),gy-rr(8,58),rr(390,650),R()]);
  ts.sort((p,q)=>p[1]-q[1]);for(const t of ts){if(t[3]<.36)conifer(b,t[0],t[1],t[2]*1.08,tp,tk);else tree(b,t[0],t[1],t[2],tp,tk)}
  band(b,w,gy-150,gy+30,haze,.5);b.globalCompositeOperation='source-atop';soft(b,900,gy-230,500,haze,.7,.8);soft(b,300,gy-200,500,haze,.4,.7);b.globalCompositeOperation='source-over';
  grainOver(b,w,h);
  // L2 ground
  const L2=mk(w,h),g2=L2.getContext('2d'),gp=gpal(haze,.08,mode)[1],gp2=gpal(haze,.04,mode);
  const gcol=mode?[[0,[150,176,96]],[.3,[104,146,70]],[1,[52,90,52]]]:[[0,[104,138,118]],[.3,[72,112,92]],[1,[34,66,62]]];
  g2.beginPath();g2.moveTo(0,h);for(let x=0;x<=w;x+=20)g2.lineTo(x,gy-26+vnoise(x*.006,31)*10);g2.lineTo(w,h);g2.closePath();g2.save();g2.clip();vgrad(g2,w,gy-40,h,gcol);
  for(let i=0;i<300;i++){const y=rr(gy-20,h);dab(g2,rr(0,w),y,rr(30,110),rr(4,10),rr(-.08,.08),jit(gradAt(gcol,(y-gy+40)/(h-gy+40)),14),.6)}
  g2.restore();
  // bare earth where the giant kneels
  for(let i=0;i<70;i++)dab(g2,rr(700,1150),gy+rr(-8,26),rr(14,50),rr(3,7),rr(-.1,.1),jit(mode?[150,128,88]:[84,92,88],10),.55);
  grass(g2,w,gy-24,gy+60,gp,2600,mode?260:150);
  for(let i=0;i<5;i++)rock(g2,[150,420,1260,1480,640][i]+rr(-20,20),gy+rr(20,70),rr(26,60),rr(16,30),mode,gp);
  rock(g2,764,gy+38,46,25,mode,gp);
  for(const sx of[-30,210,1420,1600]){R()<.5?tree(g2,sx+rr(-20,20),gy+rr(60,110),rr(560,700),gp2,tpal(haze,.08,mode),{thick:1.2}):conifer(g2,sx,gy+rr(60,110),rr(640,760),gp2,tpal(haze,.08,mode))}
  for(let i=0;i<9;i++){const bx=[60,300,470,1180,1330,1540,560,1080,880][i];clump(g2,bx+rr(-20,20),gy+rr(40,90),rr(26,48),gp2[i%4],1)}
  grass(g2,w,gy+50,h+10,gp,3600,mode?340:200);rock(g2,764,gy+38,46,25,mode,gp);grass(g2,w,gy+44,gy+70,gp,160,6);
  for(let i=0;i<14;i++)fernBush(g2,rr(0,w),gy+rr(110,200),rr(36,64),gp2[i%4]);
  grainOver(g2,w,h);
  // L3 foreground frame (100px top margin)
  const L3=mk(w,h+100),f=L3.getContext('2d'),fp=gpal(haze,0,mode,.5),ft=tpal(haze,0,mode,.55),H3=h+100;
  function bigTrunk(x,wd,lean){const e=(y,sd)=>vnoise(y*.012,sd)*wd*.09+vnoise(y*.05,sd+1)*wd*.03;f.fillStyle=css(ft[0]);f.beginPath();for(let y=H3;y>=-10;y-=20){const t=1-y/H3;f.lineTo(x-wd*(.5+.5*Math.pow(1-t,5))+lean*t+e(y,x),y)}for(let y=-10;y<=H3;y+=20){const t=1-y/H3;f.lineTo(x+wd*(.46+.6*Math.pow(1-t,5))+lean*t+e(y,x+9),y)}f.fill();
    f.save();f.clip();for(let i=0;i<520;i++){const t=R(),u=R()*2-1;dab(f,x+lean*t+u*wd*.5,(1-t)*H3,wd*rr(.02,.05),rr(20,60),rr(-.1,.1)+lean*.0006,jit(u<-.35?mix(ft[2],ft[0],.5):u>.2?mix(ft[1],[8,14,20],.4):ft[1],8),.8)}
    for(let i=0;i<90;i++)dab(f,x+lean*.2+rr(-.6,.0)*wd,H3*rr(.3,1),rr(4,10),rr(3,6),R(),jit(R()<.5?fp[1].m:fp[1].l,10));f.restore();
    for(let i=0;i<3;i++){const y0=rr(.25,.6)*H3,dir=x<800?1:-1;f.strokeStyle=css(ft[1]);f.lineWidth=wd*rr(.08,.14);f.lineCap='round';f.beginPath();f.moveTo(x+lean*(1-y0/H3),y0);const ex=x+dir*rr(160,330),ey=y0-rr(80,200);f.quadraticCurveTo(x+dir*90,y0-20,ex,ey);f.stroke();for(let k=0;k<5;k++)clump(f,ex+rr(-70,70),ey+rr(-40,40),rr(26,46),fp[k%4],1,dir>0?-1:1)}}
  bigTrunk(30,150,36);bigTrunk(1590,100,-46);
  for(let i=0;i<34;i++){const x=rr(-40,560),y=rr(-20,210)-x*.1;clump(f,x,y+100,rr(30,58),fp[i%4],1)}
  for(let i=0;i<26;i++){const x=rr(1130,1660),y=rr(-30,170)-(1600-x)*.14;clump(f,x,y+100,rr(28,52),fp[(i+1)%4],1)}
  for(let i=0;i<22;i++)fernBush(f,rr(-20,w+20),H3+rr(-10,40),rr(70,120),fp[i%4]);
  grass(f,w,H3-70,H3+10,fp[1],900,0);
  grainOver(f,w,H3);
  return{L0,L1,L2,L3,gy,h}}

/* ===== BG B : soft-focus forest for close-ups ===== */
function paintB(){R=RNG(77);const w=1800,h=1100,s=mk(w,h),a=s.getContext('2d');
  vgrad(a,w,0,h,[[0,[92,128,128]],[.5,[70,108,104]],[1,[40,72,70]]]);
  soft(a,260,260,820,[232,224,184],.75);soft(a,120,120,420,[255,238,196],.6);
  for(let i=0;i<9;i++){const x=rr(300,w),wd=rr(40,120);a.fillStyle=css(jit([46,70,74],10),.75);a.fillRect(x,0,wd,h);a.fillStyle=css([120,150,130],.25);a.fillRect(x,0,wd*.25,h)}
  const gp=gpal([150,180,170],.25,0);for(let i=0;i<70;i++)clump(a,rr(0,w),rr(0,h),rr(60,130),gp[i%4],.5);
  for(let i=0;i<14;i++)soft(a,rr(0,w),rr(0,h),rr(150,340),[190,212,196],.3);
  const B0=blurInto(s,14);
  const s2=mk(w,h),b=s2.getContext('2d'),fp=gpal([0,0,0],0,0,.45);
  for(let i=0;i<40;i++){const x=R()<.5?rr(-60,380):rr(w-420,w+60),y=R()<.6?rr(-40,330):rr(h-260,h+40);for(let k=0;k<5;k++)dab(b,x+rr(-70,70),y+rr(-50,50),rr(40,80),rr(16,30),R()*3,jit(R()<.6?fp[k%4].d:fp[k%4].m,10),1,9,.3)}
  return{B0,B1:blurInto(s2,9)}}

/* ===== BG C : low angle under the canopy ===== */
function paintC(){R=RNG(909);const w=1600,h=1500,gy=1380,haze=[208,226,172];
  const C0=mk(w,h),a=C0.getContext('2d');
  vgrad(a,w,0,h,[[0,[255,246,204]],[.18,[216,228,160]],[.45,[132,178,128]],[.75,[86,134,104]],[1,[52,92,80]]]);
  for(let i=0;i<260;i++){const y=rr(0,h);dab(a,rr(0,w),y,rr(60,200),rr(14,40),rr(-.3,.3),jit(gradAt([[0,[250,242,196]],[.18,[210,226,160]],[.45,[126,172,124]],[.75,[84,130,102]],[1,[52,92,80]]],y/h),12),.4,9,.4)}
  soft(a,640,160,700,[255,250,214],.95,.75);
  const dp=gpal(haze,.6,2);for(let i=0;i<110;i++)clump(a,rr(-40,w+40),rr(360,1260),rr(40,95),dp[i%4],.45);
  band(a,w,700,1300,haze,.3);
  const fp=gpal(haze,.44,2),ft=tpal(haze,.5,2),fx=[40,190,300,470,640,860,1090,1250,1490];
  for(let i=0;i<fx.length;i++){const x=fx[i]+rr(-30,30),wd=rr(13,36),lean=(x-760)*.07+rr(-20,20),cv=rr(-30,30);a.fillStyle=css(jit(ft[0],8));a.beginPath();
    for(let y=gy-70;y>=-10;y-=40){const t=1-y/(gy-70);a.lineTo(x-wd*(1-t*.5)-lean*t+Math.sin(t*3)*cv,y)}for(let y=-10;y<=gy-70;y+=40){const t=1-y/(gy-70);a.lineTo(x+wd*(1-t*.5)-lean*t+Math.sin(t*3)*cv,y)}a.fill();
    for(let k=0;k<60;k++){const t=R();dab(a,x-lean*t+Math.sin(t*3)*cv+rr(-.5,.6)*wd*(1-t*.5),lerp(gy-70,0,t),wd*.14,rr(14,34),0,jit(R()<.5?ft[1]:ft[2],8),.5)}
    for(let k=0;k<4;k++){const t=rr(.3,.75),bx=x-lean*t+Math.sin(t*3)*cv,by=lerp(gy-70,0,t),dir=R()<.5?-1:1,ex=bx+dir*rr(60,170),ey=by-rr(30,120);a.strokeStyle=css(ft[1],.8);a.lineWidth=wd*.25;a.lineCap='round';a.beginPath();a.moveTo(bx,by);a.quadraticCurveTo(bx+dir*40,by-10,ex,ey);a.stroke();for(let q=0;q<4;q++)clump(a,ex+rr(-50,50),ey+rr(-30,30),rr(22,44),fp[q],.7)}}
  const inGap=(x,y)=>{const dx=(x-640)/360,dy=(y-150)/200;return dx*dx+dy*dy+vnoise(x*.01+y*.013,4)*.25};
  const cp=gpal(haze,.18,2),cb=gpal([240,236,150],.4,2);
  for(let i=0;i<760;i++){const x=rr(-40,w+40),y=Math.pow(R(),1.4)*680-30,gq=inGap(x,y);if(gq<1)continue;const rim=gq<1.6;clump(a,x,y,rr(26,60)*(1-y/1400),rim?cb[i%4]:cp[i%4],.7,x<640?1:-1)}
  for(let i=0;i<60;i++){const an=R()*TAU;const x=640+Math.cos(an)*rr(330,400),y=150+Math.sin(an)*rr(180,230);if(y>-20)clump(a,x,y,rr(14,28),cb[i%4],.8)}
  band(a,w,gy-330,gy+20,haze,.5);ridge(a,w,gy-120,16,26,gpal(haze,.42,2),4,300);band(a,w,gy-220,gy-20,haze,.4);
  for(let i=0;i<12;i++)soft(a,rr(0,w),rr(500,gy-100),rr(160,320),haze,.2);
  grainOver(a,w,h,.05);
  const C1=mk(w,h),b=C1.getContext('2d'),mp=gpal(haze,.1,2),mt=tpal(haze,.12,2),sp=gpal(haze,.24,2),st=tpal(haze,.26,2);
  for(const q of[[560,gy-60,560],[1030,gy-64,640],[820,gy-74,470],[1340,gy-66,520],[230,gy-66,500]])tree(b,q[0],q[1],q[2],sp,st,{dens:.9});
  for(let i=0;i<22;i++)clump(b,rr(0,w),gy-rr(50,96),rr(26,50),sp[i%4],.9);
  function trunk(x,wd,lean,pal,tkc){const e=(y,sd)=>vnoise(y*.011,sd)*wd*.12+vnoise(y*.05,sd+1)*wd*.04;b.fillStyle=css(tkc[0]);b.beginPath();
    for(let y=gy+10;y>=-20;y-=20){const t=1-y/gy;b.lineTo(x-wd*(.45+.9*Math.pow(1-t,6))-lean*t*t+e(y,x),y)}for(let y=-20;y<=gy+10;y+=20){const t=1-y/gy;b.lineTo(x+wd*(.42+1.0*Math.pow(1-t,6))-lean*t*t+e(y,x+7),y)}b.fill();
    b.save();b.clip();for(let i=0;i<wd*9;i++){const t=R(),u=R()*2-1;dab(b,x-lean*t*t+u*wd*.5*(1+.8*Math.pow(1-t,6)),lerp(gy,0,t),wd*rr(.03,.07),rr(18,50),rr(-.07,.07),jit(u<-.3?tkc[2]:u>.25?mix(tkc[1],[20,26,30],.35):tkc[1],9),.8)}
    for(let i=0;i<wd*2.4;i++)dab(b,x-lean*.1+rr(-1.2,.4)*wd,gy-R()*R()*520,rr(4,11),rr(3,6),R(),jit(R()<.5?pal.m:pal.l,12));b.restore();
    // climbing vine
    b.strokeStyle=css(pal.d);b.lineWidth=2.4;b.beginPath();let vx=x-wd*.2;for(let y=gy-20;y>300;y-=30){vx=x-lean*Math.pow(1-y/gy,2)+Math.sin(y*.02+x)*wd*.35;b.lineTo(vx,y);if(R()<.7)dab(b,vx+rr(-9,9),y+rr(-6,6),rr(5,9),rr(3,5),R()*3,jit(R()<.5?pal.m:pal.l,12))}b.stroke();
    for(let i=0;i<5;i++){const y=rr(180,1040),t=1-y/gy,dir=(i%2?1:-1)*(x<800?1:-1),bx=x-lean*t*t,ex=bx+dir*rr(110,260),ey=y-rr(40,130);b.strokeStyle=css(tkc[1]);b.lineWidth=wd*rr(.1,.2);b.lineCap='round';b.beginPath();b.moveTo(bx,y);b.quadraticCurveTo(bx+dir*70,y-6,ex,ey);b.stroke();
      for(let k=0;k<6;k++)clump(b,ex+rr(-80,60),ey+rr(-46,40),rr(30,56),pal,.95,-1)}}
  for(const t of[[100,66,46],[345,40,22],[1200,54,-30],[1445,78,-52]])trunk(t[0],t[1],t[2],mp[(R()*4)|0],mt);
  const gcol=[[0,[154,182,100]],[.35,[100,144,70]],[1,[46,84,54]]];b.save();b.beginPath();b.moveTo(0,h);for(let x=0;x<=w;x+=20)b.lineTo(x,gy-50+vnoise(x*.005,12)*12);b.lineTo(w,h);b.clip();vgrad(b,w,gy-70,h,gcol);
  for(let i=0;i<200;i++){const y=rr(gy-50,h);dab(b,rr(0,w),y,rr(30,120),rr(4,10),0,jit(gradAt(gcol,(y-gy+70)/(h-gy+70)),14),.6)}b.restore();
  for(let i=0;i<60;i++)dab(b,rr(520,1250),gy+rr(-12,22),rr(16,54),rr(3,7),0,jit([146,126,88],10),.5);
  grass(b,w,gy-52,gy+40,mp[1],3000,220);for(let i=0;i<4;i++)rock(b,[260,470,1300,1090][i],gy+rr(0,40),rr(30,56),rr(18,30),1,mp[1]);
  for(let i=0;i<10;i++)fernBush(b,rr(0,w),gy+rr(-20,40),rr(30,54),mp[i%4]);
  grass(b,w,gy+30,h,mp[1],2600,200);grainOver(b,w,h,.05);
  const C1b=mk(w,170),s1=C1b.getContext('2d');grass(s1,w,40,160,mp[1],1500,90);for(let i=0;i<7;i++)fernBush(s1,rr(0,w),rr(120,170),rr(28,46),mp[i%4]);
  const C2=mk(w,h+200),f=C2.getContext('2d'),dk=gpal(haze,0,2,.5);
  for(let i=0;i<26;i++)fernBush(f,rr(-20,w+20),h+200+rr(-30,30),rr(90,150),dk[i%4]);grass(f,w,h+110,h+210,dk[1],1200,0);
  for(let i=0;i<30;i++){const x=rr(1150,1680);clump(f,x,rr(60,260)-(1600-x)*.1,rr(34,64),dk[i%4],1)}
  for(let i=0;i<14;i++){const x=rr(-60,230);clump(f,x,rr(40,200)-x*.2,rr(30,56),dk[i%4],1,1)}
  grainOver(f,w,h+200,.05);return{C0,C1,C1b,C2,gy,h}}

/* ===== BG D : aerial canopy ===== */
function paintD(){R=RNG(321);const w=1700,h=1000,hy=250,haze=[255,238,190],cx=870,cy=668;
  const D0=mk(w,h),D1=mk(w,h),a=D0.getContext('2d'),b=D1.getContext('2d');
  const sky=[[0,[124,176,208]],[.55,[214,226,200]],[1,[255,236,176]]];vgrad(a,w,0,hy+30,sky);brushSky(a,w,0,hy+10,sky,300,.4);
  soft(a,430,hy-40,560,[255,250,214],.95,.8);
  for(let i=0;i<30;i++){const y=rr(30,hy-40),x=rr(0,w);for(let k=0;k<5;k++)dab(a,x+rr(-90,90),y+rr(-5,5),rr(60,160),rr(3,8),-.03,jit([255,246,218],8),.5,9,.4)}
  mountain(a,w,hy,120,mix(haze,[84,124,150],.4),41,300);band(a,w,hy-60,hy+50,haze,.6);mountain(a,w,hy+22,70,mix(haze,[70,116,124],.48),45,300);band(a,w,hy-20,hy+70,haze,.6);
  let y=hy+30,row=0;const gcl=(x,yy)=>{const dx=(x-cx)/250,dy=(yy-cy)/84;return dx*dx+dy*dy};
  a.fillStyle=css(mix(haze,[60,100,70],.5));a.fillRect(0,hy+30,w,h);
  const drawClear=()=>{for(let i=0;i<420;i++){const an=R()*TAU,q=Math.sqrt(R());dab(a,cx+Math.cos(an)*q*270,cy+Math.sin(an)*q*92,rr(12,40),rr(3,8),0,jit(R()<.3?[176,156,104]:R()<.5?[150,178,92]:[122,158,80],12),.9)}
    for(let i=0;i<500;i++){const an=R()*TAU,q=Math.sqrt(R());dab(a,cx+Math.cos(an)*q*260,cy+Math.sin(an)*q*88,rr(1,2.5),rr(3,7),rr(-.3,.3),jit(R()<.5?[96,140,70]:[190,206,110],12))}};
  let cleared=false;
  while(y<h+140){const t=(y-hy-30)/(h-hy-30),s=9+(y-hy-30)*.2,hz=Math.pow(1-clamp(t),1.5)*.76,pal=gpal(haze,hz,1),tk=tpal(haze,hz,1);
    if(!cleared&&y>cy-110){drawClear();cleared=true}
    const c=y>cy+20?b:a;
    for(let x=-s+((row%2)*s*.8);x<w+s;x+=s*1.55){const px=x+rr(-.35,.35)*s,py=y+rr(-.25,.25)*s;if(c===a&&gcl(px,py+s*.3)<1.05)continue;if(c===b&&gcl(px,py-s*.8)<.8)continue;
      if(s>20){c.fillStyle=css(mix(pal[0].d,[16,34,36],.5),.92);c.beginPath();c.ellipse(px+s*.2,py+s*.42,s*.78,s*.34,0,0,TAU);c.fill()}
      if(R()<.14){conifer(c,px,py+s*.7,s*rr(2.4,3.2),pal,tk);continue}
      const pp=pal[(R()*4)|0],m=s>26?5:3;for(let k=0;k<m;k++)clump(c,px+rr(-.55,.55)*s,py-rr(-.1,.35)*s,s*rr(.45,.62),pp,.8);clump(c,px-s*.08,py-s*.5,s*rr(.5,.62),pp,.9)}
    if(row%3===2&&t<.75){band(a,w,y-s*1.5,y+s*2.2,haze,.3*(1-t));for(let i=0;i<4;i++)soft(a,rr(0,w),y,rr(100,260),haze,.34*(1-t),.3)}
    y+=s*.6;row++}
  grainOver(a,w,h,.05);grainOver(b,w,h,.05);return{D0,D1,cx,cy}}

/* ===== BG E : golden sky ===== */
function cumulus(c,x,y,w,h,p){const tw=Math.ceil(w*1.4+120),th=Math.ceil(h*1.7+120),tc=mk(tw,th),t=tc.getContext('2d'),ox=tw/2,oy=th-60,pf=[];
  const dome=u=>Math.pow(Math.max(0,1-u*u),.6)*(.75+.25*vnoise(u*2.2,x*.01));
  // solid body
  for(let i=0;i<w/2.2;i++){const u=rr(-1,1),v=R(),r=h*rr(.13,.24);dab(t,ox+u*w*.46,oy-v*h*.72*dome(u),r*1.1,r,0,jit(mix(p.s,p.m,.25+v*.6),4),1,16,.12)}
  // billows, far (top) to near (bottom)
  for(let i=0;i<w/5;i++){const u=rr(-1,1),v=Math.pow(R(),.7);pf.push([ox+u*w*.47,oy-v*h*.78*dome(u)-h*.04,h*rr(.11,.24)*(.6+.5*dome(u))])}
  pf.sort((a,b)=>a[1]-b[1]);
  for(const q of pf){dab(t,q[0]+q[2]*.14,q[1]+q[2]*.2,q[2]*1.04,q[2]*.96,0,jit(p.s,4),1,18,.1);dab(t,q[0]-q[2]*.06,q[1]-q[2]*.08,q[2]*.96,q[2]*.86,0,jit(p.m,4),1,18,.1);
    if(q[1]<oy-h*.16)dab(t,q[0]-q[2]*.24,q[1]-q[2]*.28,q[2]*.66,q[2]*.54,rr(-.3,.3),jit(p.l,3),1,16,.14);
    if(q[1]<oy-h*.4&&R()<.4)dab(t,q[0]-q[2]*.34,q[1]-q[2]*.4,q[2]*.32,q[2]*.24,rr(-.3,.3),[255,255,250],1,12,.2)}
  for(let i=0;i<w/7;i++)dab(t,ox+rr(-.6,.6)*w,oy+rr(-10,6),rr(20,80),rr(4,9),0,jit(mix(p.s,p.m,R()*.5),6),.7,10,.3);
  t.globalCompositeOperation='destination-out';const gr=t.createLinearGradient(0,oy-4,0,oy+22);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');t.fillStyle=gr;t.fillRect(0,oy-4,tw,th);
  c.drawImage(blurInto(tc,1.4),x-ox,y-oy)}
function paintE(){R=RNG(606);const w=1600,h=2000,E0=mk(w,h),a=E0.getContext('2d');
  const sky=[[0,[74,128,190]],[.4,[130,182,214]],[.68,[226,226,196]],[.86,[255,226,160]],[1,[255,210,150]]];vgrad(a,w,0,h,sky);brushSky(a,w,0,h,sky,1100,.4);
  soft(a,300,1830,1100,[255,248,214],.95);soft(a,300,1830,420,[255,255,240],.9);
  for(let i=0;i<50;i++){const y=rr(60,900),x=rr(0,w);for(let k=0;k<6;k++)dab(a,x+rr(-120,120)+k*20,y+rr(-6,6)-k*3,rr(60,200),rr(3,8),-.12,jit([236,240,236],6),.35,9,.4)}
  const cpal=(y,nr)=>{const t=clamp(y/2000);return{s:mix(mix([146,170,206],[226,188,160],t),[120,120,150],nr?.12:0),m:mix([226,234,240],[252,228,188],t),l:mix([255,255,252],[255,248,224],t)}};
  for(let i=0;i<9;i++){const y=rr(1500,1880);cumulus(a,rr(0,w),y,rr(300,600),rr(110,220),cpal(y))}
  for(let i=0;i<7;i++){const y=rr(700,1400);cumulus(a,rr(0,w),y,rr(180,380),rr(60,130),cpal(y))}
  mountain(a,w,1990,60,[150,150,140],71,40);band(a,w,1840,2000,[255,232,180],.8);
  grainOver(a,w,h);
  const E1=mk(w,h+500),b=E1.getContext('2d');
  for(const q of[[130,2380,680,300],[1480,2220,600,270],[1520,1500,480,230],[40,1400,440,200],[1400,760,440,200],[160,620,380,170],[1570,260,320,140]])cumulus(b,q[0],q[1],q[2],q[3],cpal(q[1]/1.25,1));
  grainOver(b,w,h+500);return{E0,E1}}

/* ===== light rays & mist textures ===== */
function mkRays(w,h,ox,oy,a0,a1,n,col,seed){R=RNG(seed);const s=mk(w,h),c=s.getContext('2d');
  for(let i=0;i<n;i++){const an=lerp(a0,a1,(i+R()*.8)/n),wd=rr(.012,.05),L=Math.hypot(w,h)*1.4;c.save();c.translate(ox,oy);c.rotate(an);const gr=c.createLinearGradient(0,0,L,0);const al=rr(.25,.6);gr.addColorStop(0,css(col,al));gr.addColorStop(.6,css(col,al*.5));gr.addColorStop(1,css(col,0));c.fillStyle=gr;c.beginPath();c.moveTo(0,0);c.lineTo(L,-L*wd);c.lineTo(L,L*wd);c.fill();c.restore()}
  return blurInto(s,7)}
function mkMist(w,h,col,seed){R=RNG(seed);const s=mk(w,h),c=s.getContext('2d');for(let i=0;i<70;i++){const x=rr(0,w),y=h*.5+rr(-.14,.14)*h,r=rr(.3,.75)*h;for(const dx of[-w,0,w])soft(c,x+dx,y,r,col,rr(.12,.3),.42)}return s}
