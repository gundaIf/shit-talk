/* Paint box: seeded noise, watercolour washes, ink lines, the moving paper behind everything, and the music. */
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const STILL=matchMedia('(prefers-reduced-motion:reduce)').matches;
let _s=1;const seed=n=>_s=Math.imul(n+1,2654435769)|0,R=()=>{_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},G=()=>(R()+R()+R()-1.5)/.87;
const wob=(x,y,t)=>Math.sin(x*1.7+t*.7+Math.sin(y*2.3+t*.4)*1.6)+Math.sin(y*1.9-t*.6+Math.sin(x*1.3-t*.3)*1.8);

/* closed or open smooth curve through points */
const curve=(g,p,closed)=>{const n=p.length,q=i=>closed?p[(i+n)%n]:p[cl(i,0,n-1)];g.moveTo(p[0][0],p[0][1]);for(let i=0;i<(closed?n:n-1);i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}};
const pts=s=>s.trim().split(/\s+/).map(a=>a.split(',').map(Number));
const box=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a,b,c,d]};
/* four corners should stay corners, not turn into a pebble */
const sq=p=>p.length!==4?p:p.flatMap((a,i)=>{const b=p[(i+1)%4],k=.05;return[[mix(a[0],b[0],k),mix(a[1],b[1],k)],[mix(a[0],b[0],.5),mix(a[1],b[1],.5)],[mix(a[0],b[0],1-k),mix(a[1],b[1],1-k)]]});
/* wash: many thin wet layers, each a little different, darker where the water dries at the edge */
const wash=(g,p,col,o={})=>{if(typeof p==='string')p=pts(p);if(!o.r)p=sq(p);const[a,b,c,d]=box(p),sz=Math.sqrt((c-a)*(d-b)),j=(o.j??.022)*sz,n=o.n??9,al=o.a??1;g.save();g.fillStyle=col;
 g.globalAlpha=.62*al;g.beginPath();curve(g,p.map(([x,y])=>[x+G()*j*.35,y+G()*j*.35]),1);g.fill();
 for(let i=0;i<n;i++){g.globalAlpha=.085*al;g.beginPath();curve(g,p.map(([x,y])=>[x+G()*j,y+G()*j]),1);g.fill()}
 g.beginPath();curve(g,p,1);g.clip();
 for(let i=0;i<(o.b??5);i++){const x=mix(a,c,R()),y=mix(b,d,R()),r=sz*(.2+R()*.42),q=g.createRadialGradient(x,y,0,x,y,r),k=i%2?'255,240,210':'78,66,150';q.addColorStop(0,`rgba(${k},${(o.sh??.2)*al})`);q.addColorStop(.75,`rgba(${k},${.1*al})`);q.addColorStop(1,`rgba(${k},0)`);g.globalAlpha=1;g.fillStyle=q;g.fillRect(a,b,c-a,d-b)}
 g.globalAlpha=.16*al;g.lineWidth=Math.max(2,sz*.02);g.strokeStyle='#5a4a94';g.beginPath();curve(g,p,1);g.stroke();g.restore()};
/* ink: a nib that presses and lifts */
const ink=(g,p,w=3,col='#4d4a8c',o={})=>{if(typeof p==='string')p=pts(p);const n=p.length;if(n<2)return;const q=[];const at=i=>o.c?p[(i+n)%n]:p[cl(i,0,n-1)];const m=o.c?n:n-1;for(let i=0;i<m;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),L=Math.max(3,Math.hypot(c[0]-b[0],c[1]-b[1])/7|0);for(let k=0;k<L;k++){const t=k/L,t2=t*t,t3=t2*t;q.push([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t2+(3*b[e]-a[e]-3*c[e]+d[e])*t3)))}}q.push(at(m));
 const f=R()*9;g.save();g.strokeStyle=col;g.lineCap='round';g.globalAlpha*=o.a??.85;for(let i=1;i<q.length;i++){const k=i/q.length,pr=o.c?1:Math.sin(Math.PI*cl(k*.94+.03))**.45;g.lineWidth=w*pr*(.72+.38*Math.sin(i*.33+f));const e=w*.16;g.beginPath();g.moveTo(q[i-1][0]+Math.sin(i*.7+f)*e,q[i-1][1]+Math.cos(i*.6+f)*e);g.lineTo(q[i][0]+Math.sin((i+1)*.7+f)*e,q[i][1]+Math.cos((i+1)*.6+f)*e);g.stroke()}g.restore()};
