/* ===== hand-inked cel toolkit ===== */
let g=null,M=[1,0,0,1,0,0],BOIL=0,WOB=1.1,LW=2,P=null,LOD=1,CULL=[-80,-80,1680,2180];const MS=[];
const mpush=()=>MS.push(M.slice()),mpop=()=>{M=MS.pop()};
function mtr(x,y){M[4]+=M[0]*x+M[2]*y;M[5]+=M[1]*x+M[3]*y}
function mrot(a){const c=Math.cos(a),s=Math.sin(a),A=M[0],B=M[1],C=M[2],D=M[3];M[0]=A*c+C*s;M[1]=B*c+D*s;M[2]=-A*s+C*c;M[3]=-B*s+D*c}
function msc(sx,sy=sx){M[0]*=sx;M[1]*=sx;M[2]*=sy;M[3]*=sy}
const mp=(x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]];
function build(pts,r,closed){const Pp=pts.map(p=>mp(p[0],p[1])),sc=Math.hypot(M[0],M[1]);r*=sc;const out=[],n=Pp.length;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of Pp){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}if(x1<CULL[0]||x0>CULL[2]||y1<CULL[1]||y0>CULL[3])return null;
  for(let i=0;i<n;i++){const p=Pp[i];if((!closed&&(i===0||i===n-1))||r<=0){out.push(p);continue}
    const a=Pp[(i-1+n)%n],b=Pp[(i+1)%n],da=Math.hypot(a[0]-p[0],a[1]-p[1])||1,db=Math.hypot(b[0]-p[0],b[1]-p[1])||1,ra=Math.min(r,da*.5)/da,rb=Math.min(r,db*.5)/db;
    const s=[p[0]+(a[0]-p[0])*ra,p[1]+(a[1]-p[1])*ra],e=[p[0]+(b[0]-p[0])*rb,p[1]+(b[1]-p[1])*rb];
    for(let k=0;k<=4;k++){const t=k/4,u=1-t;out.push([u*u*s[0]+2*u*t*p[0]+t*t*e[0],u*u*s[1]+2*u*t*p[1]+t*t*e[1]])}}
  return dense(out,closed)}
function dense(Pp,closed){const out=[],n=Pp.length,m=closed?n:n-1;
  for(let i=0;i<m;i++){const a=Pp[i],b=Pp[(i+1)%n],d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(d/6));for(let j=0;j<k;j++){const t=j/k;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
  if(!closed)out.push(Pp[n-1].slice());
  for(const p of out){const x=p[0],y=p[1];p[0]+=vnoise(x*.017+y*.011,BOIL)*WOB+vnoise(x*.06-y*.05,BOIL+3)*WOB*.35;p[1]+=vnoise(y*.017-x*.011,BOIL+9)*WOB+vnoise(y*.06+x*.05,BOIL+5)*WOB*.35}
  return out}
function trace(D,closed){g.beginPath();g.moveTo(D[0][0],D[0][1]);for(let i=1;i<D.length;i++)g.lineTo(D[i][0],D[i][1]);if(closed)g.closePath()}
function inkD(D,closed,w,col){const n=D.length;if(n<2)return;const Lf=[],Rt=[],sd=D[0][0]*.13+D[0][1]*.07;
  for(let i=0;i<n;i++){const a=D[closed?(i-1+n)%n:Math.max(0,i-1)],b=D[closed?(i+1)%n:Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    let ww=w*(.74+.36*vnoise(i*.08,sd)+.12*vnoise(i*.5,sd+2));if(!closed){const t=i/(n-1);ww*=Math.min(1,.2+Math.min(t,1-t)*5)}ww*=.5;
    Lf.push([D[i][0]-dy*ww,D[i][1]+dx*ww]);Rt.push([D[i][0]+dy*ww,D[i][1]-dx*ww])}
  g.fillStyle=col;g.beginPath();g.moveTo(Lf[0][0],Lf[0][1]);for(let i=1;i<n;i++)g.lineTo(Lf[i][0],Lf[i][1]);
  if(closed){g.closePath();g.moveTo(Rt[0][0],Rt[0][1]);for(let i=1;i<n;i++)g.lineTo(Rt[i][0],Rt[i][1]);g.closePath();g.fill('evenodd')}
  else{for(let i=n-1;i>=0;i--)g.lineTo(Rt[i][0],Rt[i][1]);g.closePath();g.fill()}}
function S(pts,fill,o={}){const D=build(pts,o.r==null?4:o.r,true);if(!D)return null;if(fill){trace(D,1);g.fillStyle=fill;g.fill()}
  if(o.sh||o.tex){g.save();trace(D,1);g.clip();if(o.pre)o.pre();if(o.sh)for(const s of o.sh){const sd=build(s,o.sr==null?14:o.sr,true);if(sd){trace(sd,1);g.fillStyle=o.shc;g.fill()}}if(o.tex)o.tex();g.restore()}
  if(o.line!==0)inkD(D,true,LW*(o.lw||1),o.lc||P.line);return D}
function F(pts,fill,r=6){const D=build(pts,r,true);if(!D)return;trace(D,1);g.fillStyle=fill;g.fill()}
function Ln(pts,o={}){const D=build(pts,o.r||0,false);if(D)inkD(D,false,LW*(o.lw||.75),o.lc||P.line)}
function ell(cx,cy,rx,ry,rot=0,n=12){const o=[];for(let i=0;i<n;i++){const t=i/n*TAU,x=Math.cos(t)*rx,y=Math.sin(t)*ry;o.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)])}return o}
function blobPts(cx,cy,rx,ry,seed,n=9,j=.3){const o=[];for(let i=0;i<n;i++){const t=i/n*TAU,k=1-j*.5+hash(seed*13.7+i*3.1)*j;o.push([cx+Math.cos(t)*rx*k,cy+Math.sin(t)*ry*k])}return o}

