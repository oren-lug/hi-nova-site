(function(){'use strict';
var D=document,W=window,root=D.documentElement;root.classList.add('js');
var secs=[].slice.call(D.querySelectorAll('section')),L=secs.length-1,dots=D.querySelector('.dots'),nextB=D.getElementById('next');
var calm=W.matchMedia('(prefers-reduced-motion: reduce)').matches,small=W.matchMedia('(max-width:820px)').matches,q=new URLSearchParams(location.search);
var clips=[].slice.call(D.querySelectorAll('.clip')),dlg=D.getElementById('story'),VI=1,paused=calm;
function lang(){return root.getAttribute('data-lang')==='en'?'en':'he'}
function modal(){return !!D.querySelector('dialog[open]')}
var debug=q.has('debug');
var target=0,cur=0,vel=0,active=-1,parts=secs.map(function(s){return[].map.call(s.querySelectorAll('[data-d]'),function(e){return[e,+e.dataset.d]})});
secs.forEach(function(s,i){var b=D.createElement('button');b.innerHTML='<i></i>';b.type='button';b.onclick=function(){go(i)};dots.appendChild(b)});
function names(){secs.forEach(function(s,i){dots.children[i].setAttribute('aria-label',s.querySelector('h1,h2').querySelector('[data-l="'+lang()+'"]').textContent)})}names();
function go(i){target=Math.max(0,Math.min(L,i));mark();wake()}
function mark(){var i=Math.round(target);if(i===active)return;active=i;[].forEach.call(dots.children,function(b,k){k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 secs.forEach(function(s,k){s.inert=k!==i});film();nextB.style.visibility=i===L?'hidden':'';
 if(i&&W.dispatchEvent)W.dispatchEvent(new Event('nova-scene'))} // the cookie notice waits for the first move
// The clip loads and plays only while its scene is on screen; a tap stops or starts it.
function film(){clips.forEach(function(c){var v=c.querySelector('video');if(active===VI&&!paused&&c.dataset.l===lang()){var p=v.play();if(p&&p.catch)p.catch(function(){c.classList.toggle('off',v.paused)})}else v.pause();c.classList.toggle('off',paused)})}
clips.forEach(function(c){c.onclick=function(){paused=!c.querySelector('video').paused;film()}});
D.addEventListener('click',function(e){if(e.target.closest('[data-set-lang]'))setTimeout(function(){names();film()},0)});
D.getElementById('why').onclick=function(){dlg.showModal()};dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
D.addEventListener('click',function(e){var a=e.target.closest('[data-go]');if(a){e.preventDefault();go(+a.dataset.go)}});
nextB.onclick=function(){go(Math.round(target)+1)};
D.addEventListener('keydown',function(e){if(modal())return;var k=e.key,i=Math.round(target);if(k==='ArrowDown'||k==='PageDown'||(k===' '&&!/^(BUTTON|A|INPUT)$/.test(e.target.tagName)))go(i+1);else if(k==='ArrowUp'||k==='PageUp')go(i-1);else if(k==='Home')go(0);else if(k==='End')go(L);else return;e.preventDefault()});
// The voice screen's chat starts from empty each time the screen opens and goes round its messages.
var ask=D.getElementById('ask'),chat=D.getElementById('chat'),msgs=[].slice.call(chat.children),inView=[],turn=0,chatT=0;
function say(){var m=msgs[turn%msgs.length];chat.appendChild(m);m.classList.remove('old','gone');m.classList.add('sent');inView.push(m);if(inView.length>4)inView.shift().classList.remove('sent');
 var n=inView.length;if(n>2)inView[n-3].classList.add('old');if(n>3)inView[n-4].classList.add('gone');
 var up=m.offsetHeight+12;inView.forEach(function(e){e.style.transition='none';e.style.transform='translateY('+up+'px)'});m.style.opacity=0;void m.offsetHeight;inView.forEach(function(e){e.style.transition=e.style.transform=''});m.style.opacity='';
 turn++;chatT=setTimeout(say,turn%2?2300:3900)}
function hush(){msgs.forEach(function(m){m.classList.remove('sent','old','gone');chat.appendChild(m)});inView=[];turn=0}
if(!calm){hush();new MutationObserver(function(){var on=ask.classList.contains('on');if(on&&!chatT)chatT=setTimeout(say,600);else if(!on&&chatT){clearTimeout(chatT);chatT=0;hush()}}).observe(ask,{attributes:true,attributeFilter:['class']})}

// One gesture, one scene: a trackpad keeps sending wheel events long after the fingers stop.
var lastW=0,lastStep=0,lastAbs=0;
W.addEventListener('wheel',function(e){if(e.ctrlKey||modal())return;e.preventDefault();var n=performance.now(),a=Math.abs(e.deltaY);if(a<3)return;
 var fresh=n-lastW>160||a>lastAbs*1.5+12;lastW=n;lastAbs=a;if(fresh&&n-lastStep>520){lastStep=n;go(Math.round(target)+(e.deltaY>0?1:-1))}},{passive:false});
var ty=null,tb=0,tt=0;
W.addEventListener('touchstart',function(e){if(e.touches.length!==1||modal()){ty=null;return}ty=e.touches[0].clientY;tb=Math.round(target);tt=performance.now()},{passive:true});
W.addEventListener('touchmove',function(e){if(ty===null||e.touches.length!==1)return;var d=(ty-e.touches[0].clientY)/innerHeight*1.5;target=Math.max(0,Math.min(L,tb+Math.max(-1,Math.min(1,d))));wake()},{passive:true});
W.addEventListener('touchend',function(e){if(ty===null)return;var d=(ty-e.changedTouches[0].clientY)/innerHeight,v=d/(performance.now()-tt)*1000;ty=null;go(tb+(Math.abs(d)>.12||(Math.abs(v)>.5&&Math.abs(d)>.03)?(d>0?1:-1):0))},{passive:true});

// ---- the artwork: finished pictures. Moving to the next scene flies the camera into one and out of the other.
var shots=[].slice.call(D.querySelectorAll('.shot')),flies=[].slice.call(D.querySelectorAll('.fly')),ready=false;
// Loose papers appear only while the camera travels, so every scene is quiet once you arrive.
var FP=[[.06,.12,.17,-1,-.7],[.78,.62,.16,.9,.7],[.10,.70,.15,-1,.8]],FM=[[-.05,.06,.34,-1,-.5],[.74,.34,.30,1,-.2],[-.02,.50,.30,-1,.5]];
function rest(){(small?FM:FP).forEach(function(p,i){var e=flies[i].style;e.left=p[0]*100+'%';e.top=p[1]*100+'%';e.width=p[2]*100+'%'});
 // Where each scene's object lands on this screen: the camera zooms towards it and its glow sits on it.
 var w=innerWidth,h=innerHeight,r=small?.5:1.6,wide=w/h>r,iw=wide?w:h*r,ih=wide?w/r:h;
 shots.forEach(function(s){var f=(small?s.dataset.p:s.dataset.w).split(','),e=s.style;e.setProperty('--fx',((w-iw)/2+f[0]/100*iw).toFixed(1)+'px');e.setProperty('--fy',((h-ih)*f[2]/100+f[1]/100*ih).toFixed(1)+'px');e.setProperty('--op',f[2]+'%');e.setProperty('--g',(ih*(small?.36:.5)).toFixed(0)+'px')})}
function art(){for(var i=0;i<shots.length;i++){var d=i-cur,e=shots[i].style,a=Math.abs(d);if(a>=1){if(e.visibility!=='hidden')e.visibility='hidden';continue}
  var b=small?1.02:1.045,o=d<0?Math.max(0,Math.min(1,(.7-a)*2.6)):Math.max(0,Math.min(1,(.8-a)*2.2));if(o<=0){e.visibility='hidden';continue}e.visibility='visible';e.opacity=o;e.zIndex=d<0?2:1;
  e.transform='translate3d('+(-px*18).toFixed(1)+'px,'+(-py*12).toFixed(1)+'px,0) scale('+(d>0?b*(1+.05*a):b*(1+a*.22+a*a*.75)).toFixed(4)+')'}
 var fl=Math.floor(cur),u=cur-fl,P=small?FM:FP,k=u*u,op=ready?Math.sin(Math.PI*u)*.8:0,side=fl%2?-1:1;for(i=0;i<3;i++){var f=flies[i].style;f.opacity=op.toFixed(3);if(op>.002)f.transform='translate3d('+(P[i][3]*(k*30-4)).toFixed(1)+'vw,'+(P[i][4]*(k*30-4)).toFixed(1)+'vh,0) rotate('+(side*(u*16-8)).toFixed(1)+'deg) scale('+(.7+k*.9).toFixed(3)+')'}}
function later(){[].forEach.call(D.querySelectorAll('[data-srcset]'),function(e){e.srcset=e.dataset.srcset;e.removeAttribute('data-srcset')});var L2=[].slice.call(D.querySelectorAll('[data-src]'));L2.forEach(function(e){e.src=e.dataset.src;e.removeAttribute('data-src')});
 clips.forEach(function(c){var v=c.querySelector('video');v.poster=v.dataset.poster});
 Promise.all(L2.map(function(e){return e.decode?e.decode().catch(function(){}):0})).then(function(){ready=true;wake()})}
var first=shots[0].querySelector('img');if(first.complete)setTimeout(later,60);else{first.onload=first.onerror=function(){setTimeout(later,60)}}

// ---- light dust: one small set of points on the GPU, drifting past the camera.
var cv=D.getElementById('c'),gl=null,N=small?180:320,count=N,dprCap=small?1.75:1.5,U={},dpr=1,draws=0;
try{gl=!q.has('nogl')&&cv.getContext('webgl',{antialias:false,depth:false})}catch(e){}
var V='attribute vec4 s;uniform float time,go,sz,asp;uniform vec2 ptr,foc;varying vec4 col;void main(){float z=fract(s.z+time*.006*(.4+s.w)+go*.55);float d=mix(.25,2.6,z*z);vec2 p=(s.xy*2.-1.)*vec2(1.5,1.3);p+=.03*sin(time*.4+s.wz*20.);p=p*d+ptr*d*.05;gl_Position=vec4(p,0.,1.);gl_PointSize=sz*(.35+s.w*s.w*1.5)*(.5+d);vec3 c=mix(vec3(1.,.42,.66),vec3(1.,.80,.58),step(.62,s.w));col=vec4(c,smoothstep(0.,.25,z)*smoothstep(1.,.8,z)*(.2+.2*sin(time*1.3+s.x*40.))*smoothstep(.45,1.05,length((p-foc)*vec2(max(asp,.75),1.))));}',
F='precision mediump float;varying vec4 col;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(col.rgb*smoothstep(.5,.05,r)*col.a,0.);}';
function setup(){function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
 var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,V));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl=null;return}
 gl.useProgram(p);['time','go','sz','asp','ptr','foc'].forEach(function(n){U[n]=gl.getUniformLocation(p,n)});var r=new Float32Array(N*4);for(var i=0;i<r.length;i++)r[i]=Math.random();
 var b=gl.createBuffer(),l=gl.getAttribLocation(p,'s');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,r,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)}
