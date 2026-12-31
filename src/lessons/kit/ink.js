// A small WebGL2 renderer for things drawn in ink on paper. No library. A copy of the coffee v0.4 renderer, plus evening light (uDusk) and lit windows (kind 7).
// One mesh holds everything. Each vertex names a "part", and each part has a matrix and a few settings in a texture,
// so a frame is three draw calls: shadows, surfaces, ink lines.
import toothSrc from './tooth.webp?inline'; // the paper's height, from the sketch kit
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.2;}`;
/* Pencil over quiet colour, after Sketch Design System 0.1.0, version C. The point meets the paper's tooth: pressure decides how far
   down the grain the lead reaches. One tile is 62.5 mm of paper and the open book is 320 mm wide, so a tile is .39 of a page. */
const NOFEET = new Float32Array(20);
const LEAD = `
uniform sampler2D uTooth;const float TILE=.39;const vec3 GRAPHITE=vec3(.204,.204,.220),SHEET=vec3(.968,.951,.910);
float lead(vec2 at,float p){float h=texture(uTooth,at/TILE).r,w=smoothstep(-.3,.3,h-(.82-.78*p));return p<.01?0.:w*clamp(.42+.62*p,0.,1.);}`;
const HATCH = `
float hatch(vec2 at,float deg,float gap,float tone){ // short straight strokes, uneven gaps, open paper where the tone is weak
  float a=radians(deg);vec2 d=vec2(cos(a),sin(a)),n=vec2(-d.y,d.x);float c=dot(at,n)/gap+(noise(at*9.)-.5)*.7,px=fwidth(dot(at,n)/gap),i=floor(c),r=hash(vec2(i,3.));
  float s=dot(at,d)/(gap*15.)+r*17.,j=floor(s),q=hash(vec2(i,j)),e=fract(s),f=abs(c-i-.5+(r-.5)*.5);
  float on=step(.1+.5*q,tone)*smoothstep(0.,.1,e)*smoothstep(1.,.75,e),w=.13+.05*q;
  float line=clamp((w+px*.5-f)/max(px,.001),0.,1.)*min(1.,w*2./max(px,.001)+.25);
  return mix(line*on*lead(at,.42+.42*tone),tone*.22,smoothstep(.55,1.1,px));
}`;
const PART = `
uniform highp sampler2D uParts;
vec4 px(float b,int k){return texelFetch(uParts,ivec2(k,int(b+.5)),0);}
mat4 partM(float b){return transpose(mat4(px(b,0),px(b,1),px(b,2),vec4(0,0,0,1)));}
mat4 softM(float b,float w){mat4 m=partM(b);return w<.004?m:m*(1.-w)+partM(b+1.)*w;} // a soft body's point follows its part and, by w, the next one`;
const LEAF = `
uniform vec4 uLeaf[25];
vec3 leaf(vec3 p){vec4 q=uLeaf[int(p.x*24.+.5)];return vec3(q.xy,p.z);}`;
const SURF_V = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec2 aUv;layout(location=3) in vec3 aCol;layout(location=4) in vec3 aKind;
uniform mat4 uVP,uSun;${PART}${LEAF}
out vec3 vPos,vNor,vCol;out vec2 vUv;out vec4 vSun;out float vDeep;flat out vec2 vKind;flat out vec4 vTint,vSet;
void main(){
  mat4 M=aKind.x<-.5?softM(aKind.z,aKind.y):partM(aKind.z);vec4 w=M*vec4(aPos,1);vec3 n=mat3(M)*aNor;
  if(aKind.x>7.5&&aKind.x<8.5)n=aNor; // a turned-up leaf is lit as the reader sees it, whichever way the camera looks
  if(aKind.x>8.5){w=vec4(leaf(aPos),1);vec4 q=uLeaf[int(aPos.x*24.+.5)];n=vec3(q.zw,0);}
  vPos=w.xyz;vNor=n;vCol=aCol;vUv=aUv*vec2(length(M[0].xyz),length(M[1].xyz));vKind=aKind.x<-.5?vec2(-1,0):aKind.xy;vTint=px(aKind.z,3);vSet=px(aKind.z,4);
  vDeep=aKind.x<-.5?clamp(-1.-aKind.x,0.,1.):aKind.x<.5?aKind.x/.45:0.; // a flat face keeps its folds in the part of the kind below one half
  vSun=uSun*w;gl_Position=uVP*w;if(vSet.y>.5)gl_Position.z=gl_Position.z*.02-gl_Position.w*.97; // a turned-up leaf lies over everything
}`;
const SURF_F = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vPos,vNor,vCol;in vec2 vUv;in vec4 vSun;in float vDeep;flat in vec2 vKind;flat in vec4 vTint,vSet;
uniform sampler2DShadow uShade;uniform vec3 uEye;uniform float uTime,uTexel;uniform vec4 uGlow,uGlow2;uniform float uGap,uFine,uDusk;uniform vec4 uFeet[5];out vec4 o;
${NOISE}${LEAD}${HATCH}
float shadow(float spread){
  vec3 p=vSun.xyz/vSun.w*.5+.5;if(p.z>1.||p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 0.;p.z-=.0022;float s=0.;
  float a=hash(gl_FragCoord.xy)*6.28;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));
  for(int i=0;i<9;i++){vec2 d=vec2(float(i%3)-1.,float(i/3)-1.);s+=texture(uShade,vec3(p.xy+R*d*uTexel*spread,p.z));}
  return 1.-s/9.;
}
/* Light falls through a tall window with glazing bars, off to the left. */
float window(vec3 p){
  vec2 q=p.xz-p.y*vec2(.45,.35);q=mat2(.906,-.423,.423,.906)*q;q+=(noise(q*3.)-.5)*.02;
  float b=.028+.02*abs(q.x);
  float bars=max(1.-smoothstep(.035-b,.035+b,abs(mod(q.x+.62,.98)-.49)),1.-smoothstep(.03-b,.03+b,abs(q.y+.86)));
  float edge=smoothstep(-1.25,-1.5,q.x)+smoothstep(1.35,1.7,q.x)+smoothstep(.72,1.05,q.y);
  return clamp(max(bars*.85,edge),0.,1.);
}
float strokes(float c,float w){float f=abs(fract(c)-.5)*2.,a=fwidth(c)*2.;float cover=smoothstep(1.-w-a,1.-w+a,f);return mix(cover,w,smoothstep(.5,1.1,a));}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/max(dot(d,d),1e-5),0.,1.);return length(p-a-d*h);}
/* A coat in coloured pencil. The form comes first: light side, core shadow, light thrown back by the page, dark folds. The pencil then follows it:
   where light falls the point barely presses and the paper's tooth stays bare, and in the shade it fills the paper, crosses over and ends in graphite. */
vec3 coat(vec3 c,vec3 N,vec3 V,float ink){
  vec3 L=normalize(vec3(-.62,.60,.50));float l=dot(N,L),sh=shadow(1.4)*smoothstep(.0,.25,l),deep=vDeep,rim=1.-max(dot(N,V),0.);
  float lit=smoothstep(-.25,.95,l)*(1.-.45*sh)*(1.-.75*deep),shade=clamp(1.-lit*1.12,0.,1.),bounce=smoothstep(.1,-.8,N.y)*(1.-deep)*.35;
  float pale=smoothstep(.55,.86,dot(c,vec3(.3,.55,.15)));vec2 q=vUv+.004*vec2(noise(vUv*38.),noise(vUv*38.+7.));
  vec3 own=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.94),dark=mix(own*own*vec3(.66,.60,.70),own*vec3(.60,.57,.62),pale);
  vec3 body=mix(own,dark,smoothstep(.30,1.,shade)*.72);body+=vec3(.16,.12,.07)*bounce*shade;
  float t1=texture(uTooth,vUv/.17).r,t2=texture(uTooth,vUv/.31+.37).r,tooth=t1*.6+t2*.4;
  float press=mix(.50,1.02,shade)+.16*pow(rim,2.)-.18*smoothstep(.8,1.,lit);press=mix(press,.35+.6*shade,pale*.6);
  float grain=smoothstep(-.34,.30,press-(1.-tooth)*1.02+.02);
  float patch0=smoothstep(.38,.62,noise(vUv*4.+3.)),bare=mix(hatch(q,61.,uGap*1.0,.8-.35*shade),hatch(q,43.,uGap*1.1,.8-.35*shade),patch0)*(1.-shade*.9);
  vec3 r=mix(mix(SHEET,own,.30+.38*smoothstep(.02,.07,c.r-c.b)*smoothstep(.36,.20,dot(c,vec3(.3,.55,.15)))),body,mix(mix(.9,1.,shade),clamp(grain,0.,1.)*(1.-.42*bare),uFine));
  float a=mix(hatch(q+.11,58.,uGap*1.05,.2+shade*.7),hatch(q+.17,41.,uGap*1.15,.2+shade*.7),patch0)*smoothstep(.12,.55,shade+.25*(noise(vUv*7.)-.5)),b=hatch(q+.31,22.,uGap*1.1,smoothstep(.50,1.,shade)),g=hatch(q+.53,66.,uGap*1.0,smoothstep(.62,1.05,shade+deep*.25));
  r=mix(r,dark,(a*mix(.22,.50,shade)+b*.34)*uFine*mix(1.,.6,pale));r=mix(r,GRAPHITE,g*.46*ink*uFine);
  return r*(1.-.30*deep*deep);
}
/* A flat face in the same coloured pencil: a wall, a roof, a loaf. The strokes keep to the face, and each face takes its own share of the light. */
vec3 flatcoat(vec3 c,vec3 N,float ink){
  vec3 L=normalize(vec3(-.62,.60,.50));float l=dot(N,L),sh=shadow(1.4)*step(.02,dot(N,vec3(-.39,.87,-.3))),deep=vDeep;
  float lit=smoothstep(-.35,.95,l)*(1.-.5*sh)*(1.-.8*deep),shade=clamp(1.-lit*1.2,0.,1.),pale=smoothstep(.5,.86,dot(c,vec3(.3,.55,.15)));
  vec2 q=vUv+.004*vec2(noise(vUv*38.),noise(vUv*38.+7.));vec3 own=mix(SHEET,c,mix(.45,1.,ink)),dark=mix(own*own*vec3(.66,.60,.70),own*vec3(.60,.57,.62),pale);
  vec3 body=mix(own,dark,smoothstep(.22,1.,shade)*.74);float tooth=texture(uTooth,vUv/.17).r*.6+texture(uTooth,vUv/.31+.37).r*.4;
  float press=mix(.52,1.02,shade)-.10*pale*(1.-shade)+.16*(noise(vUv*11.+c.r*9.)-.5),grain=smoothstep(-.34,.30,press-(1.-tooth)*1.02+.02),way=noise(vUv*5.+c.b*7.)>.5?40.:58.;
  float bare=hatch(q,way,uGap*1.2,.8-.35*shade)*(1.-shade*.85);
  vec3 r=mix(mix(SHEET,own,.34+.24*pale),body,mix(mix(.92,1.,shade),grain*(1.-.38*bare),uFine));
  float a=hatch(q+.11,way,uGap*1.15,.2+shade*.7)*smoothstep(.10,.55,shade+.3*(noise(vUv*8.)-.5)),g=hatch(q+.53,66.,uGap,smoothstep(.55,1.05,shade+deep*.3)*mix(.55,1.,ink));
  r=mix(r,dark,a*mix(.24,.50,shade)*uFine*mix(1.,.7,pale));r=mix(r,GRAPHITE,g*.46*mix(.6,1.,ink)*uFine);return r*(1.-.24*deep*deep);
}
void main(){
  float kind=vKind.x,lamp=0.;vec3 N=normalize(vNor),V=normalize(uEye-vPos);if(dot(N,V)<0.&&(kind<7.5||kind>8.5))N=-N;
  vec3 c=vCol;
  if(kind<-.5){c=coat(vCol,N,V,vSet.x);}
  else if(kind<.5&&vKind.y>-.25){float wash=max(vTint.a*vKind.y,0.);c=flatcoat(mix(c,vTint.rgb,wash*.85),N,vSet.x);float g=hatch(vUv+.17,58.,uGap*1.5,wash*.5*smoothstep(-.02,.30,vPos.y));c=mix(c,c*c*.8,g*.4*uFine);c+=vec3(.9,.36,.08)*vSet.z*.16;}
  else if(kind<.5){ // an eye or a dark mark, kept smooth: quiet colour says who it is, light says which way each face turns, pencil only where it turns away
    float ink=vSet.x,wash=max(vTint.a*vKind.y,0.);vec3 L=normalize(vec3(-.55,.62,.56));float light=dot(N,L)*.5+.5,sh=shadow(1.4)*step(.02,dot(N,vec3(-.39,.87,-.3)));
    c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.8);c=mix(c,vTint.rgb,wash*.85);c=mix(SHEET,c,mix(.36,.94,ink));vec3 own=c;
    c*=mix(vec3(.77,.76,.81),vec3(1.01,1.,.985),smoothstep(.22,.8,light));c*=1.-.13*sh;
    float t=(smoothstep(.72,.2,light)*.85+sh*.3)*mix(.3,1.,ink);
    float a=hatch(vUv,58.,uGap,t);a=max(a,hatch(vUv+.31,86.,uGap*.7,smoothstep(.66,1.1,t)));
    c=mix(c,GRAPHITE,a*mix(.42,.74,ink)*uFine);if(vKind.y<-.5)c=mix(SHEET,GRAPHITE,mix(.5,.95,ink));
    float g=hatch(vUv+.17,58.,uGap*1.5,wash*.5*smoothstep(-.02,.30,vPos.y));c=mix(c,own*own*own*.9,g*.55*uFine); // a coloured pencil over the steps that trade today
    c+=vec3(.9,.36,.08)*vSet.z*.16;
  } else if(kind<1.5||kind>8.5){ // the open pages
    float x=abs(vPos.x),sh=shadow(3.4),wn=window(vPos)*(1.-uDusk*.8);vec2 q=vPos.xz;c=SHEET*(1.+(texture(uTooth,q/TILE).r-.5)*.026);
    if(kind<8.5)c*=1.-.4*exp(-x/.02)-.1*exp(-x/.09);
    c*=mix(vec3(1),vec3(.905,.89,.87),wn*(1.-sh*.4));c*=mix(vec3(1),vec3(.88,.865,.85),sh);
    float feet=0.;for(int i=0;i<5;i++){vec2 d=(q-uFeet[i].xy)/max(uFeet[i].z,1e-4);feet=max(feet,uFeet[i].w*exp(-dot(d,d)*1.6));}c*=mix(vec3(1),vec3(.60,.565,.56),feet);sh=max(sh,feet*1.1); // where something soft and heavy sits, the page goes dark under it
    c=mix(c,GRAPHITE,hatch(vec2(q.x,-q.y),58.,uGap*1.15,sh*.7)*.5*mix(.6,1.,uFine));c*=.94+.06*clamp(N.y,0.,1.);
    float g=exp(-seg(q,vec2(uGlow.x,uGlow.z),vec2(uGlow.y,uGlow.z))*8.5)*uGlow.w*(1.-sh*.35),k=exp(-seg(q,vec2(uGlow2.x,uGlow2.z),vec2(uGlow2.y,uGlow2.z))*8.5)*uGlow2.w;
    c=mix(c,vec3(1.,mix(.54,.72,uDusk),mix(.22,.38,uDusk)),g*mix(.42,.6,uDusk));lamp=g*uDusk*.75;c=mix(c,vec3(.36,.68,.5),k*.36);
  } else if(kind<2.5){ // table: oiled boards
    vec2 q=vPos.xz;float row=floor(q.y/.42+.3);q.x+=row*3.7;float v=fbm(vec2(q.x*1.3,q.y*26.)+row*9.),r=fbm(vec2(q.x*.5+fbm(q*2.)*.6,q.y*7.)+row*4.);
    c=mix(vec3(.60,.445,.305),vec3(.735,.585,.425),r*.75+v*.3);c*=1.-.1*strokes(v*5.+r*4.,.25);
    float seam=abs(fract(vPos.z/.42+.3)-.5);c*=1.-.5*smoothstep(.492,.499,seam);
    float sh=shadow(4.5),wn=window(vPos);c*=1.-.42*sh;c*=mix(1.08,.8,wn);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.88);c=mix(c,vec3(.845,.79,.70),smoothstep(-1.6,-6.,vPos.z));
  } else if(kind<3.5){ // coffee, moving
    c=vTint.rgb;float f=fract(vUv.y*9.-uTime*vSet.y),b=smoothstep(.0,.12,f)*smoothstep(.42,.2,f);
    float rim=pow(1.-abs(dot(N,V)),2.);c=mix(c,c*vec3(.72,.55,.5),rim*.7);c=mix(c,vec3(1.,.86,.62),b*.5*step(.01,vSet.y));c+=.1*pow(max(dot(N,normalize(vec3(-.4,.8,.5))),0.),12.);
  } else if(kind<4.5){ // cut edges of the pages
    c=vec3(.86,.82,.745)*(.84+.22*noise(vec2(vPos.y*900.,floor(vPos.y*420.))))*(1.-.35*shadow(2.))*(.8+.2*smoothstep(-.09,-.01,vPos.y));
  } else if(kind<5.5){ // cloth cover
    vec2 q=vPos.xz*260.;float w=sin(q.x)*sin(q.y);c=vCol*(.92+.1*w+.1*(noise(vPos.xz*40.)-.5));c*=1.-.45*shadow(3.);c*=mix(1.12,.78,window(vPos));
  } else if(kind>7.5){ // a leaf of the book turned up towards the reader, with the words on it
    vec3 L=normalize(vec3(-.35,.38,.86));float l=clamp(dot(N,L),0.,1.),f=smoothstep(.86,.45,l),e=min(min(vCol.x,1.-vCol.x)*vCol.z,1.-vCol.y);
    c=SHEET*(1.+(texture(uTooth,vUv/TILE*2.1).r-.5)*.045);c*=mix(vec3(1.012),vec3(.80,.775,.755),f);c*=1.-.075*exp(-e/.035);
    c=mix(c,GRAPHITE,hatch(vUv,58.,uGap*.7,max(f*.7,.5*exp(-e/.018)))*.34*uFine);
  } else if(kind>6.5){ // a window: dark glass, or a lamp behind it
    float on=vTint.a;c=mix(vec3(.36,.40,.45),vTint.rgb,on);c*=.93+.1*noise(vUv*160.);c=mix(c,GRAPHITE,hatch(vUv,58.,uGap*.8,(1.-on)*.8)*.6*uFine);lamp=on;
  } else { // slate
    c=vCol*(1.+.25*(fbm(vUv*70.)-.5));c+=.05*strokes((vUv.x+vUv.y*.4)*40.,.3);
  }
  c*=mix(vec3(1),vec3(.80,.752,.765),uDusk*(1.-lamp));o=vec4(c,1.);
}`;
const LINE_V = `#version 300 es
precision highp float;
layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec3 aN0;layout(location=3) in vec3 aN1;layout(location=4) in vec4 aEnd;layout(location=5) in vec2 aPart;
uniform mat4 uVP;uniform vec3 uEye;uniform vec2 uRes;uniform float uPen,uUnit;${PART}
out float vSide,vAlong,vInk;out vec2 vAt;flat out float vSeed,vPress;flat out vec4 vSet;
float h1(float n){return fract(sin(n*91.7)*43758.5);}
void main(){
  // aEnd: end (0 or 1), side (-1 or 1), seed, type (0 crease, 1 outline of a round thing, 2 always)
  mat4 M=partM(aPart.x);vec4 a=M*vec4(aA,1),b=M*vec4(aB,1);mat3 R=mat3(M);vec3 m=(a.xyz+b.xyz)*.5,V=uEye-m;
  float f0=dot(R*aN0,V),f1=dot(R*aN1,V);bool on=aEnd.w>1.5||(aEnd.w<.5?(f0>0.||f1>0.):(f0>0.)!=(f1>0.));
  vSet=px(aPart.x,4);
  if(!on||dot(b.xyz-a.xyz,b.xyz-a.xyz)<1e-9||vSet.w<.02){gl_Position=vec4(2,2,2,1);return;}
  vec4 A=uVP*a,B=uVP*b;if(A.w<.01||B.w<.01){gl_Position=vec4(2,2,2,1);return;}
  vec2 p=A.xy/A.w*uRes,q=B.xy/B.w*uRes,d=q-p;float l=length(d);d/=max(l,.001);vec2 n=vec2(-d.y,d.x);
  float seed=aEnd.z,over=aEnd.w<.5?min(l*.09,uPen*3.2)*(.3+h1(seed)):uPen*.3,wd=uPen*aPart.y*mix(.62,1.,vSet.x)*(.85+.3*h1(seed+3.));
  float e=aEnd.x,s=e*2.-1.;vec4 C=e<.5?A:B;float wob=(h1(seed+e*7.)-.5)*min(uPen*1.1,l*.05);
  vPress=0.;vAt=vec2(0);
  { // roles by pressure: search lines for what sits out, contours for what trades, focus for the price
    bool loose=gl_InstanceID==1;float ink=vSet.x,focus=step(1.05,aPart.y),fine=smoothstep(1.,.6,aPart.y);if(loose&&(ink<.5||l<uPen*9.||aEnd.w>.5)){gl_Position=vec4(2,2,2,1);return;}
    vec3 L=normalize(vec3(-.55,.62,.56)),o=(f0>0.?R*aN0:vec3(0))+(f1>0.?R*aN1:vec3(0));float turned=clamp(.5-.5*dot(normalize(o+1e-4),L),0.,1.);
    vPress=mix(.27,mix(.70,.60,fine),ink)+turned*.2*ink+focus*.34;wd=uPen*mix(.42,mix(.92,.66,fine),ink)*(.85+.3*h1(seed+3.))*(1.+turned*.4*ink)*(1.+focus*.35);
    over=aEnd.w<.5?min(l*.16,uPen*mix(7.,4.5,ink))*(.25+h1(seed+e)):uPen*.4;
    if(loose){vPress*=.38+.3*h1(seed+5.);wd*=.7;over*=1.9;wob=(h1(seed*3.+e*7.)-.5)*uPen*2.6;}
    vAt=vec2(e*(l+over*2.),aEnd.y*(wd*.5+.75))/uUnit+vec2(seed*7.3,h1(seed)*3.);
  }
  vec2 off=d*s*over+n*(aEnd.y*(wd*.5+.75)+wob);
  vSide=aEnd.y*(wd*.5+.75);vInk=wd*.5;vAlong=e;vSeed=seed;
  gl_Position=vec4(C.xy+off/uRes*C.w,C.z-.0011*C.w/ max(1.,C.w*.5),C.w);
}`;
const LINE_F = `#version 300 es
precision highp float;in float vSide,vAlong,vInk;in vec2 vAt;flat in float vSeed,vPress;flat in vec4 vSet;out vec4 o;${LEAD}
void main(){float e=clamp(vInk+.6-abs(vSide),0.,1.),t=smoothstep(-.02,.14,vAlong)*smoothstep(1.02,.8,vAlong),p=vPress*mix(.55,1.,t)*(.9+.2*sin(vAlong*5.+vSeed*40.));float k=e*mix(lead(vAt,p),clamp(p*.85,0.,1.),.5)*vSet.w;if(k<.02)discard;o=vec4(GRAPHITE*.92,k);}`;
/* Soft bodies (the cats) get their outline from the smooth form instead of from edges: every triangle the outline crosses adds one short piece,
   and neighbours meet exactly, so it reads as one pencil line. The same strip also draws given lines (lids, mouths) and short fur strokes. */