/* ===== palettes ===== */
const BASE={arm:'#ded3b0',armS:'#9da396',acc:'#b8644c',accS:'#7c4a4e',frame:'#5a676d',frameS:'#3a444f',dark:'#23272d',brass:'#c89f55',brassS:'#8a6c44',rust:'#a8633c',chip:'#737a78',mossL:'#b2c862',mossM:'#739c46',mossD:'#46723e',leafL:'#9cba58',leafM:'#5c8a44',leafD:'#35603c',bark:'#74604e',barkS:'#4c403c',line:'#2b2422',lineG:'#2c4a2e',fl1:'#faf6e6',fl2:'#f4d674',fl3:'#eaa6bc',lens:'#1a2a30'};
function grade(tint,amt,mul){const o={};for(const k in BASE){const c=mix(hx(BASE[k]),tint,amt);o[k]=css([clamp(c[0]*mul,0,255),clamp(c[1]*mul,0,255),clamp(c[2]*mul,0,255)])}return o}
const PD=grade([64,100,122],.5,.8),PL=grade([255,224,160],.1,1.03),PG=grade([255,214,140],.2,1.04);

/* ===== detail marks ===== */
function chips(seed,bb,n){const r=RNG(seed);n=Math.ceil(n*.8);for(let i=0;i<n;i++){let u=r(),v=r();u=u<.5?u*u*2:1-(1-u)*(1-u)*2;if(r()<.5)v=v<.5?v*v*2:1-(1-v)*(1-v)*2;const x=lerp(bb[0],bb[2],u),y=lerp(bb[1],bb[3],v),s=2.5+r()*r()*r()*26,an=r()*3,m=5+(r()*3|0),pa=[],pb=[];if(LOD<.6&&s<6)continue;
  for(let k=0;k<m;k++){const t=k/m*TAU,q=.45+r()*.75,ex=Math.cos(t)*s*q*1.5,ey=Math.sin(t)*s*q*.7,px=x+ex*Math.cos(an)-ey*Math.sin(an),py=y+ex*Math.sin(an)+ey*Math.cos(an);pa.push([px,py]);pb.push([x+(px-x)*1.3+1.5,y+(py-y)*1.3+2.5])}
  F(pb,P.rust,.6);F(pa,P.chip,.4)}}
function streaks(seed,bb,n){const r=RNG(seed);for(let i=0;i<n;i++){const x=lerp(bb[0],bb[2],r()),y=lerp(bb[1],bb[3],r()*.6),l=18+r()*60,w=1.5+r()*3.5;F([[x-w,y],[x+w,y],[x+w*.4,y+l*.6],[x,y+l],[x-w*.5,y+l*.5]],P.rust,2)}}
function rivets(pts,n){if(LOD<.9)return;for(let k=0;k<pts.length-1;k++)for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(pts[k][0],pts[k+1][0],t),y=lerp(pts[k][1],pts[k+1][1],t);F(ell(x+.8,y+.8,2.6,2.6,0,6),P.armS,2);F(ell(x,y,1.9,1.9,0,6),P.frameS,2)}}
function flower(x,y,k,s=1){const col=[P.fl1,P.fl2,P.fl3,P.fl1][k%4];if(LOD<.8){F(ell(x,y,3.2*s,3.2*s,0,6),col,3);return}
  for(let i=0;i<5;i++){const a=i/5*TAU+k;F(ell(x+Math.cos(a)*3.4*s,y+Math.sin(a)*3.4*s,2.6*s,2*s,a,6),col,3)}F(ell(x,y,1.7*s,1.7*s,0,5),k%4===1?P.rust:P.fl2,2)}
function moss(x,y,rx,ry,seed,fl=0){const pts=blobPts(x,y,rx,ry,seed,16,.42);
  S(pts,P.mossM,{r:7,sh:[blobPts(x+rx*.2,y+ry*.7,rx*1.1,ry*.75,seed+1,14,.5)],shc:P.mossD,sr:5,lc:P.lineG,lw:.7,tex:()=>{for(let i=0;i<5;i++){const a=hash(seed*2+i)*TAU,q=hash(seed*5+i);F(blobPts(x-rx*.25+Math.cos(a)*rx*.45*q,y-ry*.42+Math.sin(a)*ry*.25*q,rx*(.1+q*.14),ry*(.12+q*.12),seed+i,6,.7),P.mossL,3)}
    if(LOD>.9)for(let i=0;i<9;i++){const a=hash(seed+i)*TAU,q=hash(seed*7+i);F(ell(x+Math.cos(a)*rx*.7*q,y+Math.sin(a)*ry*.6*q,2.6,1.5,a,5),i%3?P.mossL:P.mossD,2)}}});
  if(LOD>.9)for(let i=0;i<7;i++){const u=hash(seed*11+i)*2-1,bx=x+u*rx*.8,by=y-ry*Math.sqrt(1-u*u*.8)*.9;Ln([[bx,by+2],[bx+u*3,by-5-hash(seed+i*3)*5]],{lw:.6,lc:P.lineG})}
  for(let i=0;i<fl;i++)flower(x+(hash(seed*3+i)-.5)*rx*1.5,y-ry*(.3+hash(seed*5+i)*.6),(seed+i)|0)}