function size(){small=innerWidth<=820;rest();dpr=Math.min(W.devicePixelRatio||1,dprCap);if(gl){cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);gl.viewport(0,0,cv.width,cv.height)}wake()}
W.addEventListener('resize',size);
var mx=0,my=0,px=0,py=0;if(W.matchMedia('(hover:hover)').matches)W.addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

// ---- the loop. Weak device: fewer dots and pixels first, then no idle movement.
var raf=0,last=0,tick=0,tier=0,slow=0,seen=0,log=[],still=calm,T0=performance.now();
function wake(){if(!raf&&!D.hidden){last=0;raf=requestAnimationFrame(frame)}}
D.addEventListener('visibilitychange',function(){if(D.hidden){cancelAnimationFrame(raf);raf=0}else{film();wake()}});
function frame(now){raf=0;var ms=last?now-last:16.7,dt=Math.min(ms,40)/1000;last=now;
 if(calm){cur=target=Math.round(target);vel=0}else for(var i=0;i<2;i++){vel+=((target-cur)*46-vel*13.2)*dt/2;cur+=vel*dt/2}
 var moving=Math.abs(target-cur)>.0008||Math.abs(vel)>.003;if(!moving){cur=target;vel=0}
 if(debug&&log.length<4000)log.push(ms);
 if(now-T0>1500&&ms<250){seen++;if(ms>24)slow++;if(seen>=50){if(slow>22&&tier<3){tier++;if(tier===1){count=N*.65|0;dprCap=1.25}else if(tier===2){count=N*.4|0;dprCap=1}else still=true;size()}seen=slow=0}}
 px+=(mx-px)*.06;py+=(my-py)*.06;var tilt=Math.abs(mx-px)+Math.abs(my-py)>.002;if(moving||tilt||!shown||calm||ready!==shownR){text();art();shown=true;shownR=ready}if(gl&&(moving||calm||++tick%2===0||ty!==null))draw(now/1000);
 if(moving||!still)raf=requestAnimationFrame(frame)}
