const env=document.getElementById('env'),dlg=document.querySelector('dialog'),tap=document.querySelector('.tap');
const c=document.querySelector('canvas'),x=c.getContext('2d');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let parts=[],timer;
function size(){c.width=innerWidth;c.height=innerHeight}
size();addEventListener('resize',size);
let rockets=[],flashes=[];
function burst(px=c.width*(.1+Math.random()*.8),py=c.height*(.1+Math.random()*.4)){
  if(still)return;
  const hue=[40,350,205,285,130][Math.random()*5|0],willow=Math.random()<.25;
  const power=Math.min(c.width,700)/110*(.7+Math.random()*.5);
  flashes.push({x:px,y:py,hue,l:1});
  for(let i=0;i<160;i++){
    const a=Math.random()*6.283,s=power*(i<110?.85+Math.random()*.15:Math.random()*.6);
    parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,hue:willow?40:hue,d:willow?.006:.011+Math.random()*.006});
  }
}
function launch(){
  if(still||document.hidden)return;
  const h=c.height,ty=h*(.1+Math.random()*.35);
  rockets.push({x:c.width*(.1+Math.random()*.8),y:h,ty,vy:-Math.sqrt(.24*(h-ty))});
}
function line(x1,y1,x2,y2,w,col){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()}
function frame(){
  x.globalCompositeOperation='destination-out';
  x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,0,c.width,c.height);
  x.globalCompositeOperation='lighter';x.lineCap='round';
  flashes=flashes.filter(f=>f.l>0);
  for(const f of flashes){
    const g=x.createRadialGradient(f.x,f.y,0,f.x,f.y,180);
    g.addColorStop(0,`hsla(${f.hue},100%,75%,${Math.max(f.l,0)*.25})`);g.addColorStop(1,'transparent');
    x.fillStyle=g;x.fillRect(f.x-180,f.y-180,360,360);f.l-=.09;
  }
  rockets=rockets.filter(r=>{
    const y=r.y;r.y+=r.vy;r.vy+=.12;
    line(r.x,y,r.x+Math.random()*2-1,r.y,2,'#ffd9a0');
    if(r.vy<-1)return true;
    burst(r.x,r.y);return false;
  });
  parts=parts.filter(p=>p.l>0);
  for(const p of parts){
    const ox=p.x,oy=p.y;p.vx*=.96;p.vy=p.vy*.96+.05;p.x+=p.vx;p.y+=p.vy;p.l-=p.d;
    if(p.l<.35&&Math.random()<.35)continue;
    line(ox,oy,p.x,p.y,1+p.l,`hsla(${p.hue},100%,${55+p.l**4*40}%,${Math.max(p.l,0)})`);
  }
  requestAnimationFrame(frame);
}
frame();launch();setTimeout(launch,400);setInterval(launch,900);
addEventListener('pointerdown',e=>{if(!e.target.closest('button,dialog'))burst(e.clientX,e.clientY)});
env.onclick=()=>{
  if(env.classList.contains('open'))return;
  env.classList.add('open');tap.style.visibility='hidden';
  timer=setTimeout(()=>{dlg.showModal();dlg.scrollTop=0;burst();burst();burst()},still?0:1300);
};
document.getElementById('close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{env.classList.remove('open');tap.style.visibility=''});