function mossFlat(seed,bb,n){const r=RNG(seed);for(let i=0;i<n;i++){const x=lerp(bb[0],bb[2],r()),y=lerp(bb[1],bb[3],r()),s=6+r()*16;F(blobPts(x,y,s*1.4,s*.8,seed+i,8,.6),P.mossD,99);F(blobPts(x-1,y-2,s,s*.5,seed+i+.3,7,.6),P.mossM,99)}}
function ctree(x,y,h,seed,lean){mpush();mtr(x,y);mrot(lean);const w=h*.055,b=Math.sign(hash(seed)-.5)||1;
  S([[-w*1.6,4],[-w*.7,-h*.3],[b*h*.05-w*.5,-h*.62],[b*h*.1,-h*.8],[b*h*.05+w*.6,-h*.6],[w*.8,-h*.28],[w*1.7,4]],P.bark,{r:8,sh:[[[0,6],[w*2,6],[w*1.2,-h*.5],[b*h*.1+w,-h*.8],[b*h*.06,-h*.6],[w*.1,-h*.3]]],shc:P.barkS,lw:.8});
  Ln([[b*h*.02,-h*.45],[-b*h*.16,-h*.62],[-b*h*.24,-h*.74]],{lw:1.5,lc:P.barkS,r:9});
  const n=8;for(let i=0;i<n;i++){const a=hash(seed+i*7)*TAU,q=.25+hash(seed+i*3)*.75,cx=b*h*.06+Math.cos(a)*q*h*.3,cy=-h*.86+Math.sin(a)*q*h*.2,rx=h*(.17+hash(seed+i)*.1),ry=rx*.72;mpush();mtr(cx,cy);mrot(lean*1.6*(1+q));
    S(blobPts(0,0,rx,ry,seed+i*2,18,.4),P.leafM,{r:9,sh:[blobPts(rx*.25,ry*.62,rx*1.1,ry*.8,seed+i+5,16,.45)],shc:P.leafD,sr:6,lc:P.lineG,lw:.8,tex:()=>{for(let k=0;k<6;k++){const a2=hash(seed+i*5+k)*TAU,q2=hash(seed+i*9+k*3);F(blobPts(-rx*.3+Math.cos(a2)*rx*.4*q2,-ry*.45+Math.sin(a2)*ry*.3*q2,rx*(.1+q2*.16),ry*(.1+q2*.13),seed+i+k,6,.7),P.leafL,3)}
      if(LOD>.7)for(let k=0;k<5;k++){const a2=hash(seed+i*3+k*7)*TAU;F(blobPts(Math.cos(a2)*rx*.5,ry*.2+Math.sin(a2)*ry*.4,rx*.09,ry*.08,seed+k,5,.7),k%2?P.leafL:P.leafD,2)}}});mpop()}
  mpop()}
function flame(x,y,len,w,seed,ang=0){mpush();mtr(x,y);mrot(ang);const k=1+.25*hash(seed),j=(i)=>(hash(seed*7+i)-.5)*w*.5;
  F([[-w,0],[w,0],[w*1.25+j(1),len*.3],[w*.6+j(2),len*.62*k],[j(3),len*k],[-w*.7+j(4),len*.6*k],[-w*1.3+j(5),len*.28]],'rgba(255,196,96,.9)',12);
  F([[-w*.6,0],[w*.6,0],[w*.7+j(6)*.5,len*.25],[j(7)*.5,len*.6*k],[-w*.7,len*.22]],'#fff6d8',10);mpop()}

/* ===== the giant : rig ===== */
const dv=a=>[-Math.sin(a),Math.cos(a)],rot2=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function ik(Hp,A,l1,l2){let dx=A[0]-Hp[0],dy=A[1]-Hp[1],D=Math.hypot(dx,dy);const Dm=Math.min(D,l1+l2-.5);const b=Math.atan2(dy,dx),ph=Math.acos(clamp((l1*l1+Dm*Dm-l2*l2)/(2*l1*Dm),-1,1));
  const k1=[Hp[0]+Math.cos(b+ph)*l1,Hp[1]+Math.sin(b+ph)*l1],k2=[Hp[0]+Math.cos(b-ph)*l1,Hp[1]+Math.sin(b-ph)*l1],K=k1[0]<k2[0]?k1:k2;
  const A2=D>Dm?[Hp[0]+dx/D*Dm,Hp[1]+dy/D*Dm]:A;return{K,A:A2,th:Math.atan2(-(K[0]-Hp[0]),K[1]-Hp[1]),sh:Math.atan2(-(A2[0]-K[0]),A2[1]-K[1])}}
