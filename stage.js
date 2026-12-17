(() => {
 const hero=document.getElementById('home'),canvas=hero.querySelector('canvas');
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const palettes=[
   [[255,146,65],[241,50,159],[77,235,255]],
   [[113,232,255],[179,70,255],[255,93,178]],
   [[255,75,72],[255,119,42],[102,152,255]]
 ];
 let swatch=palettes[0].map(c=>c.slice()), target=palettes[0];
 let onScreen=false,w=0,h=0,frame=0,prev=0,time=0;
 const motes=Array.from({length:85},(_,i)=>[Math.random(),Math.random(),.015+Math.random()*.036,Math.random()*6.28,i%3]);
 function draw(){
   if(!w||!h)return;
   ctx.clearRect(0,0,w,h);
   const phone=w<=760, t=time, pi=Math.PI;
   const colors=swatch.map(a=>a.map(Math.round).join(','));
   const tint=(i,a)=>'rgba('+colors[i]+','+a+')';
   function glow(x,y,r,l,angle,index,alpha){
     ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,l);
     let g=ctx.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,tint(index,alpha));g.addColorStop(.42,tint(index,alpha*.38));g.addColorStop(1,tint(index,0));
     ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
   }
   ctx.globalCompositeOperation='lighter';
   // Sweeping stage lights stay at the edges of each portrait.
   glow(w*(.31+.08*Math.sin(t*.47)),h*.22,w*.13,h*.79,.61+.19*Math.cos(.46*t),0,.36);
   glow(w*.095,h*(.66+.1*Math.sin(.52*t)),w*.38,h*.21,-.55,1,.37);
   glow(w*.96,h*.4,w*.16,h*.72,-.26+.15*Math.sin(t*.66),2,.46);
   const waveY=(x,offset)=> (phone?.71:.81)+.061*Math.sin(x*7.6+t*.76+offset*.9)+.038*Math.sin(x*11-t*.49+offset*.57)+offset*.045-.14*x*x;
   // Two hand-drawn bundles of light, with moving glints along the leading edge.
   const grad=ctx.createLinearGradient(0,0,w,0);
   grad.addColorStop(0,tint(1,.92));grad.addColorStop(.32,tint(0,.88));grad.addColorStop(.61,tint(1,.70));grad.addColorStop(1,tint(2,.96));
   ctx.strokeStyle=grad;
   for(let k=0;k<18;k++){
     ctx.beginPath();
     for(let j=0;j<=104;j++){
       const x=j/104,y=waveY(x,k/14);
       if(!j)ctx.moveTo(0,y*h);else ctx.lineTo(x*w,y*h);
     }
     ctx.lineWidth=k===0?1.65:.74;
     ctx.globalAlpha=k===0?.79:.34-k*.014;
     ctx.stroke();
   }
   ctx.globalAlpha=1;
   for(let i=0;i<3;i++){
     const x=(.075+t*.064+i*.37)%1,y=waveY(x,0);
     glow(x*w,y*h,34,6,-.08,i,.65);glow(x*w,y*h,4,4,0,i,1);
   }
   for(const [u,v,s,p,c] of motes){
     const x=w*(u+.026*Math.sin(t*.49+p)), y=h*(1-(v+t*s)%1);
     const f=.5+.5*Math.sin(p+t*1.2),r=.45+f*1.1;
     if(f>.5)glow(x,y,r*4,r*4,0,c,f*.40);
     ctx.fillStyle=tint(c,.25+.61*f);ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill();
   }
 }
 function tick(now){
   frame=requestAnimationFrame(tick);
   if(now-prev<33)return;
   const dt=Math.min(.065,(now-prev)/1000);
   time+=dt;prev=now;
   swatch.forEach((c,i)=>c.forEach((v,j)=>c[j]+=(target[i][j]-v)*dt*2.8));
   draw();
 }
 function sync(){
   cancelAnimationFrame(frame);
   const stop=reduce.matches||hero.dataset.paused==='true'||!onScreen||document.hidden;
   hero.classList.toggle('lights-paused',stop);
   target=palettes[Number(hero.dataset.slide)||0];
   if(stop){swatch=target.map(c=>c.slice());draw()}
   else{prev=performance.now();frame=requestAnimationFrame(tick)}
 }
 new ResizeObserver(()=>{
   w=hero.clientWidth;h=hero.clientHeight;
   const scale=Math.min(devicePixelRatio,1.6,1720/Math.max(w,h));
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
   ctx.setTransform(scale,0,0,scale,0,0);draw();
 }).observe(hero);
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-slide','data-paused']});
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;sync()}).observe(hero);
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
})();
