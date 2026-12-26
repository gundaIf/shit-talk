/* The painter. The scene is drawn small and hidden, then repainted on screen with thousands of dabs:
   big loose ones first, smaller ones on top, tiny ones only where there is something to describe. */
const MONET=(()=>{const c=document.getElementById('bg'),g=c.getContext('webgl2',{antialias:false,alpha:false});
if(!g)return{draw(src,o){const x=c.getContext('2d');c.width=o.W;c.height=o.H;const q=x.createLinearGradient(0,0,0,o.H);o.pal.slice(0,2).forEach((p,i)=>q.addColorStop(i,`rgb(${p.map(v=>v*255|0)})`));x.fillStyle=q;x.fillRect(0,0,o.W,o.H);x.drawImage(src,0,0,o.W,o.H)}};
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;'+s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))console.error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}return{p,u}};
const NOI=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
/* light and air */
const AIR=prog('void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}',NOI+`uniform vec2 r,m;uniform float t,s,hz,cam;uniform vec3 a,b,c;out vec4 O;
float f(vec2 p){float v=0.,k=.5;for(int i=0;i<4;i++){v+=k*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;k*=.5;}return v;}
void main(){vec2 u=gl_FragCoord.xy/r;float y=1.-u.y,as=r.x/r.y;float wa=smoothstep(hz-.02,hz+.03,y);vec2 p=vec2(u.x*as,u.y)*mix(vec2(1.7,2.3),vec2(1.2,7.),wa)+vec2(cam,0.);
vec2 d=vec2((u.x-m.x)*as,u.y-1.+m.y);p+=d*exp(-dot(d,d)*7.)*1.2;
vec2 w=vec2(f(p+t*.045),f(p*1.1+vec2(5.2,1.3)-t*.035));float v=f(p+2.1*w+t*.02),z=f(p*1.6-1.5*w+9.);
vec3 o=mix(a,b,smoothstep(.0,1.,y+(v-.47)*.8));o=mix(o,c,smoothstep(.46,.8,z+.14*y)*.7);o=mix(o,mix(a,vec3(1.),.35),smoothstep(.5,.78,v)*.38);O=vec4(o,1.);}`);
/* one dab of paint: bristles, a loaded edge, light from the top left */
const DAB=NOI+`in vec2 q;in vec3 col;in float al;in float sd;in vec2 ax;uniform float dt;out vec4 O;
void main(){float e=q.y*q.y,br=ns(vec2(q.y*7.+sd*91.,q.x*1.1+sd*37.)),b2=ns(vec2(q.y*7.+sd*91.+.9,q.x*1.1+sd*37.)),en=abs(q.x)+(.5-br)*.42;
float a=smoothstep(1.,.4,sqrt(e)+(.5-br)*.25)*smoothstep(1.05,.5,en);if(a*al<.04)discard;
float rel=(br-b2)*1.0+q.y*-.16*(ax.x-ax.y*.6);vec3 c=col*(1.+rel*.24)+max(rel,0.)*.03;
vec2 w=gl_FragCoord.xy/dt;c*=.965+.06*sin(w.x*2.1)*sin(w.y*2.1);O=vec4(c,a*al);}`;
const ST=prog(NOI+`uniform vec2 r;uniform float cell,t,lay,hz,lt,pr,tn;uniform int cols,rows;uniform float cam;uniform vec3 pa;uniform vec4 bx;uniform sampler2D A,S;out vec2 q,ax;out vec3 col;out float al,sd;
vec3 h3(float n){return fract(sin(vec3(n,n+17.3,n+41.7))*vec3(43758.5453,22578.1459,19642.3490));}
vec4 sc(vec2 p){vec2 u=clamp(p/r,.001,.999);vec4 s=texture(S,u);return vec4(texture(A,vec2(u.x,1.-u.y)).rgb*(1.-s.a)+s.rgb,s.a);}
float L(vec2 p){return dot(sc(p).rgb,vec3(.35,.5,.25));}
void main(){int n=cols*rows;int id=int((uint(gl_InstanceID)*48611u+uint(lay)*977u)%uint(n));float fc=floor(cam/cell),wc=fc+mod(float(id%cols)-fc,float(cols)),rw=float(id/cols);vec3 h=h3(mod(wc,977.)*1.37+rw*57.31+lay*31.7);sd=h.z;vec2 ij=vec2(wc-cam/cell,rw);
vec2 p=(ij+h.xy*1.3-.65)*cell;float life=fract(t*(.05+.07*h.z)+h.x*9.);
vec4 s0=sc(p);float e=max(3.,cell*.55);vec2 gr=vec2(L(p+vec2(e,0))-L(p-vec2(e,0)),L(p+vec2(0,e))-L(p-vec2(0,e)));float gm=length(gr);
float wa=smoothstep(hz-.03,hz+.02,p.y/r.y);float fl=mix((ns((p+vec2(cam,0.))*.0035+t*.02)-.5)*1.1-.22+(h.y-.5)*.75,(h.y-.5)*.16,wa*(1.-s0.a*.5));
float an=mix(fl,atan(gr.y,gr.x)+1.5708,step(.07,gm));vec2 d=vec2(cos(an),sin(an));ax=vec2(d.x,d.y);
p+=d*(life-.5)*cell*1.5*(1.-.7*step(.07,gm));s0=sc(p);
vec2 m2=smoothstep(bx.xy-vec2(150.,120.),bx.xy+vec2(4.,8.),p)*smoothstep(bx.zw+vec2(150.,120.),bx.zw-vec2(4.,8.),p);float mk=m2.x*m2.y;mk*=mk;
float keep=1.;if(lay>1.5)keep=smoothstep(.035,.09,gm+s0.a*.05);if(lay>2.5)keep=step(.3,s0.a);keep*=1.-step(.5,mk)*step(1.5,lay)*.0;
vec3 c=s0.rgb;float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,1.14);c=mix(c,vec3(.24,.24,.5),smoothstep(.34,.0,l)*.5);
float j=(1.-.72*mk)*(lay>1.5?.5:.8)*(1.-.62*s0.a);vec3 k=h3(sd*77.+3.);
c+=(k.x<.3?vec3(.11,.05,-.09):k.x<.55?vec3(-.03,-.04,.13):k.x<.75?vec3(-.07,.07,-.01):vec3(.09,-.03,.05))*j*(.5+k.y);c*=1.+(k.z-.5)*.2*j;
vec3 pt=mix(pa*.52+vec3(.02,.02,.08),mix(pa,vec3(1.,.965,.9),.84),tn);c=mix(c,pt,mk*mix(.5,.6,tn));
col=clamp(c,0.,1.);float env=smoothstep(0.,.18,life)*smoothstep(1.,.82,life);al=(lay<.5?1.:(lay>1.5?.9:.72)*env);
vec2 v=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.);q=v;float ln=cell*(.62+.5*h.y)*mix(1.,1.45,wa*(1.-s0.a)),wd=cell*(.36+.2*h.x);
if(keep<.5||(pr>.5&&lay<.5&&false)){gl_Position=vec4(2.);return;}
vec2 o=p+d*v.x*ln+vec2(-d.y,d.x)*v.y*wd;gl_Position=vec4(o.x/r.x*2.-1.,1.-o.y/r.y*2.,0.,1.);}`,DAB);
/* the 1,154 lights, now dabs of pure colour */
const LI=prog(`layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec2 cc;uniform vec2 r;uniform float un,ha;uniform sampler2D S;out vec2 q,ax;out vec3 col;out float al,sd;
void main(){vec2 v=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.);q=v;vec2 d=vec2(cos(b.x),sin(b.x));ax=d;col=b.yzw;al=cc.x;sd=cc.y;if(un>.5)al*=1.-un*step(.45,texture(S,clamp(a.xy/r,0.,1.)).a)*(1.-step(1.5,cc.y));
float k=1.;if(ha>.5){k=1.9;al*=.2;}if(al<.03||a.z<.1){gl_Position=vec4(2.);return;}vec2 o=a.xy+d*v.x*a.z*k+vec2(-d.y,d.x)*v.y*a.w*k;gl_Position=vec4(o.x/r.x*2.-1.,1.-o.y/r.y*2.,0.,1.);}`,DAB);
const tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
const tA=tex();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,128,128,0,g.RGBA,g.UNSIGNED_BYTE,null);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tA,0);const tS=tex();
const v0=g.createVertexArray(),v1=g.createVertexArray(),bu=g.createBuffer();g.bindVertexArray(v1);g.bindBuffer(g.ARRAY_BUFFER,bu);[[0,4,0],[1,4,16],[2,2,32]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,40,o);g.vertexAttribDivisor(i,1)});
g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
/* film light: bloom, sun shafts through the scene, thick paint catching the light, a soft lens */
const FS='void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}';
const BR=prog(FS,`uniform sampler2D A;uniform vec2 r;uniform float th;out vec4 O;void main(){vec2 u=gl_FragCoord.xy/r,d=1./r*.5;vec3 c=(texture(A,u+d).rgb+texture(A,u-d).rgb+texture(A,u+vec2(d.x,-d.y)).rgb+texture(A,u+vec2(-d.x,d.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));O=vec4(c*smoothstep(th,th+.24,dot(c,vec3(.42,.42,.16))*.6+l*.4),1.);}`);
const BL=prog(FS,`uniform sampler2D A;uniform vec2 r,d;out vec4 O;void main(){vec2 u=gl_FragCoord.xy/r;vec3 c=texture(A,u).rgb*.2;for(int i=1;i<6;i++){float k=.16-.024*float(i);vec2 o=d/r*float(i)*1.5;c+=(texture(A,u+o).rgb+texture(A,u-o).rgb)*k;}O=vec4(c/1.08,1.);}`);
const PO=prog(FS,NOI+`uniform sampler2D A,S,G;uniform vec2 r;uniform vec4 su;uniform float t,lt,dt;uniform vec3 sc;out vec4 O;
void main(){vec2 u=gl_FragCoord.xy/r;vec2 px=dt*1.1/r;vec3 c=texture(A,u).rgb;vec3 w=vec3(.3,.55,.15);
float a=dot(texture(A,u+vec2(-px.x,px.y)).rgb,w),b=dot(texture(A,u+vec2(px.x,-px.y)).rgb,w);c*=1.+clamp((b-a)*.9,-.13,.16);
vec2 s=vec2(su.x,1.-su.y),d=u-s;d.x*=r.x/r.y;float q=length(d);vec2 st=(s-u)/22.;vec2 p=u+st*h1(gl_FragCoord.xy);float sh=0.,k=1.;for(int i=0;i<20;i++){sh+=(1.-texture(S,vec2(p.x,1.-p.y)).a)*k;k*=.93;p+=st;}sh/=11.;
float an=atan(d.y,d.x);float ray=.55+.45*ns(vec2(an*9.,t*.12))*ns(vec2(an*23.+4.,t*.2))*2.6;
vec3 L=mix(vec3(.75,.85,1.),vec3(1.,.8,.5),step(.3,su.y)*.9+.1);
c+=L*sh*ray*su.z*exp(-q*2.1)*mix(.36,.16,lt);c+=L*su.z*(exp(-q*q*260.)*.7+exp(-q*8.)*.26)*(1.-texture(S,vec2(u.x,1.-u.y)).a*.75);
c+=texture(G,u).rgb*mix(.42,.1,lt);
c=mix(c,vec3(1.)-exp(-(c-.72)*3.4)*.28,step(.72,c));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.34);float l=dot(c,w);c=mix(c*vec3(.96,.98,1.06),c*vec3(1.04,1.,.95),smoothstep(.2,.8,l));c=mix(vec3(dot(c,w)),c,1.14);
vec2 v=u-.5;c*=1.-dot(v,v)*.5;O=vec4(clamp(c,0.,1.),1.);}`);
const mkT=()=>{const t=tex(),f=g.createFramebuffer();return{t,f,w:0,h:0}},fit=(o,w,h)=>{if(o.w===w&&o.h===h)return;o.w=w;o.h=h;g.bindTexture(g.TEXTURE_2D,o.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,o.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o.t,0)};
const F0=mkT(),F1=mkT(),F2=mkT();
const DE=prog(FS,`uniform sampler2DArray Q;uniform sampler2D P,E;uniform vec2 r,c,pc,ec;uniform float S,roll,T,al,G,N,t;uniform vec4 bx;uniform sampler2D V0;uniform vec3 vw;out vec4 O;
const vec3 LU=vec3(.32,.52,.16);float hh(vec2 p,float k){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+k*.137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 now(vec2 u,float px){vec3 e=textureLod(E,u,max(0.,log2(1024./px))).rgb;if(vw.z<.5)return e;float M=max(vw.x,vw.y);vec2 q=.5+(u-.5)*M/vw.xy,h=.5-abs(q-.5);float m=smoothstep(0.,.0+.07*step(vw.x+1.,M)+.0001,h.x)*smoothstep(0.,.07*step(vw.y+1.,M)+.0001,h.y);return mix(e,textureLod(V0,vec2(q.x,1.-q.y),max(0.,log2(M/px))).rgb,m);}
vec3 pic(float id,vec2 u,float px){return id==-1.?textureLod(P,u,max(0.,log2(1024./px))).rgb:id==-2.?now(u,px):textureLod(Q,vec3(u,id),max(0.,log2(256./px)-.35)).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)-r*.5;float mr=min(r.x,r.y),cs=cos(roll),sn=sin(roll);p=mat2(cs,sn,-sn,cs)*p;vec2 V=(pc+c+p/S)/G;float sz=S*G,id=-1.;vec3 col=pic(-1.,V,sz);
for(int i=0;i<6;i++){sz/=G;if(sz<3.)break;vec2 g=V*G,ce=floor(g),f=g-ce;vec2 m=(ce+.5)/G;vec3 tg=pic(id,m,G);float n;
if(id==-1.&&all(lessThan(abs(ce-pc),vec2(.5))))n=-1.;else if(id==-1.&&all(lessThan(abs(ce-ec),vec2(.5))))n=-2.;else{float be=9.;n=0.;for(int j=0;j<4;j++){float k=floor(hh(ce+id*7.31+3.,float(j)*5.7)*N);vec3 a=textureLod(Q,vec3(.5,.5,k),8.).rgb-tg;float e=dot(a,a)+float(j)*.012*step(.5,1.-T);if(e<be){be=e;n=k;}}}
vec3 tc=pic(n,f,sz);float L=dot(tc,LU);float fr=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float k=(id==-1.?T:.86)*(1.-smoothstep(.1,.72,sz/mr));vec3 nc=mix(tc,col*mix(.5+1.02*L,.8+.42*L,id==-1.?T*T:.3)+(tc-L)*mix(.2,.1,T),k);
float fw=max(.016,1.1/sz);nc=mix(mix(vec3(.1,.07,.16),vec3(.78,.56,.3),smoothstep(.0,fw*.8,fr)*step(9.,sz)*(1.-.6*k)),nc,max(smoothstep(fw*.75,fw*1.35,fr),1.-smoothstep(26.,90.,sz)*(1.-.55*k)*.95));
col=mix(col,nc,smoothstep(4.,15.,sz)*(id==-1.?1.-.25*T:.9));V=f;id=n;}
vec2 u=gl_FragCoord.xy/r;col=mix(col,col*col*(3.-2.*col),.22);col*=1.-dot(u-.5,u-.5)*.55;
vec2 z=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),d=smoothstep(bx.xy-vec2(90.,60.)*r.x/900.-40.,bx.xy+30.,z)*smoothstep(bx.zw+vec2(90.,60.)*r.x/900.+40.,bx.zw-30.,z);col=mix(col,vec3(.08,.07,.24),d.x*d.y*.62);O=vec4(clamp(col,0.,1.),al);}`);
let slow=0,q=1,dT=null;const lv={t:null,w:0,h:0};
return{draw(src,o){const dt=Math.min(devicePixelRatio||1,o.mob?2:1.5)*q,w=Math.round(o.W*dt),h=Math.round(o.H*dt);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.activeTexture(g.TEXTURE0);fit(F0,w,h);fit(F1,w>>3,h>>3);fit(F2,w>>3,h>>3);
 g.bindVertexArray(v0);g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,128,128);g.useProgram(AIR.p);let u=AIR.u;g.uniform2f(u.r,128,128);g.uniform2f(u.m,o.mx,o.my);g.uniform1f(u.t,o.T);g.uniform1f(u.cam,o.cam/o.H*.45);g.uniform1f(u.hz,o.hz);g.uniform3fv(u.a,o.pal[0]);g.uniform3fv(u.b,o.pal[1]);g.uniform3fv(u.c,o.pal[2]);g.drawArrays(g.TRIANGLES,0,3);
 g.bindFramebuffer(g.FRAMEBUFFER,F0.f);g.viewport(0,0,w,h);const m=o.pal[1];g.clearColor(m[0],m[1],m[2],1);g.clear(g.COLOR_BUFFER_BIT);
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tS);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tA);
 g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.useProgram(ST.p);u=ST.u;g.uniform1i(u.A,0);g.uniform1i(u.S,1);g.uniform2f(u.r,o.W,o.H);g.uniform1f(u.t,o.T);g.uniform1f(u.hz,o.hz);g.uniform1f(u.lt,o.lt);g.uniform1f(u.cam,o.cam);g.uniform3fv(u.pa,o.pal[0]);g.uniform1f(u.dt,dt);g.uniform4fv(u.bx,o.box);g.uniform1f(u.tn,o.tn||0);
 (o.mob?[26,14,8,4]:[34,19,10,4.8]).forEach((k,i)=>{const cs=Math.ceil(o.W/k)+2,rs=Math.ceil(o.H/k)+2;g.uniform1f(u.cell,k);g.uniform1f(u.lay,i);g.uniform1i(u.cols,cs);g.uniform1i(u.rows,rs);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,cs*rs);if(i<2){g.uniform1f(u.lay,i+.25);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,cs*rs)}});
 g.useProgram(LI.p);u=LI.u;g.uniform2f(u.r,o.W,o.H);g.uniform1f(u.un,o.un);g.uniform1i(u.S,1);g.uniform1f(u.dt,dt);g.bindVertexArray(v1);g.bindBuffer(g.ARRAY_BUFFER,bu);g.bufferData(g.ARRAY_BUFFER,o.LB,g.DYNAMIC_DRAW);for(const k of o.pt?[0]:[1,0]){g.uniform1f(u.ha,k);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,o.N)}
 g.disable(g.BLEND);g.bindVertexArray(v0);g.activeTexture(g.TEXTURE0);const W8=F1.w,H8=F1.h;g.viewport(0,0,W8,H8);g.useProgram(BR.p);g.uniform1i(BR.u.A,0);g.uniform2f(BR.u.r,W8,H8);g.uniform1f(BR.u.th,.6+.2*o.lt);g.bindFramebuffer(g.FRAMEBUFFER,F1.f);g.bindTexture(g.TEXTURE_2D,F0.t);g.drawArrays(g.TRIANGLES,0,3);
 g.useProgram(BL.p);g.uniform1i(BL.u.A,0);g.uniform2f(BL.u.r,W8,H8);for(const z of[1,2.4])for(const[a,b,x,y]of[[F1,F2,z,0],[F2,F1,0,z]]){g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.bindTexture(g.TEXTURE_2D,a.t);g.uniform2f(BL.u.d,x,y);g.drawArrays(g.TRIANGLES,0,3)}
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.useProgram(PO.p);u=PO.u;g.uniform1i(u.A,0);g.uniform1i(u.S,1);g.uniform1i(u.G,2);g.bindTexture(g.TEXTURE_2D,F0.t);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,F1.t);g.activeTexture(g.TEXTURE0);g.uniform2f(u.r,w,h);g.uniform4fv(u.su,o.sun);g.uniform1f(u.t,o.T);g.uniform1f(u.lt,o.lt);g.uniform1f(u.dt,dt);g.drawArrays(g.TRIANGLES,0,3);
},
deepInit(at,us,nw,n){try{g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);const mk=(i,u)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);return t};
const p=mk(us,3),e=mk(nw,4),a=g.createTexture();g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D_ARRAY,a);g.texStorage3D(g.TEXTURE_2D_ARRAY,9,g.RGBA8,256,256,n);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<n;i++){x.drawImage(at,i%10*256,(i/10|0)*256,256,256,0,0,256,256);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,i,256,256,1,g.RGBA,g.UNSIGNED_BYTE,c)}g.generateMipmap(g.TEXTURE_2D_ARRAY);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D_ARRAY,w,g.CLAMP_TO_EDGE);
g.activeTexture(g.TEXTURE0);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);dT={p,e,a,n};return true}catch(e){console.error(e);return false}},
deep(o){if(!dT)return;const dt=Math.min(devicePixelRatio||1,o.mob?2:1.5)*q,w=Math.round(o.W*dt),h=Math.round(o.H*dt);if(o.al>=1&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,c.width,c.height);g.bindVertexArray(v0);if(o.al<1){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)}else g.disable(g.BLEND);if(o.al<1){if(!lv.t){lv.t=g.createTexture()}g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D,lv.t);g.copyTexImage2D(g.TEXTURE_2D,0,g.RGB8,0,0,c.width,c.height,0);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const z of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,z,g.CLAMP_TO_EDGE);lv.w=c.width;lv.h=c.height;lv.a=o.W/o.H}g.useProgram(DE.p);const u=DE.u,k=c.width/o.W;if(lv.t){g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D,lv.t)}g.uniform1i(u.V0,6);g.uniform3f(u.vw,lv.w||1,lv.h||1,lv.t&&Math.abs(lv.a-o.W/o.H)<.02?1:0);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,dT.p);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,dT.e);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D_ARRAY,dT.a);g.activeTexture(g.TEXTURE0);
g.uniform1i(u.P,3);g.uniform1i(u.E,4);g.uniform1i(u.Q,5);g.uniform2f(u.r,c.width,c.height);g.uniform2fv(u.c,o.c);g.uniform2fv(u.pc,o.PC);g.uniform2fv(u.ec,o.EC);g.uniform1f(u.S,o.S*k);g.uniform1f(u.roll,o.roll);g.uniform1f(u.T,o.tint);g.uniform1f(u.al,o.al);g.uniform1f(u.G,11);g.uniform1f(u.N,dT.n);g.uniform4f(u.bx,o.box[0]*k,o.box[1]*k,o.box[2]*k,o.box[3]*k);g.drawArrays(g.TRIANGLES,0,3)},
/* if a phone struggles, paint on a slightly smaller canvas */
pace(ms){slow=slow*.95+ms*.05;if(slow>30&&q>.55){q-=.15;slow=16}}}})();