var shown=false,shownR=false;
function text(){for(var i=0;i<=L;i++){var d=i-cur,o=Math.max(0,1-Math.abs(d)*2.3),s=secs[i].style;if(o<=0){if(s.visibility!=='hidden'){s.visibility='hidden';secs[i].classList.remove('on')}continue}if(s.visibility!=='visible')s.visibility='visible';if(o>.6)secs[i].classList.add('on');for(var k=0;k<parts[i].length;k++){var e=parts[i][k][0].style;e.opacity=o;e.transform='translate3d(0,'+(d*parts[i][k][1]*2.2).toFixed(1)+'px,0)'}}}
function draw(time){gl.uniform1f(U.time,calm?0:time%1000);gl.uniform1f(U.go,cur);var A=shots[Math.floor(cur)],B=shots[Math.ceil(cur)],m=cur%1,g=function(s,i){return +(small?s.dataset.p:s.dataset.w).split(',')[i]},fx=g(A,0)*(1-m)+g(B,0)*m,fy=g(A,1)*(1-m)+g(B,1)*m;gl.uniform2f(U.foc,fx/50-1,1-fy/50);gl.uniform1f(U.asp,innerWidth/innerHeight);gl.uniform1f(U.sz,(small?5:6)*dpr);gl.uniform2f(U.ptr,px,-py);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);draws++}
if(debug)W.__nova={go:go,jump:function(v){cur=target=v;vel=0;shown=false;mark();wake()},log:log,state:function(){return{cur:cur,tier:tier,count:count,dpr:dpr,draws:draws,gl:!!gl}}};
if(gl){gl.clearColor(0,0,0,0);setup();cv.addEventListener('webglcontextlost',function(e){e.preventDefault();gl_=gl;gl=null});var gl_;cv.addEventListener('webglcontextrestored',function(){gl=gl_;setup()})}
size();mark();function place(){var h={'#film':1,'#action':1,'#trust':6,'#join':7}[location.hash];if(h!==undefined){target=cur=h;vel=0;shown=false;mark();wake()}}place();W.addEventListener('hashchange',place);text();wake();
})();