function solve(p){const J={};let pel,fHip,fKnee,fAnk,nHip,nKnee,nAnk,nTh,nSh;
  if(p.free){pel=p.pel;let o=rot2(-55,65,p.pa);fHip=[pel[0]+o[0],pel[1]+o[1]];let d=dv(p.fTh);fKnee=[fHip[0]+d[0]*200,fHip[1]+d[1]*200];d=dv(p.fSh);fAnk=[fKnee[0]+d[0]*240,fKnee[1]+d[1]*240];
    o=rot2(45,70,p.pa);nHip=[pel[0]+o[0],pel[1]+o[1]];d=dv(p.nTh);nKnee=[nHip[0]+d[0]*200,nHip[1]+d[1]*200];d=dv(p.nSh);nAnk=[nKnee[0]+d[0]*240,nKnee[1]+d[1]*240];nTh=p.nTh;nSh=p.nSh}
  else{fAnk=[p.fx,-60];const ds=dv(p.fSh),dt=dv(p.fTh);fKnee=[fAnk[0]-ds[0]*240,fAnk[1]-ds[1]*240];fHip=[fKnee[0]-dt[0]*200,fKnee[1]-dt[1]*200];let o=rot2(-55,65,p.pa);pel=[fHip[0]-o[0],fHip[1]-o[1]];
    o=rot2(45,70,p.pa);nHip=[pel[0]+o[0],pel[1]+o[1]];const r=ik(nHip,[p.fx+p.nAnk[0],p.nAnk[1]],200,240);nKnee=r.K;nAnk=r.A;nTh=r.th;nSh=r.sh}
  const at=(x,y)=>{const o=rot2(x,y,p.ta);return[pel[0]+o[0],pel[1]+o[1]]};
  J.pel=pel;J.fHip=fHip;J.fKnee=fKnee;J.fAnk=fAnk;J.nHip=nHip;J.nKnee=nKnee;J.nAnk=nAnk;J.nTh=nTh;J.nSh=nSh;
  J.shN=at(75,-285);J.shF=at(-118,-280);J.neck=at(-25,-340);J.heart=at(-128,-205);J.back=at(150,-200);
  let d=dv(p.nUA);J.elN=[J.shN[0]+d[0]*190,J.shN[1]+d[1]*190];d=dv(p.nFA);J.wrN=[J.elN[0]+d[0]*225,J.elN[1]+d[1]*225];
  d=dv(p.fUA);J.elF=[J.shF[0]+d[0]*190,J.shF[1]+d[1]*190];d=dv(p.fFA);J.wrF=[J.elF[0]+d[0]*225,J.elF[1]+d[1]*225];
  const hd=rot2(0,-150,p.ha);J.headTop=[J.neck[0]+hd[0],J.neck[1]+hd[1]];return J}
function part(j,a,fn){mpush();mtr(j[0],j[1]);mrot(a);fn();mpop()}
let FAR=false;const far=fn=>{const o=P;P=Object.assign({},P,{arm:P.armS,acc:P.accS,frame:P.frameS,brass:P.brassS});FAR=true;fn();FAR=false;P=o};

function upperLeg(){S([[-40,0],[40,0],[42,200],[-42,200]],P.frame,{sh:[[[4,-5],[50,-5],[50,205],[-4,205]]],shc:P.frameS});
  S([[-64,14],[44,2],[52,150],[-58,170]],P.arm,{r:12,sh:[[[12,-5],[60,-5],[60,160],[-64,180],[-58,150],[10,132]]],shc:P.armS,tex:()=>{chips(21,[-60,10,50,165],9);streaks(22,[-50,10,40,60],3);mossFlat(23,[-60,0,30,30],3)}});
  Ln([[-50,60],[38,50]],{lw:.6});rivets([[-52,26],[36,16]],4)}
function knee(){S(ell(0,0,46,46,0,14),P.acc,{r:99,sh:[blobPts(16,18,46,44,3,10,.1)],shc:P.accS,sr:99,tex:()=>chips(31,[-40,-40,40,40],5)});S(ell(-4,-3,18,18,0,10),P.frame,{r:99,lw:.8});F(ell(-4,-3,6,6,0,6),P.dark,9)}
function lowerLeg(fl,seed){S([[-48,-10],[46,-10],[66,140],[74,236],[-72,236],[-62,130]],P.arm,{r:10,sh:[[[14,-20],[80,-20],[80,245],[-76,245],[-70,214],[18,206]]],shc:P.armS,tex:()=>{F([[-70,186],[80,180],[80,204],[-72,210]],P.acc,2);chips(41,[-60,0,70,230],14);streaks(42,[-50,0,60,120],4);mossFlat(43,[-70,190,60,240],4)}});
  S([[34,118],[62,146],[68,226],[40,226]],P.dark,{r:5,lw:.8});Ln([[-40,30],[-52,120]],{lw:.6});Ln([[-58,150],[66,142]],{lw:.6});rivets([[-54,160],[62,152]],5);
  if(fl>0)flame(54,228,(120+60*hash(seed))*fl,16,seed,-.15)}
