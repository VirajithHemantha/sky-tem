const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const sections=all('section'),scenes=all('.scene'),photos=all('#sky img'),links=all('nav a'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}, set=(el,k,v)=>el.style.setProperty(k,v);

/* ---- words ---- */
all('.names').forEach(el=>{let n=0;
  el.innerHTML=['Dhanuka','&','Ama'].map(w=>'<span>'+(w==='&'?`<i style="--n:${n++}"><em>&amp;</em></i>`:[...w].map(c=>`<i style="--n:${n++}">${c}</i>`).join(''))+'</span>').join(' ');
  [...el.children].forEach(c=>c.setAttribute('aria-hidden','true'))});

const schedule=[['8:30 AM','Guest arrival'],['9:00 AM','Wedding begins'],['9:15 AM','Engagement'],['9:45 AM','Poruwa ceremony'],['3:30 PM','Going away'],['4:00 PM','End of celebration']];
$('#events').innerHTML=schedule.map(([time,title])=>`<li><b>${time}</b><span>${title}</span></li>`).join('');

const wedding=Date.parse('2027-03-27T09:00:00+05:30');
$('#clock').innerHTML=['Days','Hours','Mins','Secs'].map(x=>`<div><b>00</b><small>${x}</small></div>`).join('');
const flaps=all('#clock b');
function countdown(){
  const s=Math.max(0,Math.floor((wedding-Date.now())/1000));
  if(!s){$('#clock').textContent='27 March 2027';return}
  [s/86400,s/3600%24,s/60%60,s%60].forEach((v,i)=>{const t=String(Math.floor(v)).padStart(2,'0'),b=flaps[i];
    if(b.textContent!==t){b.textContent=t;b.classList.remove('flip');void b.offsetWidth;b.classList.add('flip')}});
}
countdown();setInterval(countdown,1000);

/* ---- the film: 240 frames at 24 fps, moved by scrolling ---- */
const ride=$('#ride'),source='flight-scrub.mp4',ambient=$('#ambient').getContext('2d');
let target=0;
function mood(){const from=ride.readyState>1?ride:photos[0];if(from===ride||from.complete)try{const w=from.videoWidth||from.naturalWidth,q=from.videoHeight||from.naturalHeight;ambient.drawImage(from,0,0,w*.14,q,0,0,14,48);ambient.drawImage(from,w*.86,0,w*.14,q,14,0,13,48)}catch{}}
function seekFrame(){
  if(ride.seeking||ride.readyState<1||reduce.matches)return;
  const time=(target+.5)/24;
  if(Math.abs(time-ride.currentTime)>.03)ride.currentTime=time;
}
ride.onloadeddata=()=>{ride.classList.add('loaded');mood();seekFrame()};
ride.onseeked=()=>{mood();seekFrame()};
ride.onerror=()=>ride.classList.remove('loaded');
photos[0].complete?mood():photos[0].onload=mood;
async function prepareFlight(){
  if(reduce.matches||ride.src)return;
  if(location.protocol==='file:'){ride.src=source;return}
  try{ // a blob can be searched backwards even where the server has no byte ranges
    const r=await fetch(source);if(!r.ok)throw Error();
    ride.src=URL.createObjectURL(await r.blob());
  }catch{ride.src=source}
}
prepareFlight();reduce.addEventListener('change',prepareFlight);

