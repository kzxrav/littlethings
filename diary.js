(() => {
'use strict';
const $=id=>document.getElementById(id), canvas=$('book'), ctx=canvas.getContext('2d'), stage=$('stage');
const W=480,H=650, P=2, CAMERA=4200, pages=window.DIARY.pages, count=Math.ceil(pages.length/2);
const hand='"Caveat","Segoe Print","Comic Neue","Comic Sans MS",cursive', serif='"Playfair Display",Georgia,serif', sans='"DM Sans",Arial,sans-serif';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const palette=['#c56b83','#b37999','#a96273','#bd8894','#a472a0'];
const cover=new Image(); cover.src='assets/cover.webp';
let textures=[],inside,coverTexture,spread=0,opened=false,anim=null,frame=0,view={w:1,h:1,s:1,x:0,y:0},drag=null;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)); const lerp=(a,b,t)=>a+(b-a)*t; const smooth=t=>t*t*(3-2*t);
function random(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function surface(w=W,h=H){let c=document.createElement('canvas');c.width=w*P;c.height=h*P;let g=c.getContext('2d');g.scale(P,P);return [c,g];}
function rr(g,x,y,w,h,r=8){g.beginPath();g.roundRect(x,y,w,h,r);}
function line(g,x,y,x2,y2,color,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke();}
function txt(g,s,x,y,font,color='#503741',align='left'){g.font=font;g.fillStyle=color;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,x,y);}
function wrap(g,text,max){let out=[];for(let para of text.split('\n')){let l='';for(let word of para.split(' ')){let test=l?l+' '+word:word;if(g.measureText(test).width>max&&l){out.push(l);l=word;}else l=test;}out.push(l);}return out;}
function heart(g,x,y,s,color){g.save();g.translate(x,y);g.scale(s/40,s/40);g.beginPath();g.moveTo(0,9);g.bezierCurveTo(-27,-7,-20,-24,-9,-18);g.bezierCurveTo(-4,-16,-1,-12,0,-8);g.bezierCurveTo(8,-25,24,-22,21,-7);g.bezierCurveTo(19,1,6,11,0,16);g.fillStyle=color;g.fill();g.strokeStyle='#98566c';g.lineWidth=1.6;g.stroke();g.restore();}
function star(g,x,y,r,color,rotation=0){g.save();g.translate(x,y);g.rotate(rotation);g.beginPath();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.47:r;let X=Math.cos(a)*rad,Y=Math.sin(a)*rad;i?g.lineTo(X,Y):g.moveTo(X,Y);}g.closePath();g.fillStyle=color;g.fill();g.lineWidth=2;g.strokeStyle='#9b6475';g.stroke();g.restore();}
function bow(g,x,y,s,color){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=color;g.strokeStyle='#a36277';g.lineWidth=1.6;g.beginPath();g.moveTo(-5,3);g.lineTo(-28,32);g.lineTo(-13,29);g.lineTo(-5,38);g.lineTo(2,8);g.lineTo(14,37);g.lineTo(20,27);g.lineTo(33,30);g.lineTo(8,3);g.closePath();g.fill();g.stroke();for(let sign of [-1,1]){g.beginPath();g.moveTo(0,0);g.bezierCurveTo(sign*17,-19,sign*42,-22,sign*39,0);g.bezierCurveTo(sign*38,15,sign*20,14,0,0);g.fill();g.stroke();line(g,sign*7,0,sign*26,-4,'#f6c5d2',2);}rr(g,-7,-7,14,15,4);g.fill();g.stroke();g.restore();}
function sticker(g,x,y,motif,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.shadowColor='#7e465538';g.shadowBlur=7;g.shadowOffsetY=3;rr(g,-43,-39,86,78,17);g.fillStyle='#fffaf1';g.fill();g.shadowColor='transparent';g.strokeStyle='#e4c6c8';g.lineWidth=1.5;g.stroke();g.lineJoin='round';g.lineCap='round';const ink='#8e5265',pink='#e9a6b7';
 switch(motif){
 case 'bow':bow(g,0,-5,.82,'#d68da4');break;
 case 'heart':heart(g,0,1,51,'#e9a2b7');break;
 case 'star':star(g,0,0,27,'#d691a7',.12);star(g,24,-20,10,'#f1d4a3');break;
 case 'moon':g.beginPath();g.arc(-2,0,25,Math.PI*.25,Math.PI*1.75);g.quadraticCurveTo(-5,-4,15,17);g.fillStyle='#e8bd87';g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();star(g,19,-18,9,pink);break;
 case 'coffee':g.fillStyle=pink;rr(g,-24,-12,43,35,8);g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.beginPath();g.arc(21,3,11,-Math.PI/2,Math.PI/2);g.stroke();g.fillStyle='#8f5f50';g.beginPath();g.ellipse(-2,-11,20,6,0,0,Math.PI*2);g.fill();heart(g,-2,7,17,'#fff0e2');for(let i=0;i<2;i++){g.beginPath();g.moveTo(-8+i*13,-21);g.quadraticCurveTo(-14+i*13,-30,-6+i*13,-34);g.stroke();}break;
 case 'kitty':g.beginPath();g.moveTo(-25,-7);g.lineTo(-25,-27);g.lineTo(-9,-18);g.quadraticCurveTo(1,-22,10,-18);g.lineTo(25,-27);g.lineTo(25,-5);g.bezierCurveTo(39,25,-37,25,-25,-7);g.fillStyle='#fff8ee';g.fill();g.strokeStyle=ink;g.lineWidth=2.2;g.stroke();g.fillStyle=ink;for(let xx of [-12,12]){g.beginPath();g.ellipse(xx,2,2.8,4.2,0,0,7);g.fill();for(let i=0;i<3;i++)line(g,xx>0?24:-24,0+i*6,xx>0?34:-34,-2+i*7,ink,1.7);}g.fillStyle='#eac16d';g.beginPath();g.ellipse(0,8,4,2.7,0,0,7);g.fill();bow(g,19,-20,.32,'#d76e90');break;
 case 'cake':rr(g,-25,-4,50,29,7);g.fillStyle=pink;g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.fillStyle='#fff2e2';rr(g,-25,-8,50,14,7);g.fill();for(let i=-1;i<=1;i++){line(g,i*15,-8,i*15,-24,'#b45f80',4);heart(g,i*15,-30,9,'#e5b475');}break;
 case 'music':txt(g,'♫',0,23,`bold 62px ${serif}`,ink,'center');heart(g,25,-18,15,pink);break;
 case 'photo':g.fillStyle='#f6dfd8';g.fillRect(-23,-26,46,51);g.strokeStyle=ink;g.strokeRect(-23,-26,46,51);g.fillStyle='#cfa0b2';g.fillRect(-19,-22,38,34);heart(g,0,-3,25,'#fff0e3');break;
 case 'fries':g.fillStyle='#eac277';for(let i=0;i<6;i++){g.save();g.translate(-17+i*7,-12);g.rotate((i-2.5)*.12);g.fillRect(-3,-19,6,33);g.restore();}g.beginPath();g.moveTo(-25,-6);g.lineTo(25,-6);g.lineTo(18,27);g.lineTo(-18,27);g.closePath();g.fillStyle=pink;g.fill();g.strokeStyle=ink;g.stroke();heart(g,0,10,19,'#fff0dc');break;
 case 'puzzle':g.fillStyle=pink;g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(-24,-23);g.lineTo(-5,-23);g.bezierCurveTo(-15,-39,15,-39,5,-23);g.lineTo(24,-23);g.lineTo(24,-5);g.bezierCurveTo(39,-15,39,15,24,5);g.lineTo(24,23);g.lineTo(5,23);g.bezierCurveTo(15,8,-15,8,-5,23);g.lineTo(-24,23);g.lineTo(-24,5);g.bezierCurveTo(-8,15,-8,-15,-24,-5);g.closePath();g.fill();g.stroke();break;
 case 'ticket':g.fillStyle='#f2d1c9';rr(g,-31,-17,62,34,5);g.fill();g.strokeStyle=ink;g.stroke();line(g,16,-15,16,15,ink,1);heart(g,-8,0,23,pink);break;
 default:rr(g,-28,-18,56,37,4);g.fillStyle='#edbcc9';g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();line(g,-27,-17,0,5,ink,1.8);line(g,27,-17,0,5,ink,1.8);heart(g,0,5,17,'#c57892');
 }g.restore();}