function foot(){S([[-135,60],[-128,26],[-64,-8],[58,-8],[84,26],[86,60]],P.arm,{r:9,sh:[[[-10,-12],[90,-12],[90,64],[-140,64],[-130,44],[-20,36]]],shc:P.armS,tex:()=>{F([[-140,64],[-132,22],[-96,6],[-84,64]],P.acc,3);chips(51,[-120,0,80,58],8);mossFlat(52,[-120,36,80,62],6)}});
  Ln([[-88,60],[-98,8]],{lw:.6});S(ell(0,0,22,22,0,10),P.frame,{r:99,lw:.8})}
function pelvis(){S([[-104,-6],[98,-6],[112,48],[64,112],[-8,128],[-82,108],[-118,44]],P.frame,{r:12,sh:[[[0,-10],[120,-10],[120,130],[-40,130]]],shc:P.frameS});
  S([[-112,0],[-30,0],[-22,95],[-80,104],[-120,44]],P.arm,{r:10,sh:[[[-60,60],[-10,40],[-10,110],[-110,110]]],shc:P.armS,tex:()=>{chips(61,[-110,0,-25,100],6);F([[-90,6],[-52,6],[-48,34],[-88,36]],P.acc,3)}});
  S(ell(45,70,44,44,0,14),P.acc,{r:99,sh:[blobPts(60,88,44,42,4,10,.1)],shc:P.accS,sr:99});S(ell(42,67,15,15,0,8),P.frame,{r:99,lw:.8})}
function upperArm(){S([[-30,10],[30,10],[34,180],[-34,180]],P.frame,{sh:[[[4,0],[40,0],[40,190],[0,190]]],shc:P.frameS});Ln([[-14,40],[-16,150]],{lw:.6});for(const y of[70,95,120])Ln([[-30,y],[32,y-2]],{lw:.5})}
function forearm(){S([[-44,-18],[44,-18],[60,110],[54,225],[-52,225],[-62,110]],P.arm,{r:12,sh:[[[12,-30],[70,-30],[70,235],[-60,235],[-56,204],[18,192]]],shc:P.armS,tex:()=>{F([[-60,170],[64,164],[64,186],[-60,192]],P.acc,2);chips(71,[-58,-10,56,220],16);streaks(72,[-50,0,50,90],5);mossFlat(73,[-60,-20,20,20],3)}});
  Ln([[-40,20],[-54,112],[-46,160]],{lw:.6,r:6});Ln([[20,-10],[30,150]],{lw:.5});rivets([[-50,200],[52,196]],6);
  // hand
  S([[-44,222],[44,222],[52,282],[40,318],[-42,318],[-54,278]],P.frame,{r:8,sh:[[[6,215],[60,215],[60,325],[-50,325],[-46,300],[10,296]]],shc:P.frameS});
  S([[-50,230],[50,228],[56,272],[-58,272]],P.arm,{r:6,sh:[[[10,220],[62,220],[62,280],[4,280]]],shc:P.armS,tex:()=>chips(74,[-50,230,50,270],4)});
  for(const x of[-22,4,28])Ln([[x,274],[x-2,316]],{lw:.6});
  S(ell(0,0,40,40,0,14),P.acc,{r:99,sh:[blobPts(14,16,40,38,5,10,.1)],shc:P.accS,sr:99,tex:()=>chips(75,[-36,-36,36,36],4)});S(ell(-3,-3,13,13,0,8),P.frame,{r:99,lw:.8})}
function pauldron(tl){S([[-98,12],[-108,-42],[-74,-96],[-4,-118],[72,-100],[110,-44],[106,26],[58,48],[-52,42]],P.acc,{r:26,sh:[[[44,-128],[124,-110],[124,60],[-112,60],[-104,24],[24,14],[62,-48]]],shc:P.accS,sr:30,tex:()=>{F([[-112,4],[112,16],[112,32],[-112,22]],P.arm,2);chips(81,[-100,-100,100,40],16);streaks(82,[-80,-60,80,-10],5);mossFlat(83,[-90,-120,80,-70],6)}});
  Ln([[-96,-34],[-62,-84],[-2,-104],[62,-88]],{lw:.6,r:20});rivets([[-90,36],[54,42]],6);
  if(!FAR){moss(-36,-106,58,22,91,3);moss(40,-98,44,18,92,1);moss(-88,-58,26,16,93,1);ctree(8,-110,250,7,tl);if(LOD>.8){flower(-70,-112,1,1.3);flower(-52,-122,2,1.2);flower(70,-104,0,1.2)}}else{moss(-30,-108,50,20,94,1)}}
function backpack(tl,fl,seed){S([[96,-322],[188,-302],[206,-150],[172,-92],[96,-100]],P.arm,{r:12,sh:[[[150,-330],[215,-330],[215,-80],[90,-80],[100,-120],[160,-140]]],shc:P.armS,tex:()=>{chips(101,[100,-320,200,-100],10);streaks(102,[110,-300,190,-200],4)}});
  S([[150,-98],[200,-112],[216,-58],[158,-44]],P.frame,{r:6,sh:[[[180,-120],[220,-120],[220,-40],[176,-40]]],shc:P.frameS});Ln([[150,-250],[196,-240]],{lw:.6});Ln([[150,-200],[200,-192]],{lw:.6});
  if(fl>0)flame(188,-52,(170+80*hash(seed+2))*fl,24,seed+2,-.22);
  moss(150,-312,48,18,95,2);ctree(160,-316,200,23,tl*1.2)}