const SOFT_V = `#version 300 es
precision highp float;
layout(location=0) in vec4 aP0;layout(location=1) in vec4 aP1;layout(location=2) in vec4 aP2;layout(location=3) in vec4 aN0;layout(location=4) in vec4 aN1;layout(location=5) in vec4 aN2;layout(location=6) in vec2 aPen;
uniform mat4 uVP;uniform vec3 uEye;uniform vec2 uRes;uniform float uPen,uUnit,uLoose;${NOISE}${PART}
out float vSide,vInk,vPress;out vec2 vAt;flat out float vShow;
void main(){ // aP: point and part. aN: normal and share of the next part. aPen: width, kind (0 outline, 1 given line, 2 fur at the edge, 3 fur on the coat)
  gl_Position=vec4(2,2,2,1);vShow=0.;vec4 set=px(aP0.w,4);if(set.w<.02)return;
  mat4 M0=softM(aP0.w,aN0.w),M1=softM(aP1.w,aN1.w);vec3 p0=(M0*vec4(aP0.xyz,1)).xyz,p1=(M1*vec4(aP1.xyz,1)).xyz,a,b,oa,ob,n0=normalize(mat3(M0)*aN0.xyz),n;float pa=1.,pb=1.,thin=1.;
  if(aPen.y<.5){
    mat4 M2=softM(aP2.w,aN2.w);vec3 p2=(M2*vec4(aP2.xyz,1)).xyz,n1=normalize(mat3(M1)*aN1.xyz),n2=normalize(mat3(M2)*aN2.xyz);
    float g0=dot(n0,uEye-p0),g1=dot(n1,uEye-p1),g2=dot(n2,uEye-p2);bool s0=g0>0.,s1=g1>0.,s2=g2>0.;if(s0==s1&&s1==s2)return;
    vec3 q0,q1,q2,r0,r1,r2;float h0,h1,h2;
    if(s1==s2){q0=p0;q1=p1;q2=p2;r0=aP0.xyz;r1=aP1.xyz;r2=aP2.xyz;h0=g0;h1=g1;h2=g2;}else if(s0==s2){q0=p1;q1=p2;q2=p0;r0=aP1.xyz;r1=aP2.xyz;r2=aP0.xyz;h0=g1;h1=g2;h2=g0;}else{q0=p2;q1=p0;q2=p1;r0=aP2.xyz;r1=aP0.xyz;r2=aP1.xyz;h0=g2;h1=g0;h2=g1;}
    float t=h0/(h0-h1),u=h0/(h0-h2);a=mix(q0,q1,t);b=mix(q0,q2,u);oa=mix(r0,r1,t);ob=mix(r0,r2,u);n=normalize(n0+n1+n2);
  }else{
    a=p0;b=p1;oa=aP0.xyz;ob=aP1.xyz;n=n0;pa=aN2.x;pb=aN2.y;
    if(aPen.y>1.5){float f=dot(n0,normalize(uEye-p0));if(uLoose>.5||(aPen.y<2.5?abs(f-.04)>.2:f<.35))return;thin=aPen.y<2.5?1.:smoothstep(.35,.6,f);}
  }
  vec4 A=uVP*vec4(a,1),B=uVP*vec4(b,1);if(A.w<.01||B.w<.01)return;
  vec2 p=A.xy/A.w*uRes,q=B.xy/B.w*uRes,d=q-p;float l=length(d);if(l<1e-4)return;d/=l;vec2 m=vec2(-d.y,d.x);
  bool end=(gl_VertexID&2)!=0;float side=(gl_VertexID&1)!=0?1.:-1.;vec3 o=end?ob:oa;vec4 C=end?B:A;float press=end?pb:pa;
  // the hand: slow changes of weight along the form, heavier where it turns from the light
  float slow=noise(o.xy*34.+o.z*21.+3.),fine=noise(o.xy*140.+o.z*90.),turned=clamp(.5-.5*dot(n,normalize(vec3(-.55,.62,.56))),0.,1.);
  float w=uPen*aPen.x*mix(.5,1.,set.x)*(.50+.42*slow+.22*fine)*(.72+turned*.85)*mix(.45,1.,press);vPress=(.46+.34*slow+turned*.24)*mix(.5,1.,set.x)*press*thin;
  vec2 off=vec2(noise(o.xy*60.+o.z*40.)-.5,noise(o.yx*60.+o.z*40.+9.)-.5)*uPen*1.1;
  if(uLoose>.5){if(set.x<.5||aPen.y>.5)return;float h=uLoose*13.;w*=.6;vPress*=.62*smoothstep(.40,.66,noise(o.xy*5.5+o.z*4.+h));off=vec2(noise(o.xy*7.+o.z*5.+h)-.5,noise(o.yx*7.+o.z*5.+4.+h)-.5)*uPen*7.;}
  vInk=w*.5;vSide=side*(w*.5+.75);vShow=set.w;vAt=vec2(o.x+o.z*.8,o.y)*1.5+m*vSide*1.5/uUnit;
  vec2 z=off+m*vSide+d*(end?1.:-1.)*min(w*.3,l*.5+.3);gl_Position=vec4(C.xy+z/uRes*C.w,set.y>.5?C.z*.02-.9702*C.w:C.z-.00012*C.w,C.w);
}`;
const SOFT_F = `#version 300 es
precision highp float;in float vSide,vInk,vPress;in vec2 vAt;flat in float vShow;out vec4 o;${LEAD}
void main(){float e=clamp(vInk+.6-abs(vSide),0.,1.),k=e*mix(lead(vAt,vPress),clamp(vPress*.85,0.,1.),.5)*vShow;if(k<.02)discard;o=vec4(GRAPHITE*.92,k);}`;
const DARK_V = `#version 300 es
precision highp float;layout(location=0) in vec3 aPos;layout(location=4) in vec3 aKind;uniform mat4 uSun;${PART}${LEAF}
void main(){vec4 w=aKind.x>8.5?vec4(leaf(aPos),1):(aKind.x<-.5?softM(aKind.z,aKind.y):partM(aKind.z))*vec4(aPos,1);gl_Position=(aKind.x>1.5&&aKind.x<2.5)?vec4(2,2,2,1):uSun*w;}`;
const DARK_F = `#version 300 es
precision mediump float;void main(){}`;