function tape(g,x,y,w,h,angle,color){g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=color;g.globalAlpha=.78;g.fillRect(-w/2,-h/2,w,h);g.globalAlpha=.28;for(let i=-w/2+5;i<w/2;i+=10)for(let j=-h/2+5;j<h/2;j+=9){g.fillStyle='#fff9ed';g.beginPath();g.arc(i,j,1.4,0,7);g.fill();}g.restore();}
function paper(g,x,y,w,h,angle,base,ruled=false){g.save();g.translate(x+w/2,y+h/2);g.rotate(angle);g.shadowColor='#6e414e30';g.shadowBlur=7;g.shadowOffsetX=2;g.shadowOffsetY=4;g.fillStyle=base;g.beginPath();g.moveTo(-w/2,-h/2);g.lineTo(w/2,-h/2+2);g.lineTo(w/2-2,h/2);g.lineTo(-w/2+2,h/2-1);g.closePath();g.fill();g.shadowColor='transparent';if(ruled)for(let yy=-h/2+31;yy<h/2;yy+=27)line(g,-w/2+6,yy,w/2-6,yy,'#d5b5a653',.9);g.restore();}
function grain(g,w,h,seed){const r=random(seed);for(let i=0;i<4200;i++){g.fillStyle=i%3?'#8463560c':'#fffdf345';g.fillRect(r()*w,r()*h,r()*1.7+.3,r()*1.5+.3);}}
function makePage(page,i){const [c,g]=surface();let color=palette[i%palette.length],r=random(i+23);g.fillStyle='#fff8e9';g.fillRect(0,0,W,H);for(let x=14;x<W;x+=24){g.fillStyle=i%3===1?'#d99aa047':'#e5a6ad82';g.fillRect(x,0,3.4,H);}grain(g,W,H,i+10);let edge=g.createLinearGradient(0,0,W,0);if(i%2===0){edge.addColorStop(0,'#fff8e800');edge.addColorStop(.94,'#fff8e800');edge.addColorStop(1,'#825b4c37');}else{edge.addColorStop(0,'#825b4c37');edge.addColorStop(.06,'#fff8e800');edge.addColorStop(1,'#fff8e800');}g.fillStyle=edge;g.fillRect(0,0,W,H);if(!page)return c;
 // Layered scrapbook papers, inspired by the supplied interior photograph.
 const special=page.type==='intro'||page.type==='end';
 g.save();g.translate(29,45);g.rotate(-.08);g.fillStyle='#ecd0d4';g.fillRect(0,0,184,62);for(let x=0;x<184;x+=13)line(g,x,0,x,62,'#d18ca04d',1);for(let y=0;y<62;y+=12)line(g,0,y,184,y,'#d18ca04d',1);g.restore();
 txt(g,page.label||`LITTLE THING ${String(i).padStart(2,'0')}`,42,73,`600 13px ${sans}`,'#99546c');
 tape(g,166,43,64,18,.14,'#c77c91');
 sticker(g,397,82,page.motif||'heart',.12*(i%2?1:-1));
 // Handwritten title on a torn-paper label.
 paper(g,38,119,404,88,-.026,'#f7d9df');
 g.font=`700 37px ${hand}`;let heading=wrap(g,page.title,370);let fs=heading.length>2?30:37;g.font=`700 ${fs}px ${hand}`;heading=wrap(g,page.title,370);heading.forEach((l,j)=>txt(g,l,55,156+j*35,`700 ${fs}px ${hand}`,'#85455d'));
 const paperX=43,paperY=222,paperW=394,paperH=290;paper(g,paperX,paperY,paperW,paperH,.017,i%3===0?'#fbf2d8':'#fffaf0',true);
 tape(g,81,225,87,23,-.15,'#d399ab');tape(g,410,507,75,21,.18,'#d399ab');
 let f=28,lines=[];while(f>=20){g.font=`500 ${f}px ${hand}`;lines=wrap(g,page.text,350);if(lines.length*(f*1.19)<=245)break;f--;}
 lines.forEach((l,j)=>txt(g,l,64,259+j*(f*1.19),`500 ${f}px ${hand}`,'#523b42'));
 // Polka-dot strip, a handwritten aside, and tiny doodles.
 paper(g,53,531,337,64,-.04,'#f5dbe0');g.font=`600 24px ${hand}`;let as=wrap(g,page.aside||'',305);as.forEach((l,j)=>txt(g,l,70,559+j*24,`600 ${as.length>2?19:24}px ${hand}`,color));
 if(i%3===0)bow(g,407,558,.50,'#cf8da2');else if(i%3===1)star(g,408,560,21,'#e9b4c2',.12);else heart(g,407,560,28,'#dc96ac');
 for(let j=0;j<4;j++){let xx=25+r()*430,yy=j<2?108+r()*8:609+r()*17;star(g,xx,yy,3+r()*4,'#e4b3bd',r());}
 txt(g,special?'♡':String(i).padStart(2,'0'),i%2?W-31:31,630,`600 18px ${hand}`,'#ab7185','center');
 txt(g,'the don festival',W/2,630,`500 15px ${hand}`,'#b17a88','center');
 return c;}