/* ---- flight path ---- */
const flown=$('#flown'),jet=$('#arcJet'),L=flown.getTotalLength(),steps=schedule.length-1;
flown.style.strokeDasharray=L;
$('#stops').innerHTML=schedule.map((_,i)=>{const p=flown.getPointAtLength(L*i/steps);return `<circle cx="${p.x}" cy="${p.y}" r="4.5"/>`}).join('');
const stops=all('#stops circle'),rows=all('#events li'),now=$('#now');let stop=-1;
function flyTo(t){
  const p=flown.getPointAtLength(L*t),a=flown.getPointAtLength(Math.max(0,L*t-2)),b=flown.getPointAtLength(Math.min(L,L*t+2));
  jet.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3}) scale(1.15)`);
  flown.style.strokeDashoffset=L*(1-t);
  const k=Math.floor(t*steps+.06);if(k===stop)return;stop=k;
  [stops,rows].forEach(x=>x.forEach((e,i)=>e.classList.toggle('past',i<=k)));
  now.children[0].textContent=schedule[k][0];now.children[1].textContent=schedule[k][1];
  now.classList.remove('swap');void now.offsetWidth;now.classList.add('swap');
}

/* ---- the heart ---- */
const heart=$('#heartLine'),pen=$('#heartJet'),HL=heart.getTotalLength();heart.style.strokeDasharray=HL;
function writeHeart(t){
  const p=heart.getPointAtLength(HL*t),a=heart.getPointAtLength(Math.max(0,HL*t-2)),b=heart.getPointAtLength(Math.min(HL,HL*t+2));
  heart.style.strokeDashoffset=HL*(1-t);
  pen.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3})`);
}

/* ---- measuring ---- */
const keys=[0,.162,.357,.551,.746,.94,1],hold=[0,.7,1,.6,.8,1]; // place in the film at each section; where the menu stops
let h=innerHeight,edge=[],max=1;
const stub=$('.stub'),pass=$('.pass');
function measure(){
  h=innerHeight;max=Math.max(1,document.documentElement.scrollHeight-h);
  edge=sections.map((s,i)=>i?s.offsetTop-h*.5:-h);edge.push(max+h);
  set(stub,'--gap',(pass.offsetTop+pass.offsetHeight-stub.offsetTop)+'px');
}
const inside=i=>[edge[i]+h*.34,edge[i+1]-h*.34];
const spot=i=>{if(!i)return 0;const [a,b]=inside(i);return Math.min(max,a+(b-a)*hold[i])};

/* ---- one frame ---- */
let y=scrollY,speed=0,last=performance.now(),active=-1,flying=false;
const hud=$('#hud span');
function film(y){
  let i=0;while(i<5&&y>=sections[i+1].offsetTop)i++;
  const a=sections[i].offsetTop,b=i<5?sections[i+1].offsetTop:max;
  return keys[i]+(keys[i+1]-keys[i])*clamp((y-a)/Math.max(1,b-a));
}
function paint(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;
  const old=y;y+=(scrollY-y)*(reduce.matches?1:1-Math.exp(-dt*8));if(Math.abs(scrollY-y)<.4)y=scrollY;
  speed+=((y-old)/h-speed)*.3;
  const f=film(y);target=Math.round(f*239);seekFrame();
  let idx=0;
  scenes.forEach((s,i)=>{
    const enter=i?ease((y-edge[i])/(h*.34)):1,leave=i<5?ease((y-edge[i+1]+h*.34)/(h*.34)):0,on=y>=edge[i]&&y<edge[i+1]&&leave<1;
    if(y>=edge[i])idx=i;
    s.classList.toggle('on',on);if(!on&&i<5&&i){s.classList.remove('done');return}
    set(s,'--in',enter.toFixed(3));set(s,'--out',leave.toFixed(3));
    const [a,b]=inside(i),q=clamp((y-a)/(b-a));
    if(i===1)set(stub,'--tear',ease((y-edge[1]-h*.16)/(h*.42)).toFixed(3)); // the ticket tears as it arrives
    if(i===2)flyTo(clamp(q/.9));
    if(i===3)s.classList.toggle('done',q>.12);
    if(i===4){writeHeart(ease(q/.7));s.classList.toggle('done',q>.62)}
    if(i===5)s.classList.toggle('lit',enter>.35);
    if(!i)s.classList.toggle('lit',flying);
  });
  if(idx!==active){active=idx;links.forEach((a,i)=>a.classList.toggle('on',idx===i));
    if(reduce.matches||!ride.src)photos.forEach((p,i)=>p.style.opacity=i<=idx?1:0)}
  hud.textContent=f>.97?'Arrived':(Math.round(380*Math.pow(1-f,1.15))*100).toLocaleString('en-US')+' ft';
  if(!reduce.matches)air(t/1000,dt);
  requestAnimationFrame(paint);
}