export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const move = (x, y, z, sx = 1, sy = sx, sz = sx) => new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1]);
export const turnY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
export const turnX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function look(eye, at, up = [0, 1, 0]) {
  const z = unit(eye.map((v, i) => v - at[i])), x = unit(cross(up, z)), y = cross(z, x), d = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
}
const SUN = (() => { // looking along the light, which comes over the reader's left shoulder from behind the book
  const v = look([-1.35, 3, -1.05], [0, 0, 0]), r = 1.62, n = 0.5, f = 6.5;
  return mul(new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]), v);
})();

/** Returns null where WebGL2 is missing, so the page can fall back to the plain graph. */
export function createInk(canvas, mesh, parts, onReady) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); const at = {};
    return { p, u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) };
  };
  const surf = program(SURF_V, SURF_F), line = program(LINE_V, LINE_F), dark = program(DARK_V, DARK_F), soft = mesh.soft?.length ? program(SOFT_V, SOFT_F) : null;
  const vao = (data, index, sizes) => {
    const a = gl.createVertexArray(); gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    const stride = sizes.reduce((x, y) => x + y) * 4; let off = 0;
    sizes.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride, off); off += s * 4; });
    return { a, n: index.length };
  };
  const S = vao(mesh.surf, mesh.surfIndex, [3, 3, 2, 3, 3]), L = vao(mesh.line, mesh.lineIndex, [3, 3, 3, 3, 4, 2]);
  const softs = soft && (() => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, mesh.soft, gl.STATIC_DRAW); [4, 4, 4, 4, 4, 4, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 104, i * 16); gl.vertexAttribDivisor(i, 1); }); return { a, n: mesh.soft.length / 26 }; })();
  const count = parts.length / 20, tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 5, count);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  const Z = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)), shade = gl.createTexture(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shade); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, Z, Z);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0); gl.drawBuffers([gl.NONE]);
  const tooth = gl.createTexture(), pic = new Image(); gl.bindTexture(gl.TEXTURE_2D, tooth); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([128]));
  pic.onload = () => { if (gl.isContextLost()) return; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tooth); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); onReady?.(); }; pic.src = toothSrc;
  gl.enable(gl.DEPTH_TEST);
  return {
    draw({ vp, eye, leaf, time, glow, glow2, pen, unit, feet, dusk = 0 }) {
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tooth);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 5, count, gl.RGBA, gl.FLOAT, parts);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
      gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, Z, Z); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(dark.p); gl.uniformMatrix4fv(dark.u('uSun'), false, SUN); gl.uniform1i(dark.u('uParts'), 0); gl.uniform4fv(dark.u('uLeaf'), leaf);
      gl.bindVertexArray(S.a); gl.drawElements(gl.TRIANGLES, S.n, gl.UNSIGNED_INT, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.845 * (1 - 0.2 * dusk), 0.79 * (1 - 0.248 * dusk), 0.7 * (1 - 0.2 * dusk), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, shade);
      gl.useProgram(surf.p); gl.uniformMatrix4fv(surf.u('uVP'), false, vp); gl.uniformMatrix4fv(surf.u('uSun'), false, SUN); gl.uniform1i(surf.u('uParts'), 0); gl.uniform1i(surf.u('uShade'), 1);
      gl.uniform3fv(surf.u('uEye'), eye); gl.uniform1f(surf.u('uTime'), time); gl.uniform1f(surf.u('uTexel'), 1 / Z); gl.uniform4fv(surf.u('uGlow'), glow); gl.uniform4fv(surf.u('uGlow2'), glow2); gl.uniform4fv(surf.u('uLeaf'), leaf); gl.uniform1i(surf.u('uTooth'), 2); gl.uniform4fv(surf.u('uFeet'), feet ?? NOFEET); gl.uniform1f(surf.u('uDusk'), dusk); gl.uniform1f(surf.u('uFine'), Math.min(1, Math.max(0.5, unit / 520))); gl.uniform1f(surf.u('uGap'), Math.max(0.0046, 3.5 / unit));
      gl.drawElements(gl.TRIANGLES, S.n, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(line.p); gl.uniformMatrix4fv(line.u('uVP'), false, vp); gl.uniform3fv(line.u('uEye'), eye); gl.uniform2f(line.u('uRes'), canvas.width / 2, canvas.height / 2); gl.uniform1f(line.u('uPen'), pen); gl.uniform1i(line.u('uParts'), 0); gl.uniform1i(line.u('uTooth'), 2); gl.uniform1f(line.u('uUnit'), unit * canvas.width / canvas.clientWidth);
      gl.bindVertexArray(L.a); if (unit > 320) gl.drawElementsInstanced(gl.TRIANGLES, L.n, gl.UNSIGNED_INT, 0, 2); /* the loose second stroke is thinner than a pixel on a phone */ else gl.drawElements(gl.TRIANGLES, L.n, gl.UNSIGNED_INT, 0);
      if (soft) {
        gl.useProgram(soft.p); gl.uniformMatrix4fv(soft.u('uVP'), false, vp); gl.uniform3fv(soft.u('uEye'), eye); gl.uniform2f(soft.u('uRes'), canvas.width / 2, canvas.height / 2); gl.uniform1f(soft.u('uPen'), pen); gl.uniform1i(soft.u('uParts'), 0); gl.uniform1i(soft.u('uTooth'), 2); gl.uniform1f(soft.u('uUnit'), unit * canvas.width / canvas.clientWidth);
        gl.bindVertexArray(softs.a); for (const loose of unit > 320 ? [1, 0] : [0]) { gl.uniform1f(soft.u('uLoose'), loose); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, softs.n); }
      }
    },
  };
}