function torso(p){S([[-96,-70],[82,-70],[92,6],[-102,6]],P.frame,{sh:[[[0,-80],[100,-80],[100,10],[-20,10]]],shc:P.frameS});for(const y of[-48,-28,-8])Ln([[-98,y],[88,y+2]],{lw:.6});
  S([[-118,-48],[-168,-100],[-186,-200],[-160,-300],[-95,-346],[55,-352],[128,-312],[150,-205],[128,-90],[92,-42]],P.arm,{r:24,sr:30,sh:[[[26,-360],[165,-335],[170,-30],[-135,-30],[-160,-84],[-30,-100],[44,-200]]],shc:P.armS,tex:()=>{
    F([[-70,-262],[160,-272],[160,-238],[-74,-226]],P.acc,3);F([[-190,-250],[-70,-262],[-74,-226],[-190,-214]],P.accS,3);
    chips(111,[-180,-340,145,-50],30);streaks(112,[-170,-330,130,-200],9);mossFlat(113,[-150,-350,120,-310],8);mossFlat(114,[-170,-110,60,-50],6)}});
  Ln([[-62,-347],[-80,-200],[-62,-48]],{r:60,lw:.8});Ln([[-160,-110],[-70,-122],[120,-112]],{lw:.6,r:10});
  S([[4,-212],[112,-218],[116,-140],[8,-132]],null,{r:6,lw:.6});rivets([[10,-206],[108,-212]],5);rivets([[14,-138],[110,-146]],5);rivets([[-150,-300],[-90,-336]],3);
  if(LOD>.9){Ln([[-40,-300],[-20,-270],[-34,-240]],{lw:.5});Ln([[60,-120],[80,-90]],{lw:.5})}
  // the heart
  const hc=[-128,-205];S(ell(hc[0],hc[1],40,56,.08,14),P.brass,{r:99,sh:[blobPts(hc[0]+14,hc[1]+20,40,54,6,10,.1)],shc:P.brassS,sr:99,tex:()=>chips(115,[-165,-260,-90,-150],5)});
  const ch=p.chest;S(ell(hc[0],hc[1],28,42,.08,12),ch>.05?css(mix([26,42,48],[200,255,236],ch)):P.lens,{r:99,lw:.9,tex:()=>{if(ch>.05){F(ell(hc[0]-2,hc[1]+2,18*ch+4,28*ch+6,.08,10),css(mix([120,220,200],[255,255,246],ch)),99)}}});
  for(const dy of[-22,-2,18])Ln([[hc[0]-27,hc[1]+dy+2],[hc[0]+27,hc[1]+dy-3]],{lw:1.3});Ln([[hc[0],hc[1]-41],[hc[0]+3,hc[1]+41]],{lw:1.1});
  if(LOD>.9)for(let i=0;i<8;i++){const a=i/8*TAU;F(ell(hc[0]+Math.cos(a)*34,hc[1]+Math.sin(a)*49,2,2,0,5),P.frameS,2)}
  moss(-120,-338,40,14,96,1);moss(40,-350,52,16,97,2);moss(-168,-112,24,12,98,0)}