/* ---- the air: petals, clouds to fly through, golden sparks ---- */
const cv=$('#fx'),c=cv.getContext('2d');let W,H,D;
const sprite=(w,hh,draw)=>{const s=document.createElement('canvas');s.width=w;s.height=hh;draw(s.getContext('2d'));return s};
let seed=9;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const puff=k=>sprite(160,120,g=>{ // summed as numbers, so the soft edges stay smooth
  const blobs=Array.from({length:46},()=>{const a=rnd()*6.28,r=Math.sqrt(rnd());return [80+Math.cos(a)*r*46,62+Math.sin(a)*r*25,14+rnd()*20]}),im=g.createImageData(160,120),low=[[255,205,186],[226,188,222],[255,220,190]][k];
  for(let y=0,o=0;y<120;y++)for(let x=0;x<160;x++,o+=4){let d=0;for(const [u,v,s] of blobs){const q=((x-u)**2+(y-v)**2)/(s*s);if(q<1)d+=(1-q)*(1-q)*.3}
    const m=clamp((y-48)/50);for(let j=0;j<3;j++)im.data[o+j]=[255,250,245][j]*(1-m)+low[j]*m;im.data[o+3]=255*(1-Math.exp(-d))+rnd()*1.5-.75}
  g.putImageData(im,0,0)});
const puffs=[puff(0),puff(1),puff(2)];
const petal=(a,b)=>sprite(48,48,g=>{const q=g.createLinearGradient(8,4,40,44);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();g.moveTo(24,3);g.bezierCurveTo(46,10,42,38,24,45);g.bezierCurveTo(8,38,4,12,24,3);g.fill()});
const petals=[petal('#fff','#ffdccf'),petal('#fff6ee','#f7b9bf'),petal('#fffaf0','#ffe3b0')];
const glow=sprite(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fffbe8');q.addColorStop(.25,'rgba(255,214,130,.9)');q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.fillRect(0,0,32,32)});
const drift=Array.from({length:26},(_,i)=>({x:rnd(),y:rnd(),z:.35+rnd()*rnd()*1.5,s:rnd()*6.28,k:i%3}));
const bank=Array.from({length:16},(_,i)=>({a:i*2.4+rnd(),r:.16+rnd()*.5,s:.5+rnd()*.6,k:i%3}));
let sparks=[],next=0;
function size(){D=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;measure()}
function air(t,dt){
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
  const R=Math.hypot(W,H)/2;
  [1,2,3].forEach(i=>{ // clouds sweep past between scenes
    const q=(y-edge[i])/(h*.42);if(Math.abs(q)>1)return;
    const power=(1-q*q)*[0,.95,.9,.5][i];
    bank.forEach(b=>{const grow=Math.exp(q*1.1),r=(b.r+.1)*R*grow,s=b.s*R*1.15*grow;
      c.globalAlpha=power*.8;c.drawImage(puffs[b.k],W/2+Math.cos(b.a+i)*r-s/2,H*.5+Math.sin(b.a+i)*r-s*.375,s,s*.75)});
  });
  const wind=1+Math.min(5,Math.abs(speed)*90);
  drift.forEach(p=>{
    p.x+=dt*(.035+.02*Math.sin(t*.7+p.s))*p.z*wind;p.y+=dt*.045*p.z-speed*p.z*.55;
    if(p.x>1.1)p.x=-.1;if(p.y>1.1)p.y=-.1;if(p.y<-.1)p.y=1.1;
    const s=10+p.z*13;c.save();c.translate(p.x*W+mx*p.z*-14,p.y*H+my*p.z*-10);c.rotate(p.s+t*.5*p.z);c.scale(1,.35+.65*Math.abs(Math.sin(t*.9+p.s)));
    c.globalAlpha=p.z>1.25?.5:.85;c.drawImage(petals[p.k],-s/2,-s/2,s,s);c.restore()});
  if(active===5&&y>edge[5]+h*.3){
    if(t>next){next=t+.55+Math.random()*.6;const x=(.12+Math.random()*.76)*W,yy=(.08+Math.random()*.24)*H,n=38,v=Math.min(W,H)*(.16+Math.random()*.14);
      for(let i=0;i<n;i++){const a=i/n*6.283,u=v*(.75+Math.random()*.35);sparks.push({x,y:yy,u:Math.cos(a)*u,v:Math.sin(a)*u,l:1})}}
  }
  c.globalCompositeOperation='lighter';
  sparks=sparks.filter(p=>(p.l-=dt*.62)>0);
  sparks.forEach(p=>{p.u*=1-dt*1.5;p.v=p.v*(1-dt*1.5)+dt*26;p.x+=p.u*dt;p.y+=p.v*dt;const s=3+p.l*7;c.globalAlpha=p.l*(.65+.35*Math.sin(t*30+p.u));c.drawImage(glow,p.x-s/2,p.y-s/2,s,s)});
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
}
let mx=0,my=0;
const lean=(a,b)=>{mx=clamp(a,-1,1);my=clamp(b,-1,1);set(document.documentElement,'--mx',mx.toFixed(3));set(document.documentElement,'--my',my.toFixed(3))};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!reduce.matches)lean(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)},{passive:true});
addEventListener('deviceorientation',e=>{if(e.gamma!=null&&!reduce.matches&&matchMedia('(pointer:coarse)').matches)lean(e.gamma/30,(e.beta-45)/40)});
addEventListener('resize',size);document.fonts?.ready.then(measure);