function buildTextures(){textures=pages.map(makePage);if(textures.length%2)textures.push(makePage(null,textures.length));const [c,g]=surface();g.fillStyle='#d997a8';g.fillRect(0,0,W,H);grain(g,W,H,81);inside=c;coverTexture=cover.complete&&cover.naturalWidth?cover:null;render();}
function resize(){let rect=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2.5);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);view.w=rect.width;view.h=rect.height;view.dpr=dpr;render();}
function shadow(x,y,w,h,opacity=.22){ctx.save();ctx.translate(x,y);ctx.scale(w,h);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(81,44,54,${opacity})`);g.addColorStop(.55,`rgba(81,44,54,${opacity*.55})`);g.addColorStop(1,'rgba(81,44,54,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}
function flat(tex,x,y,w=W,h=H){if(tex)ctx.drawImage(tex,x,y,w,h);}
function stack(x,y,w,h,side){ctx.save();ctx.fillStyle='#aa6b7e';ctx.beginPath();ctx.roundRect(x-5,y-4,w+10,h+14,8);ctx.fill();for(let j=10;j>=1;j--){ctx.fillStyle=j%2?'#e9dcc9':'#f4e6d1';ctx.fillRect(x+(side==='left'?-j*.48:0),y+j*.63,w+j*.48,h);}ctx.restore();}
function crease(x,y,h){let g=ctx.createLinearGradient(x-22,0,x+22,0);g.addColorStop(0,'#6e3d3b00');g.addColorStop(.46,'#80564c25');g.addColorStop(.5,'#55303952');g.addColorStop(.56,'#fff7e52b');g.addColorStop(1,'#6e3d3b00');ctx.fillStyle=g;ctx.fillRect(x-22,y,44,h);}
function drawSpread(left,right){stack(-W,-H/2,W,H,'left');stack(0,-H/2,W,H,'right');flat(left,-W,-H/2);flat(right,0,-H/2);crease(0,-H/2,H);}
function project(x,y,z){let f=CAMERA/(CAMERA-z);return {x:x*f,y:y*f};}
// Each paper leaf is an inextensible strip mesh: segment arc lengths stay fixed.
// Its curvature increases while lifting, then relaxes as it settles on the opposite stack.
function mesh(p,n=44,coverLeaf=false){const nodes=[{x:0,z:0}];let x=0,z=0;const theta=p*Math.PI,bend=coverLeaf?0:Math.sin(Math.PI*p)*1.18;for(let i=0;i<n;i++){const u=(i+.5)/n, a=theta+bend*(u-.43);x+=W/n*Math.cos(a);z+=W/n*Math.sin(a);nodes.push({x,z});}return nodes;}
function triangle(img,s0,s1,s2,d0,d1,d2){const den=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);if(Math.abs(den)<.001)return;const a=(d0.x*(s1.y-s2.y)+d1.x*(s2.y-s0.y)+d2.x*(s0.y-s1.y))/den,b=(d0.y*(s1.y-s2.y)+d1.y*(s2.y-s0.y)+d2.y*(s0.y-s1.y))/den,c=(d0.x*(s2.x-s1.x)+d1.x*(s0.x-s2.x)+d2.x*(s1.x-s0.x))/den,d=(d0.y*(s2.x-s1.x)+d1.y*(s0.x-s2.x)+d2.y*(s1.x-s0.x))/den,e=(d0.x*(s1.x*s2.y-s2.x*s1.y)+d1.x*(s2.x*s0.y-s0.x*s2.y)+d2.x*(s0.x*s1.y-s1.x*s0.y))/den,f=(d0.y*(s1.x*s2.y-s2.x*s1.y)+d1.y*(s2.x*s0.y-s0.x*s2.y)+d2.y*(s0.x*s1.y-s1.x*s0.y))/den;
 ctx.save();ctx.beginPath();let center={x:(d0.x+d1.x+d2.x)/3,y:(d0.y+d1.y+d2.y)/3};for(let i=0;i<3;i++){let q=[d0,d1,d2][i],dx=q.x-center.x,dy=q.y-center.y,l=Math.hypot(dx,dy)||1;let X=q.x+dx/l*.65,Y=q.y+dy/l*.65;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,e,f);const x0=Math.max(0,Math.floor(Math.min(s0.x,s1.x,s2.x))-1),x1=Math.min(img.naturalWidth||img.width,Math.ceil(Math.max(s0.x,s1.x,s2.x))+1),ih=img.naturalHeight||img.height;if(x1>x0)ctx.drawImage(img,x0,0,x1-x0,ih,x0,0,x1-x0,ih);ctx.restore();}
function quad(img,sx0,sx1,sy0,sy1,a,b,c,d){if(!img)return;const s0={x:sx0,y:sy0},s1={x:sx1,y:sy0},s2={x:sx1,y:sy1},s3={x:sx0,y:sy1};triangle(img,s0,s1,s2,a,b,c);triangle(img,s0,s2,s3,a,c,d);}
function drawLeaf(p,front,back,isCover=false){const n=isCover?30:44,nodes=mesh(p,n,isCover), order=Array.from({length:n},(_,i)=>i).sort((a,b)=>(nodes[a].z+nodes[a+1].z)-(nodes[b].z+nodes[b+1].z));
 // Soft cast shadow follows the moving edge and grows as the page rises.
 const tip=nodes[n],mid=nodes[Math.floor(n/2)];ctx.save();ctx.globalAlpha=Math.sin(Math.PI*p)*.68;shadow((tip.x+mid.x)/2,0,Math.max(40,Math.abs(tip.x)*.52+100),H*.52,.36);ctx.restore();
 for(let i of order){let u=i/n,v=(i+1)/n,a=nodes[i],b=nodes[i+1],frontSide=b.x>a.x,img=frontSide?front:back;if(!img)continue;let y0=-H/2,y1=H/2;if(isCover&&frontSide){y0-=62;y1+=7;}
 let A=project(a.x,y0,a.z),B=project(b.x,y0,b.z),C=project(b.x,y1,b.z),D=project(a.x,y1,a.z);let iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;quad(img,(frontSide?u:1-u)*iw,(frontSide?v:1-v)*iw,0,ih,A,B,C,D);
 if(!isCover){let angle=Math.atan2(b.z-a.z,b.x-a.x),shade=Math.abs(Math.sin(angle))*.19+Math.sin(Math.PI*p)*.025;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.lineTo(C.x,C.y);ctx.lineTo(D.x,D.y);ctx.closePath();ctx.fillStyle=`rgba(80,47,43,${shade})`;ctx.fill();}
 }
}
function drawClosed(){shadow(W/2,H/2+16,W*.74,36,.32);if(coverTexture)flat(coverTexture,0,-H/2-62,W,H+69);else {ctx.fillStyle='#d997a8';ctx.fillRect(0,-H/2,W,H);}}
function render(){if(!textures.length||!view.dpr)return;const {w,h,dpr}=view;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const opening=anim&&anim.type==='cover';let op=opening?anim.p:opened?1:0;const closedS=Math.min((w-35)/W,(h-23)/(H+69)),openS=Math.min((w-24)/(W*2+32),(h-40)/(H+45));const s=lerp(closedS,openS,smooth(op))*(opening?1-.09*Math.sin(Math.PI*op):1);view.s=s;view.x=w/2-lerp(W/2,0,smooth(op))*s;view.y=h/2+lerp(27,0,smooth(op))*s;ctx.translate(view.x,view.y);ctx.scale(s,s);
 if(opening){if(op<.005){drawClosed();return;}shadow(lerp(W/2,0,op),H/2+20,lerp(W*.75,W*1.13,op),39,.27);stack(0,-H/2,W,H,'right');flat(textures[1],0,-H/2);if(op>.80){ctx.save();ctx.globalAlpha=(op-.80)/.20;stack(-W,-H/2,W,H,'left');ctx.restore();}drawLeaf(op,coverTexture,textures[0],true);if(op>.94){ctx.save();ctx.globalAlpha=(op-.94)/.06;drawSpread(textures[0],textures[1]);ctx.restore();}return;}
 if(!opened){drawClosed();return;}
 shadow(0,H/2+19,W*1.13,40,.26);
 if(anim&&anim.type==='page'){let k=anim.base*2;drawSpread(textures[k],textures[k+3]);drawLeaf(anim.p,textures[k+1],textures[k+2]);}else{drawSpread(textures[spread*2],textures[spread*2+1]);}
}
function animate(a,to,ms,finish){cancelAnimationFrame(frame);anim=a;const from=a.p,start=performance.now();function tick(now){let t=clamp((now-start)/ms);let ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;a.p=lerp(from,to,ease);render();if(t<1)frame=requestAnimationFrame(tick);else{anim=null;finish();render();sync();}}if(reduced){a.p=to;anim=null;finish();render();sync();}else frame=requestAnimationFrame(tick);sync();}
function openBook(){if(opened||anim)return;spread=0;animate({type:'cover',p:0},1,980,()=>{opened=true;});}
function closeBook(){if(!opened||anim)return;spread=0;animate({type:'cover',p:1},0,850,()=>{opened=false;spread=0;});}
function turn(dir){if(!opened||anim||spread+dir<0||spread+dir>=count)return;const old=spread,base=dir>0?spread:spread-1;animate({type:'page',base,p:dir>0?0:1},dir>0?1:0,820,()=>{spread=old+dir;});}
function sync(){const active=opened||!!(anim&&anim.type==='cover'&&anim.p>.4);$('closedControls').hidden=active;$('openControls').hidden=!active;$('utilities').hidden=!active;$('dots').hidden=!active;$('open').disabled=!!anim;$('prev').disabled=!!anim||spread===0;$('next').disabled=!!anim||spread===count-1;$('close').disabled=!!anim;$('read').disabled=!!anim;$('pageNumber').textContent=`${String(spread+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;$('hint').textContent=opened?'Tap a page, swipe, or use the arrows to turn it.':'A little diary, just for you. Tap the cover to open it.';[...$('dots').children].forEach((d,i)=>d.classList.toggle('active',i===spread));$('announcement').textContent=opened?`Spread ${spread+1} of ${count}. ${pages[spread*2]?.title||''}. ${pages[spread*2+1]?.title||''}.`:'Diary closed.';}
function readSpread(){const content=$('readerContent');content.replaceChildren();for(let i=spread*2;i<spread*2+2;i++){const p=pages[i];if(!p)continue;const art=document.createElement('article');art.className='reader-note';for(const [tag,value] of [['small',p.label||`LITTLE THING ${String(i).padStart(2,'0')}`],['h2',p.title],['p',p.text],['em',p.aside]]){let el=document.createElement(tag);el.textContent=value||'';art.append(el);}content.append(art);}$('readerCount').textContent=`${spread+1} of ${count}`;$('readerPrev').disabled=spread===0;$('readerNext').disabled=spread===count-1;}
function readerTurn(d){if(spread+d<0||spread+d>=count)return;spread+=d;readSpread();render();sync();$('reader').scrollTop=0;}
$('open').onclick=openBook;$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);$('close').onclick=closeBook;$('read').onclick=()=>{readSpread();$('reader').showModal();};$('readerClose').onclick=()=>$('reader').close();$('readerPrev').onclick=()=>readerTurn(-1);$('readerNext').onclick=()=>readerTurn(1);$('reader').addEventListener('click',e=>{if(e.target===$('reader'))$('reader').close();});
for(let i=0;i<count;i++){let dot=document.createElement('span');dot.className='dot';$('dots').append(dot);}
canvas.addEventListener('pointerdown',e=>{if(anim)return;const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left;if(!opened){openBook();return;}let dir=x<view.x?-1:1;if(spread+dir<0||spread+dir>=count)return;drag={start:x,dir,old:spread,base:dir>0?spread:spread-1,active:false,id:e.pointerId};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const x=e.clientX-canvas.getBoundingClientRect().left,delta=(drag.start-x)*drag.dir;if(!drag.active&&Math.abs(delta)>9){if(delta<0)return;drag.active=true;anim={type:'page',base:drag.base,p:drag.dir>0?0:1};}if(drag.active){let prog=clamp(delta/(view.s*W*.85),.001,.999);anim.p=drag.dir>0?prog:1-prog;render();}});
function endDrag(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(!d.active){if(!cancel)turn(d.dir);return;}const progress=d.dir>0?anim.p:1-anim.p,commit=!cancel&&progress>.22,to=commit?(d.dir>0?1:0):(d.dir>0?0:1);animate(anim,to,Math.max(240,600*Math.abs(to-anim.p)),()=>{spread=d.old+(commit?d.dir:0);});}
canvas.addEventListener('pointerup',e=>endDrag(e));canvas.addEventListener('pointercancel',e=>endDrag(e,true));
window.addEventListener('keydown',e=>{if($('reader').open||e.target.tagName==='BUTTON')return;if(e.key==='ArrowRight'){e.preventDefault();opened?turn(1):openBook();}if(e.key==='ArrowLeft'){e.preventDefault();turn(-1);}if(e.key==='Escape'&&opened)closeBook();});
new ResizeObserver(resize).observe(stage);cover.onload=()=>{coverTexture=cover;render();};buildTextures();resize();sync();if(document.fonts){Promise.allSettled([document.fonts.load(`700 37px ${hand}`),document.fonts.load(`500 28px ${hand}`),document.fonts.load(`500 32px ${serif}`)]).then(buildTextures);}
})();
