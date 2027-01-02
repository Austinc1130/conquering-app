// The opening: one coin for each day of the year, a dome that breaks up and settles into the year's digits.
const Intro=(()=>{
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 ipos;layout(location=2)in vec4 iq;layout(location=3)in vec4 iscale;layout(location=4)in vec4 icol;
uniform mat4 vp;out vec3 n;out vec3 w;out vec2 uv;out float front;flat out float cell;flat out vec4 col;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){w=rot(iq,p*iscale.xyz)+ipos;n=rot(iq,normalize(p/iscale.xyz));uv=p.xy*.5+.5;front=p.z;cell=iscale.w;col=icol;gl_Position=vp*vec4(w,1.);}`;
const FS=`#version 300 es
precision highp float;in vec3 n;in vec3 w;in vec2 uv;in float front;flat in float cell;flat in vec4 col;uniform sampler2D atlas;uniform vec3 eye;out vec4 o;
void main(){vec3 N=normalize(n),V=normalize(eye-w),L=normalize(vec3(.35,.8,.55)),H=normalize(L+V);float d=dot(N,L)*.5+.5;
vec3 c=col.rgb*(.34+.86*d);float sky=smoothstep(-.2,1.,reflect(-V,N).y);c=mix(c,vec3(.80,.89,1.),.20*sky);
float f=pow(1.-max(dot(N,V),0.),3.);c+=vec3(.55,.72,1.)*f*.5;c+=vec3(1.)*pow(max(dot(N,H),0.),70.)*.75;c+=vec3(.9,.95,1.)*pow(max(dot(N,H),0.),12.)*.12;
if(front>.15&&cell>=0.){vec2 a=vec2(mod(cell,8.),floor(cell/8.));vec2 t=(a+vec2(uv.x,1.-uv.y))/8.;float k=texture(atlas,t).r;float lum=dot(col.rgb,vec3(.3,.59,.11));vec3 ink=mix(vec3(1.),vec3(.06,.13,.30),smoothstep(.50,.62,lum));c=mix(c,ink,k*.95*col.a);}
o=vec4(c,1.);}`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=t=>1-(1-t)**3;
const ramp=(cs,t)=>{t=cl(t)*(cs.length-1);const i=Math.min(cs.length-2,Math.floor(t));return mix(cs[i],cs[i+1],t-i)};
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qax=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]};
const nlerp=(a,b,t)=>{const d=a.reduce((s,x,i)=>s+x*b[i],0),g=d<0?-1:1,r=a.map((x,i)=>x+(b[i]*g-x)*t),l=Math.hypot(...r);return r.map(x=>x/l)};
const qz=(n)=>{const c=n[2],l=Math.hypot(n[0],n[1])||1e-6,a=Math.acos(cl(c,-1,1));return qax(-n[1]/l,n[0]/l,0,a)};
// Dot positions of the digits, tuned so there is one dot for every day.
function digits(text,want){const c=document.createElement('canvas');c.width=1000;c.height=340;const g=c.getContext('2d',{willReadFrequently:true});g.font='900 330px Inter,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';try{g.letterSpacing='10px'}catch{}g.fillText(text,500,182,960);
  const d=g.getImageData(0,0,1000,340).data;let x0=1e4,x1=0,y0=1e4,y1=0;for(let y=0;y<340;y+=2)for(let x=0;x<1000;x+=2)if(d[(y*1000+x)*4+3]>128){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  let best=null;for(let s=14;s<30;s+=.08){const p=[];for(let y=y0+s*.45;y<y1;y+=s)for(let x=x0+s*.45;x<x1;x+=s)if(d[(Math.round(y)*1000+Math.round(x))*4+3]>128)p.push([x,y]);const e=Math.abs(p.length-want);if(!best||e<best.e)best={e,p,s}}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0;return{pts:best.p.map(([x,y])=>[(x-cx)/w,(cy-y)/w]),step:best.s/w}}
function atlas(gl,labels){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<64;i++){const t=labels[i%labels.length],ws=t.split(' '),x=(i%8)*128+64,y=(i>>3)*128+64;let L=[t];if(t.length>7&&ws.length>1){let k=1,m=1e9;for(let j=1;j<ws.length;j++){const a=Math.max(ws.slice(0,j).join(' ').length,ws.slice(j).join(' ').length);if(a<m){m=a;k=j}}L=[ws.slice(0,k).join(' '),ws.slice(k).join(' ')]}
    let s=34;do{g.font='700 '+s+'px Inter,Arial,sans-serif';s-=2}while(s>13&&Math.max(...L.map(q=>g.measureText(q).width))>98);L.forEach((q,j)=>g.fillText(q,x,y+(j-(L.length-1)/2)*(s+5)))}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
function play(el,o){
  const N=o.days,still=matchMedia('(prefers-reduced-motion:reduce)').matches;el.hidden=false;el.className='';
  el.innerHTML=`<canvas aria-hidden="true"></canvas><div class="in-n"><b>0</b><span>${o.word}</span></div><ul class="in-c">${o.cats.map(c=>`<li><i class="bb" style="--c:${c.color}"></i>${c.name}<b>0</b></li>`).join('')}</ul><p class="in-t">One <em>big year.</em></p><button class="in-o">Open my year</button><button class="in-s">Skip</button>`;
  const cv=el.querySelector('canvas'),nb=el.querySelector('.in-n b'),cb=[...el.querySelectorAll('.in-c b')],END=5.4;let raf=0,t0=0,done=false,jump=still?END:0;
  const close=()=>{if(done)return;done=true;el.classList.add('bye');o.onopen();setTimeout(()=>{cancelAnimationFrame(raf);el.hidden=true;el.innerHTML='';gl?.getExtension('WEBGL_lose_context')?.loseContext()},650)};
  el.querySelector('.in-o').onclick=close;el.querySelector('.in-s').onclick=close;
  const ui=t=>{const n=Math.round(N*cl(t/3.5));nb.textContent=n;cb.forEach((b,i)=>b.textContent=Math.floor((n+i)/cb.length));el.classList.toggle('c',t>.5&&t<2.9);el.classList.toggle('t',t>3.7);el.classList.toggle('o',t>4.1)};
  const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl){el.classList.add('flat');el.insertAdjacentHTML('beforeend',`<p class="in-y">${o.year}</p>`);ui(9);return}
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const A=18,Bn=26,v=[],ix=[];for(let i=0;i<=A;i++)for(let j=0;j<=Bn;j++){const a=Math.PI*i/A,b=2*Math.PI*j/Bn;v.push(Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a));if(i<A&&j<Bn){const k=i*(Bn+1)+j;ix.push(k,k+Bn+1,k+1,k+1,k+Bn+1,k+Bn+2)}}
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  const D=digits(String(o.year),N),M=D.pts.length,X=18,data=new Float32Array((M+X)*15),db=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  [[1,3,0],[2,4,12],[3,4,28],[4,4,44]].forEach(([l,s,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,60,f);gl.vertexAttribDivisor(l,1)});
  atlas(gl,o.labels);const uV=gl.getUniformLocation(pr,'vp'),uE=gl.getUniformLocation(pr,'eye');gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CCW);
  const cols=o.ramp.map(hex),acc=hex(o.acc),R=7,rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
  const coin=D.pts.map((q,i)=>{const f=(i+.5)/M,th=Math.acos(1-f*1.22),ph=i*2.39996;const n=[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];return{n,f,q,r:rnd(i)}});
  // Each coin takes the free digit dot nearest its own side, so the swarm sweeps left to right.
  const ord=coin.map((_,i)=>i).sort((a,b)=>coin[a].n[0]+coin[a].r*.5-coin[b].n[0]-coin[b].r*.5),dst=D.pts.map((_,i)=>i).sort((a,b)=>D.pts[a][0]-D.pts[b][0]);ord.forEach((c,k)=>coin[c].q=D.pts[dst[k]]);
  const fov=.62;let asp=1;const size=()=>{const d=Math.min(2,devicePixelRatio||1),w=el.clientWidth,h=el.clientHeight;cv.width=w*d;cv.height=h*d;asp=w/h;gl.viewport(0,0,cv.width,cv.height)};size();addEventListener('resize',size);
  const frame=now=>{if(!el.isConnected||el.hidden)return;if(!t0)t0=now;const t=(now-t0)/1000+jump;ui(t);
    const z=Math.max(1,1.25/asp),dist=6.2+ease(cl(t/2.3))*(21-6.2),cz=R*(1-cl((t-1.9)/1.6)*1)+dist*(z>1?1+.0*z:1),far=cz,hw=Math.tan(fov/2)*far*asp,W2=Math.min(hw*2*.84,13.6),sp=W2*D.step;
    const fy=1/Math.tan(fov/2),zn=.1,zf=100,ey=[0,0,cz],P=[fy/asp,0,0,0,0,fy,0,0,0,0,(zf+zn)/(zn-zf),-1,0,0,2*zf*zn/(zn-zf),0];
    P[14]=P[10]*-cz+P[14];P[15]=cz;P[12]=0;P[13]=0;gl.uniformMatrix4fv(uV,false,new Float32Array(P));gl.uniform3f(uE,0,0,cz);
    const spin=qmul(qax(0,1,0,Math.sin(t*.5)*.2+.12),qax(0,0,1,t*.11-.25)),sc=Math.min(1,asp*1.05);let k=0;
    for(let i=0;i<M;i++){const c=coin[i],u=c.q[0]+.5,st=1.95+u*1.25+c.r*.22,e=ease(cl((t-st)/1.05)),n=c.n;
      const v=[n[0],n[1],n[2]],q=spin,tx=2*(q[1]*v[2]-q[2]*v[1]),ty=2*(q[2]*v[0]-q[0]*v[2]),tz=2*(q[0]*v[1]-q[1]*v[0]),rn=[v[0]+q[3]*tx+q[1]*tz-q[2]*ty,v[1]+q[3]*ty+q[2]*tx-q[0]*tz,v[2]+q[3]*tz+q[0]*ty-q[1]*tx];
      const bob=1+.012*Math.sin(t*2+i),a=rn.map(x=>x*R*bob*sc),b=[c.q[0]*W2,c.q[1]*W2+.25,0],arc=Math.sin(e*Math.PI);
      data[k]=a[0]+(b[0]-a[0])*e-arc*1.2*(c.r-.2);data[k+1]=a[1]+(b[1]-a[1])*e+arc*(c.r-.5)*3.4;data[k+2]=a[2]*(1-e)+arc*(1.5+c.r*2.5);
      const fl=cl((t-3.75-u*.85)/.5),qb=qax(0,1,0,e*Math.PI*2*(c.r>.5?1:-1)+ease(fl)*Math.PI*2),qa=qmul(qz(rn),qax(0,0,1,(c.r-.5)*.5)),Q=qmul(qb,nlerp(qa,[0,0,0,1],e));
      data[k+3]=Q[0];data[k+4]=Q[1];data[k+5]=Q[2];data[k+6]=Q[3];const big=.66*sc,s=big+(sp*.5-big)*e;data[k+7]=s*1.02;data[k+8]=s*(1-.06*(1-e));data[k+9]=s*.42;data[k+10]=i%64;
      const g=mix(ramp(cols,c.f**.8),ramp(cols,u),e),C=mix(g,acc,ease(fl));data[k+11]=C[0];data[k+12]=C[1];data[k+13]=C[2];data[k+14]=1-e;k+=15}
    for(let i=0;i<X;i++){const a=rnd(i+900),b=rnd(i+950),c=rnd(i+970),s=.07+c*.16;data[k]=(a-.5)*16*Math.min(1,asp);data[k+1]=(b-.5)*10+Math.sin(t*.5+i)*.25;data[k+2]=-3+c*4;data[k+3]=data[k+4]=data[k+5]=0;data[k+6]=1;data[k+7]=data[k+8]=data[k+9]=s;data[k+10]=-1;data[k+11]=.66;data[k+12]=.75;data[k+13]=.88;data[k+14]=0;k+=15}
    gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElementsInstanced(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0,M+X);
    if(!(still&&t>END+.2))raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame);el.querySelector('.in-o').focus({preventScroll:true})}
return{play}})();