const slab=(x,y,w,h,k=7)=>[[x+k,y],[x+w/2,y-1],[x+w-k,y],[x+w,y+k],[x+w+1,y+h/2],[x+w,y+h-k],[x+w-k,y+h],[x+w/2,y+h+2],[x+k,y+h],[x,y+h-k],[x-1,y+h/2],[x,y+k]];
/* let the paint run out at one side of the paper */
const fade=(g,x0,y0,x1,y1,w,h)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.save();g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fillStyle=q;g.fillRect(0,0,w,h);g.restore()};
const ell=(x,y,a,b=a,n=10,r=0)=>Array.from({length:n},(_,i)=>{const t=i/n*TAU,c=Math.cos(t)*a,s=Math.sin(t)*b;return[x+c*Math.cos(r)-s*Math.sin(r),y+c*Math.sin(r)+s*Math.cos(r)]});
const both=(g,p,col,o={},w=2.4)=>{p=typeof p==='string'?pts(p):p;p=sq(p);wash(g,p,col,o);ink(g,p,w,o.ink||'#4d4a8c',{c:1,a:.3})};
/* thick limb: a long tapered shape along a line */
const limb=(g,p,w,col)=>{p=typeof p==='string'?pts(p):p;for(const[c,k,a]of[['#4d4a8c',1.1,.35],[col,1,1]]){g.save();g.globalAlpha*=a;g.strokeStyle=c;g.lineWidth=w*k;g.lineCap=g.lineJoin='round';g.beginPath();curve(g,p,0);g.stroke();g.restore()}};
/* paper grain that eats into the pigment */
const grain=document.createElement('canvas');grain.width=grain.height=192;{const g=grain.getContext('2d'),d=g.createImageData(192,192);seed(77);for(let i=0;i<d.data.length;i+=4){const v=R();d.data[i+3]=v>.62?(v-.62)*190:0}g.putImageData(d,0,0)}
const SPR={},cache=new Map();
const sprite=(name,k,v)=>{const id=name+v,c=cache.get(id);if(c&&c.k===k)return c.c;const[w,h,f]=SPR[name],e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const g=e.getContext('2d');g.scale(k,k);seed(name.length*911+v*37+name.charCodeAt(0)*13);f(g);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,e.width,e.height);cache.set(id,{c:e,k});return e};

/* music: plucked strings that wander over slow chords, never the same twice */
const MU={on:false,scene:0,pluck(){} };{let A,out,wet,tm,step=0,ch=0,next=0;const buf={},hz=n=>146.83*2**(n/12),C=[[0,7,12,16,19,24],[-3,4,9,12,16,21],[-7,5,9,12,17,21],[-5,2,7,11,14,19],[-3,4,7,12,19,24],[-7,0,5,9,16,21]];
 const str=n=>{if(buf[n])return buf[n];const sr=A.sampleRate,N=Math.round(sr/hz(n)),L=sr*3.2|0,b=A.createBuffer(1,L,sr),d=b.getChannelData(0);let lp=0;for(let i=0;i<N;i++){lp=lp*.55+(Math.random()*2-1)*.45;d[i]=lp}const k=n>12?.4975:.4988;for(let i=N;i<L;i++)d[i]=(d[i-N]+d[Math.max(0,i-N-1)])*k;for(let i=0;i<L;i++)d[i]*=Math.min(1,(L-i)/sr*2);return buf[n]=b};
 const play=(n,t,v,p)=>{const s=A.createBufferSource(),g=A.createGain(),q=A.createStereoPanner?A.createStereoPanner():A.createGain();s.buffer=str(n);g.gain.value=v;if(q.pan)q.pan.value=p;s.connect(g).connect(q);q.connect(out);q.connect(wet);s.start(t)};
 const pad=(n,t,l)=>{for(const x of[n,n+7,n+12]){const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.value=hz(x)*(1+(Math.random()-.5)*.003);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.028,t+l*.45);g.gain.linearRampToValueAtTime(0,t+l*1.25);o.connect(g);g.connect(wet);g.connect(out);o.start(t);o.stop(t+l*1.3)}};
 const run=()=>{while(next<A.currentTime+.35){const q=MU.scene===17,e=.205,c=C[ch];if(step%12===0)pad(c[0],next,e*12);if(q){if(step%12===0)play(c[3],next,.3,0)}else{const o=[0,3,2,4,3,5,1,4,3,5,2,4][step%12];if(step%12===0||Math.random()<.86)play(c[o],next+Math.random()*.012,(step%6===0?.5:.27)*(.8+Math.random()*.4),(o-2.5)*.18);if(step%12===8&&Math.random()<.4)play(c[5]+(Math.random()<.5?2:-3)+0,next+e*.5,.16,.4)}next+=e;if(++step%12===0&&step%24===0)ch=(ch+1+(Math.random()<.25))%C.length}};
 MU.toggle=()=>{if(!A){A=new(window.AudioContext||window.webkitAudioContext)();out=A.createGain();out.gain.value=.75;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=3400;out.connect(f).connect(A.destination);wet=A.createConvolver();const L=A.sampleRate*2.6|0,b=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}wet.buffer=b;const w=A.createGain();w.gain.value=.32;wet.connect(w).connect(f)}
  MU.on=!MU.on;if(MU.on){A.resume();next=A.currentTime+.08;tm=setInterval(run,90)}else{clearInterval(tm);A.suspend()}return MU.on};
 MU.pluck=(k=0)=>{if(MU.on)play(C[ch][k%6]+12,A.currentTime,.34,0)};document.addEventListener('visibilitychange',()=>{if(!A||!MU.on)return;if(document.hidden){clearInterval(tm);A.suspend()}else{A.resume();next=A.currentTime+.1;tm=setInterval(run,90)}})}
