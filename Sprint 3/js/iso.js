// Animasi isometrik: kubus & tong sampah melayang, berkumpul lalu tersebar (siklus ±14 detik)
(function(){var c=document.getElementById('iso'),x=c.getContext('2d'),W,H,items=[],t0=performance.now();
function size(){var d=window.devicePixelRatio||1;W=c.width=innerWidth*d;H=c.height=innerHeight*d;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';x.setTransform(d,0,0,d,0,0);W/=d;H/=d}
addEventListener('resize',size);size();
var pal=['#2f7bff','#35d4ff','#1b56d6','#7fb2ff','#4d8dff'];
for(var i=0;i<22;i++){var a=Math.random()*6.28,r=120+Math.random()*Math.min(W,H)*.45;
items.push({a:a,r:r,w:22+Math.random()*34,h:18+Math.random()*40,bin:i%3==0,col:pal[i%5],ph:Math.random()*6.28,sp:.1+Math.random()*.15,z:Math.random()*60})}
function shade(h,k){var n=parseInt(h.slice(1),16),r=(n>>16)*k,g=(n>>8&255)*k,b=(n&255)*k;return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
function box(cx,cy,w,h,col,bin){var d=w/2,q=w/4;
x.fillStyle=shade(col,.55);x.beginPath();x.moveTo(cx-d,cy-q);x.lineTo(cx,cy);x.lineTo(cx,cy+h);x.lineTo(cx-d,cy+h-q);x.fill();
x.fillStyle=shade(col,.8);x.beginPath();x.moveTo(cx+d,cy-q);x.lineTo(cx,cy);x.lineTo(cx,cy+h);x.lineTo(cx+d,cy+h-q);x.fill();
x.fillStyle=col;x.beginPath();x.moveTo(cx,cy-w/2);x.lineTo(cx+d,cy-q);x.lineTo(cx,cy);x.lineTo(cx-d,cy-q);x.fill();
if(bin){x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.moveTo(cx,cy-w/2-4);x.lineTo(cx+d*.8,cy-q-3);x.lineTo(cx,cy-3);x.lineTo(cx-d*.8,cy-q-3);x.fill()}}
function frame(n){var t=(n-t0)/1000,cyc=(Math.sin(t/14*6.28)+1)/2;x.clearRect(0,0,W,H);x.globalAlpha=.55;
var cx=W/2,cy=H/2;items.slice().sort(function(a,b){return Math.sin(a.a)*a.r-Math.sin(b.a)*b.r}).forEach(function(o){
var ang=o.a+t*o.sp*.3,rad=o.r*(.25+.75*cyc),px=cx+Math.cos(ang)*rad,py=cy+Math.sin(ang)*rad*.5+Math.sin(t*.9+o.ph)*10-o.z*cyc;
box(px,py,o.w,o.h,o.col,o.bin)});requestAnimationFrame(frame)}
requestAnimationFrame(frame)})();