/* ---- boarding ---- */
history.scrollRestoration='manual';
const song=$('#song'),cabin=$('#cabin');
async function sound(){
  if(song.paused){try{await song.play()}catch{return}}else song.pause();
  $('#sound').textContent=song.paused?'♫':'Ⅱ';$('#sound').ariaLabel=song.paused?'Play music':'Pause music';
}
$('#sound').onclick=sound;
function board(quick){
  if(flying)return;flying=true;document.body.classList.remove('boarding');cabin.classList.add('open');
  if(quick)cabin.remove();else setTimeout(()=>cabin.remove(),3200);
}
cabin.onclick=()=>{if(!flying){sound();board()}};
size();
const from=sections.findIndex(s=>'#'+s.id===location.hash);
if(from>0){board(true);scrollTo(0,spot(from));y=scrollY}else scrollTo(0,0);
links.forEach((a,i)=>a.onclick=e=>{e.preventDefault();scrollTo({top:spot(i),behavior:reduce.matches?'auto':'smooth'})});
requestAnimationFrame(paint);

/* ---- reply ---- */
const reply=n=>{$('#rsvp select').selectedIndex=n;$('#status').textContent='';$('#rsvp').showModal()};
$('#reply').onclick=()=>reply(0);$('#decline').onclick=()=>reply(2);
$('#close').onclick=()=>$('#rsvp').close();
$('form').onsubmit=async e=>{
  e.preventDefault();
  const f=new FormData(e.target),text='Wedding RSVP for Dhanuka & Ama, 27 March 2027 — '+f.get('guest')+' · '+f.get('answer');
  try{
    if(navigator.share){await navigator.share({text});$('#rsvp').close()}
    else{await navigator.clipboard.writeText(text);$('#status').textContent='Reply copied. Paste it into a message to the couple.'}
  }catch(err){if(err.name!=='AbortError')$('#status').textContent=text}
};