function head(p){S([[-40,12],[40,12],[46,-20],[-46,-20]],P.frame,{sh:[[[0,-25],[50,-25],[50,15],[-6,15]]],shc:P.frameS});
  // antenna
  S([[46,-98],[58,-100],[76,-206],[69,-209]],P.frame,{r:2,lw:.7});Ln([[72,-206],[88,-222],[84,-240]],{lw:1.2,r:4});
  S([[-78,-2],[-98,-34],[-102,-78],[-94,-118],[-62,-152],[0,-168],[62,-152],[96,-108],[98,-48],[72,-4]],P.arm,{r:30,sr:40,sh:[[[34,-178],[112,-150],[112,6],[-20,6],[44,-52],[58,-112]]],shc:P.armS,tex:()=>{chips(121,[-95,-160,95,-10],20);streaks(122,[-80,-150,80,-110],5);mossFlat(123,[-70,-172,70,-140],6)}});
  Ln([[-20,-166],[-8,-128]],{lw:.6});Ln([[30,-160],[52,-120],[40,-96]],{lw:.5,r:8});rivets([[-88,-128],[-58,-152]],2);
  // face slot
  S([[-100,-100],[-22,-109],[12,-95],[10,-60],[-24,-51],[-101,-60]],P.dark,{r:5});
  const e=p.eye,lid=p.lid,ec=css(mix([30,48,54],[214,255,238],e)),ec2=css(mix([60,110,110],[255,255,250],e));
  const eye=(cx,cy,rx,ry)=>{S(ell(cx,cy,rx+4,ry+4,0,12),P.brass,{r:99,lw:.8,sh:[blobPts(cx+5,cy+6,rx+4,ry+4,2,8,.1)],shc:P.brassS,sr:99});
    S(ell(cx,cy,rx,ry,0,12),e>.03?ec:P.lens,{r:99,lw:.8,tex:()=>{if(e>.03)F(ell(cx-1,cy+1,rx*.62,ry*.62,0,10),ec2,99);else F(ell(cx-rx*.3,cy-ry*.3,rx*.25,ry*.2,0,6),P.frame,9);
      if(lid>.02)F([[cx-rx-6,cy-ry-6],[cx+rx+6,cy-ry-6],[cx+rx+6,cy-ry+lid*ry*2],[cx-rx-6,cy-ry+lid*ry*2-2]],P.frameS,1)}});
    if(lid>.02&&lid<.98)Ln([[cx-rx,cy-ry+lid*ry*2-1],[cx+rx,cy-ry+lid*ry*2]],{lw:.7})};
  eye(-24,-80,15,17);eye(-78,-81,8,14);
  // brow
  S([[-108,-97],[-20,-112],[24,-97],[31,-113],[-16,-132],[-104,-118]],P.acc,{r:6,sh:[[[-20,-135],[36,-135],[36,-90],[-20,-104]]],shc:P.accS,tex:()=>chips(124,[-100,-130,25,-100],6)});
  // jaw grille
  S([[-100,-56],[-25,-47],[9,-55],[13,-13],[-28,1],[-91,-6]],P.arm,{r:8,sh:[[[-26,-50],[16,-60],[16,4],[-30,4]],[[-100,-18],[-28,-10],[-28,4],[-96,0]]],shc:P.armS,tex:()=>chips(125,[-95,-50,10,0],6)});
  Ln([[-25,-47],[-28,0]],{lw:.7});for(let k=0;k<4;k++){const x=-86+k*16;S([[x,-44+k*1.6],[x+7,-43+k*1.6],[x+7,-12+k*.8],[x+1,-13+k*.8]],P.dark,{r:2,lw:.5})}
  // ear
  S(ell(44,-78,25,28,0,12),P.acc,{r:99,sh:[blobPts(54,-66,25,27,8,9,.1)],shc:P.accS,sr:99});S(ell(42,-80,11,13,0,8),P.frame,{r:99,lw:.8});F(ell(42,-80,4,4,0,5),P.dark,9);
  // crest
  S([[-44,-160],[30,-167],[46,-184],[-22,-188],[-54,-173]],P.acc,{r:5,sh:[[[10,-190],[50,-190],[50,-160],[14,-162]]],shc:P.accS,tex:()=>chips(126,[-50,-186,40,-162],4)});
  moss(-6,-186,44,14,99,2);moss(58,-150,26,13,100,1);moss(-72,-146,22,10,104,0);
  // sprout
  Ln([[10,-196],[12,-222]],{lw:.8,lc:P.lineG});S([[12,-222],[0,-236],[-12,-232],[-2,-222]],P.mossL,{r:5,lc:P.lineG,lw:.6});S([[12,-222],[22,-238],[34,-236],[26,-224]],P.mossM,{r:5,lc:P.lineG,lw:.6});
  if(LOD>.8){flower(-34,-196,0,1.2);flower(-20,-200,2,1.1);flower(64,-162,1,1.1)}}

const VINES=[{j:'wrN',o:[-34,60],len:170,s:1},{j:'wrN',o:[30,80],len:110,s:2},{j:'elN',o:[36,10],len:150,s:3},{j:'shN',o:[96,20],len:200,s:4},{j:'wrF',o:[10,70],len:150,s:5},{j:'neck',o:[-70,-10],len:120,s:6},{j:'heart',o:[-40,60],len:150,s:7},{j:'shN',o:[-70,40],len:130,s:8},{j:'back',o:[50,40],len:210,s:9},{j:'heart',o:[30,-90],len:120,s:10}];
function vines(t,poseFn,J0,wind){const N=7;for(const v of VINES){const pts=[];for(let i=0;i<N;i++){const J=i&&poseFn?solve(poseFn(t-i*.085)):J0,a=J[v.j],u=i/(N-1);
    const sway=Math.sin(t*1.1+v.s*1.7+i*.5)*i*1.6*wind;pts.push([a[0]+v.o[0]+sway,Math.min(-4,a[1]+v.o[1]+u*v.len)])}
  Ln(pts,{r:40,lw:.9,lc:P.lineG});Ln(pts.map(q=>[q[0]+1.6,q[1]]),{r:40,lw:.7,lc:P.mossD});
  for(let i=1;i<N;i++){const q=pts[i],sgn=i%2?1:-1,sz=7+hash(v.s*9+i)*5;S([[q[0],q[1]],[q[0]+sgn*sz,q[1]-sz*.5],[q[0]+sgn*sz*1.7,q[1]+sz*.3],[q[0]+sgn*sz*.8,q[1]+sz*.8]],i%3?P.mossM:P.mossL,{r:4,lc:P.lineG,lw:.55})}}}

