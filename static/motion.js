export function story(t,reduced){
 const $=s=>document.querySelector(s),canvas=$('#brew'),ctx=canvas.getContext('2d'),section=$('#story'),pin=$('.pin');
 const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x));
 let frame=0,active=-1,on=false,progress=0;
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 const assets=['bean0','bean1','bean2','bean3','cup0','cup1'].map(name=>{const img=new Image();img.onload=queue;img.src='/static/'+name+'.webp';return img});
 const beans=[[0,13,9,46],[10,7,5,-37],[90,21,7,145],[77,85,10,63],[88,80,5,-41],[6,71,8,114],[1,80,5,7],[62,-4,6,54]];
 $('#beans').innerHTML=beans.map(([x,y,w,r],i)=>`<img alt="" src="/static/bean${i%4}.webp" style="width:${w}%;left:${x}%;top:${y}%;--rot:${r}deg;animation-delay:${i*.056}s">`).join('');
 function dot(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 function image(i,x,y,size,angle,scale=1){if(!assets[i].naturalWidth)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,1);ctx.drawImage(assets[i],-size/2,-size/2,size,size);ctx.restore()}
 function cherry(x,y,r,ripe){let g=ctx.createRadialGradient(x-r*.4,y-r*.45,1,x,y,r);[ripe?'#ffb381':'#dde48a',ripe?'#c43a20':'#6e933d',ripe?'#511316':'#29391c'].forEach((c,i)=>g.addColorStop(i*.5,c));dot(x,y,r,g);dot(x+7,y+r*.68,r*.08,'#341b16')}
 function branch(p){ctx.save();ctx.translate(420,400);ctx.rotate(-.4+p*.2);ctx.strokeStyle='#925026';ctx.lineWidth=17;ctx.beginPath();ctx.moveTo(-390,120);ctx.quadraticCurveTo(-120,130,280,-115);ctx.stroke();
 for(let i=0;i<8;i++){ctx.save();ctx.translate(-213+i*61,103-i*21);ctx.rotate(i%2?1.04:-1.8);let g=ctx.createLinearGradient(0,-100,0,100);g.addColorStop(0,'#344422');g.addColorStop(.48,'#728044');g.addColorStop(.5,'#b4a95c');g.addColorStop(.53,'#3e5227');g.addColorStop(1,'#23301c');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(120,-140,200,-40,293,0);ctx.bezierCurveTo(220,30,100,140,0,0);ctx.fill();ctx.restore()}
 for(let i=0;i<12;i++){let k=clamp((p-1.25)*2.2-i*.045);cherry(243+i*31,539-i*16+(i%2)*65+590*k*k,46+4*Math.sin(i),p>.66+i*.036)}ctx.restore()}
 function roast(p,time){let f=clamp(p-2.65);ctx.save();ctx.globalAlpha=.24;dot(420,420,268+25*Math.sin(time),'#dd7324');ctx.restore();
 for(let i=0;i<22;i++){let a=i*2.4+p*.8+time*.09,r=(80+52*Math.sqrt(i))*(1-clamp(p-3.9)*.7),x=420+Math.cos(a)*r,y=420+Math.sin(a)*r;ctx.save();ctx.globalAlpha=clamp((4.55-p)*2);if(f<1)ctx.filter=`sepia(1) hue-rotate(25deg) brightness(${2.7-1.7*f})`;image(i%4,x,y,105+i%5*12,a+p*1.4,.67+.34*Math.cos(i+time));ctx.restore()}
 if(p>3.9){let k=clamp((p-3.9)*1.7);for(let i=1;i<900;i++){let a=i*2.4+time*.15,r=Math.sqrt(i)*9;dot(420+Math.sin(a)*r,420+Math.cos(a)*r,1+k*(6+4*Math.sin(i)),['#251409','#774223','#482211','#b6753a'][i%4])}}}
 function pour(p,time){let f=clamp((p-4.82)*.87),y=530-110*f,sz=555+166*f;ctx.save();ctx.shadowColor='#15070299';ctx.shadowBlur=44;ctx.shadowOffsetY=32;image(5,420,y,sz,-.4);ctx.restore();
 let radius=sz*.301;ctx.save();ctx.beginPath();ctx.arc(420,y,radius,0,tau);ctx.clip();let liquid=ctx.createRadialGradient(420,y,10,420,y,radius);liquid.addColorStop(0,'#321305');liquid.addColorStop(.92,'#6c300f');liquid.addColorStop(1,'#e9a65e');ctx.globalAlpha=1-f;dot(420,y,radius,liquid);ctx.globalAlpha=1;
 for(let i=0;i<8;i++){let k=(time*.82+i/8)%1;ctx.beginPath();ctx.ellipse(420,y,radius*k,Math.max(.1,radius*k*.76),Math.sin(time+i)*.12,0,tau);ctx.strokeStyle=`rgba(255,211,131,${(1-k)*.45})`;ctx.lineWidth=2+4*(1-k);ctx.stroke()}ctx.restore();
 let stop=clamp((p-5.77)*5);if(stop<1){let flow=ctx.createLinearGradient(391,0,449,0);['#341205','#9f4b13','#ffd184','#a95a1e','#632300','#351405'].forEach((c,i)=>flow.addColorStop(i/5,c));ctx.fillStyle=flow;ctx.beginPath();for(let side of [-1,1])for(let j=0;j<=80;j++){let a=side===-1?j/80:1-j/80;let w=(14+13*(1-a)**3+2*Math.sin(23*a-10*time)+16*a**18)*(1-stop);ctx.lineTo(420+side*w+3*Math.sin(a*8-time*3),y*a)}ctx.closePath();ctx.fill();for(let i=0;i<42;i++){let q=(time*1.1+i*.131)%1;dot(420+Math.sin(i*21)*q*97,y-112*q*(1-q)+51*q*Math.cos(i),1+4*(1-q),'#f4bc74')}}
 ctx.globalAlpha=clamp((p-5.8)*4);image(4,420,y,sz,-.4);ctx.globalAlpha=1}
 function paint(ms){frame=0;if(!on)return;let p=reduced.matches?Math.min(6,Math.floor(progress))+.45:progress,time=reduced.matches?0:ms*.001;ctx.clearRect(0,0,840,840);ctx.save();let zoom=1+.04*Math.sin(p*2);ctx.translate(420,420);ctx.scale(zoom,zoom);ctx.translate(-420,-420);
 if(p<2){ctx.globalAlpha=clamp((2-p)*4);branch(p);ctx.globalAlpha=1}if(p>=1.75&&p<5){ctx.globalAlpha=clamp((p-1.75)*4)*clamp((5-p)*4);roast(p,time);ctx.globalAlpha=1}if(p>4.7){ctx.globalAlpha=clamp((p-4.7)*4);pour(p,time)}ctx.restore();if(!reduced.matches&&p>1.75&&p<6)queue()}
 function scroll(){let rect=section.getBoundingClientRect(),offset=parseFloat(getComputedStyle(pin).top);on=rect.top<innerHeight&&rect.bottom>0;progress=clamp((offset-rect.top)/(rect.height-pin.offsetHeight))*6.95;let n=Math.min(6,Math.floor(progress));$('progress').value=progress/6.95;
 if(active!==n){active=n;$('#chapter').textContent=t('story')+'　/　0'+(n+1);$('#stageName').textContent=t('s'+n);$('#stageText').textContent=t('p'+n);if(!reduced.matches)$('#stageName').animate([{clipPath:'inset(100% 0 0)',transform:'translateY(18px)'},{clipPath:'inset(0)',transform:'translateY(0)'}],{duration:460})}
 if(!reduced.matches&&scrollY<innerHeight*1.5)$('#beans').style.transform=`translateY(${scrollY*.11}px)`;queue()}
 addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);reduced.addEventListener('change',scroll);return ()=>{active=-1;scroll()}
}