/* draw the giant. view:{x,y,s,rot,sy}  o:{t,poseFn,wind,tl,seed,noVines} */
function drawRobot(p,view,pal,o={}){P=pal;CULL=view.s>1.5?[-90,-90,1690,990]:[-80,-80,1680,2180];LOD=view.s;LW=clamp(1.15+view.s*1.15,1.3,4.6);WOB=clamp(.5+view.s*.7,.5,2);
  M=[view.s,0,0,view.s,view.x,view.y];if(view.rot||view.sy){const c=p.pel||[0,-500];mtr(c[0],c[1]);mrot(view.rot||0);msc(1,view.sy||1);mtr(-c[0],-c[1])}
  const J=solve(p),tl=o.tl||0,fl=p.fl||0,sd=o.seed||0;
  far(()=>{part(J.fHip,p.fTh,upperLeg);part(J.fKnee,p.fSh,()=>lowerLeg(fl,sd+1));part(J.fAnk,p.fFoot||0,foot);part(J.fKnee,p.fSh,knee);
    part(J.shF,p.fUA,upperArm);part(J.elF,p.fFA,forearm);part(J.shF,p.ta+p.fUA*.3,()=>{mtr(-10,0);msc(.82,.9);pauldron(tl)})});
  part(J.pel,p.ta,()=>backpack(tl,fl,sd));
  part(J.pel,p.pa,pelvis);
  part(J.nHip,J.nTh,upperLeg);part(J.nKnee,J.nSh,()=>lowerLeg(fl,sd+5));part(J.nAnk,p.nFoot,foot);part(J.nKnee,J.nSh,knee);
  part(J.pel,p.ta,()=>torso(p));
  part(J.neck,p.ha,()=>head(p));
  part(J.shN,p.nUA,upperArm);part(J.elN,p.nFA,forearm);
  part(J.shN,p.ta+p.nUA*.3,()=>pauldron(tl));
  if(!o.noVines&&view.s>.2)vines(o.t||0,o.poseFn,J,o.wind==null?1:o.wind);
  const W2=(q)=>mp(q[0],q[1]);o.out={heart:W2(J.heart),neck:W2(J.neck),shN:W2(J.shN),J};
  // perch point on pauldron top
  mpush();mtr(J.shN[0],J.shN[1]);mrot(p.ta+p.nUA*.3);o.out.perch=mp(-78,-92);mpop();
  mpush();mtr(J.neck[0],J.neck[1]);mrot(p.ha);o.out.eye=mp(-24,-80);o.out.eye2=mp(-78,-81);mpop();
  return o.out}

/* ===== bird ===== */
function drawBird(x,y,s,st,fr,dir=1){P=o_bird;CULL=[-80,-80,1680,2180];LW=clamp(s*.75,1.1,2.4);WOB=.5;M=[s*dir,0,0,s,x,y];LOD=1;
  const back='#5d7186',backS='#45566c',breast='#e9a55e',belly='#f3ead2',bk='#d9a23c';
  if(st==='fly'){mrot(-.25);const up=fr%4;
    if(up===0||up===1)S(up===0?[[-2,-18],[4,-50],[16,-44],[11,-15]]:[[-2,-18],[20,-34],[26,-24],[10,-13]],backS,{r:5,lw:.7});
    S([[10,-15],[34,-12],[38,-6],[12,-8]],backS,{r:3,lw:.7});
    S(blobPts(0,-14,16,10,3,10,.1),belly,{r:99,lw:.8,tex:()=>{F([[-20,-30],[20,-30],[20,-15],[-20,-13]],back,3);F(ell(-10,-9,8,6,0,8),breast,99)}});
    S(ell(-13,-20,8,7.5,0,10),back,{r:99,lw:.8,tex:()=>F(ell(-15,-17,5,4,0,7),belly,99)});S([[-20,-22],[-28,-20],[-20,-18]],bk,{r:1,lw:.6});F(ell(-15,-21,1.5,1.5,0,5),'#161616',9);
    if(up===2||up===3)S(up===2?[[-2,-16],[22,-12],[24,-4],[8,-10]]:[[-2,-15],[8,12],[16,6],[11,-13]],back,{r:5,lw:.7});
  }else{const tilt=st==='look'?.25:st==='crouch'?-.1:0,sq=st==='crouch'?.85:1;msc(1,sq);
    Ln([[-2,-4],[-3,0]],{lw:.7});Ln([[4,-4],[4,0]],{lw:.7});
    S([[8,-16],[32,-6],[34,-1],[10,-8]],backS,{r:3,lw:.7});
    S(blobPts(0,-14,15,11,3,10,.1),belly,{r:99,lw:.8,tex:()=>{F([[-4,-30],[22,-30],[22,-8],[2,-14]],back,6);F(ell(-9,-13,8,8,0,8),breast,99)}});
    S([[-2,-20],[12,-19],[22,-9],[4,-9]],backS,{r:4,lw:.6});
    mpush();mtr(-9,-24);mrot(tilt);S(ell(0,-3,8.5,8,0,10),back,{r:99,lw:.8,tex:()=>F(ell(-3,0,6,4.5,0,7),belly,99)});
    if(st==='chirp'){S([[-7,-5],[-15,-7],[-8,-3]],bk,{r:1,lw:.5});S([[-7,-3],[-14,0],[-7,-1]],bk,{r:1,lw:.5})}else S([[-7,-5],[-15,-3],[-7,-1]],bk,{r:1,lw:.6});
    F(ell(-3,-4.5,1.7,1.7,0,5),'#161616',9);F(ell(-3.5,-5,.6,.6,0,4),'#fff',9);mpop()}}
const o_bird={line:'#2b2422'};
