import type { PortfolioPhoto } from './content';
import { clamp, boundPrint, releasePageScroll, smooth, wrapPrint, shortestPrint, wheelPrintDelta, releasePrint, tiltPrint, ringScale, ringRadius, railPoint, alignStep, settleWheel } from './print-ring';

export type RingController = { turn: (direction: number) => void; front: () => void; open: (index?: number) => void; close: () => void; photo: (index: number) => boolean; theme: (dark: boolean, x: number, y: number) => void; dispose: () => void };
type Callbacks = { active: (index: number) => void; opened: (index: number | null) => void; ready: () => void; failed: () => void };

/** WebGL2 is initialized only after mount. No library, auto-rotation or external image service. */
export function createPrintRing(canvas: HTMLCanvasElement, numbers: HTMLElement, photos: PortfolioPhoto[], cb: Callbacks): RingController | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const vertex = `#version 300 es
  in vec4 a_position; in vec2 a_uv; in float a_shade;
  out vec2 v_uv; out float v_shade;
  void main(){gl_Position=a_position; v_uv=a_uv; v_shade=a_shade; gl_PointSize=4.0;}`;
  const fragment = `#version 300 es
  precision highp float;
  in vec2 v_uv; in float v_shade;
  uniform sampler2D u_photo; uniform sampler2D u_next;
  uniform vec3 u_old; uniform vec3 u_new; uniform vec2 u_origin; uniform vec2 u_size;
  uniform float u_radius; uniform float u_mode; uniform float u_back; uniform float u_mix;
  out vec4 outColor;
  void main(){
    vec2 px=vec2(gl_FragCoord.x,u_size.y-gl_FragCoord.y);
    float wave=sin(atan(px.y-u_origin.y,px.x-u_origin.x)*3.0)*8.0;
    vec3 page=mix(u_old,u_new,1.0-smoothstep(u_radius-1.0,u_radius+1.0,length(px-u_origin)-wave));
    if(u_mode>1.5){outColor=vec4(page,1.0);return;}
    if(u_mode>.5){if(length(gl_PointCoord-.5)>.5)discard;outColor=vec4(mix(page,vec3(.725,.604,.384),.5),1.0);return;}
    float d=length((v_uv-vec2(.5,1.16))*vec2(.66,1.0));
    float blend=1.0-smoothstep(u_mix*1.8-.16,u_mix*1.8+.16,d);
    if(u_mix<=0.0)blend=0.0;
    vec2 ripple=vec2(sin(v_uv.y*20.0),cos(v_uv.x*18.0))*.008*sin(blend*3.14159);
    vec3 photo=mix(texture(u_photo,v_uv+ripple).rgb,texture(u_next,v_uv+ripple).rgb,blend)*v_shade;
    if(u_back>.5)photo=mix(photo,page,page.g>.3?.70:.28);
    outColor=vec4(photo,1.0);
  }`;
  function shader(type: number, source: string) {
    const s = gl!.createShader(type)!; gl!.shaderSource(s, source); gl!.compileShader(s);
    if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(s) ?? 'Gallery shader failed');
    return s;
  }
  const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram()!; gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Gallery program failed');
  gl.useProgram(program);
  const buffer = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, size, offset] of [['a_position',4,0],['a_uv',2,16],['a_shade',1,24]] as const) {
    const a = gl.getAttribLocation(program,name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,size,gl.FLOAT,false,28,offset);
  }
  const uniforms = Object.fromEntries(['photo','next','old','new','origin','size','radius','mode','back','mix'].map(n=>[n,gl.getUniformLocation(program,`u_${n}`)]));
  gl.uniform1i(uniforms['photo']!,0); gl.uniform1i(uniforms['next']!,1);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  /* One reusable grid per print: shared vertices and a static index list keep the per-frame work and garbage small. */
  const COLS = 12, ROWS = 14, STRIDE = 7;
  const meshData = new Float32Array((COLS + 1) * (ROWS + 1) * STRIDE);
  const meshIndex = new Uint16Array(COLS * ROWS * 6);
  for (let row = 0, n = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const a = row * (COLS + 1) + col, b = a + 1, c = a + COLS + 1, d = c + 1;
    meshIndex[n++] = a; meshIndex[n++] = b; meshIndex[n++] = c; meshIndex[n++] = b; meshIndex[n++] = d; meshIndex[n++] = c;
  }
  const indexBuffer = gl.createBuffer()!; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, meshIndex, gl.STATIC_DRAW);
  const backdrop = new Float32Array([-1,-1,0,1,0,0,1,1,-1,0,1,1,0,1,-1,1,0,1,0,1,1,1,-1,0,1,1,0,1,1,1,0,1,1,1,1,-1,1,0,1,0,1,1]);
  const stats = new URLSearchParams(window.location.search).has('stats') ? document.createElement('output') : null;
  if (stats) { stats.setAttribute('style', 'position:absolute;z-index:9;left:12px;bottom:12px;padding:6px 10px;border-radius:8px;background:rgb(0 0 0 / .75);color:#fff;font:12px/1.4 monospace;pointer-events:none'); canvas.parentElement?.append(stats); }
  let statFrames = 0, statSum = 0, statWorst = 0, statLast = 0;
  const textures: WebGLTexture[] = [];
  const images: HTMLImageElement[] = [];
  let disposed = false, ready = false;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, w = 0, h = 0, scale = 1, radius = 1, circumference = 1;
  let position = 0, target = position, goal = position, velocity = 0, pitch = 0, pitchGoal = 0;
  let opened: number | null = null, openProgress = 0, shown = position, next = position, soak = 0, soakStart = 0;
  let active = -1, landed = 0, wheelTime = 0, wheelDir = 0, suppressWheel = 0, lastPosition = position, previousRailVelocity = 0;
  let dark = true, themeStart = 0, themeX = 0, themeY = 0, themeRadius = 1e6;
  let oldColor = [.055,.055,.055], newColor = oldColor;
  let themeText: { element: HTMLElement; old: string; next: string }[] = [];
  const clearThemeText=()=>{themeText.forEach(({element})=>{element.style.removeProperty('background-image');element.style.removeProperty('background-clip');element.style.removeProperty('color');});themeText=[];};
  const heights: number[] = [], widths: number[] = [], centres: number[] = [];
  const labelX = photos.map(()=>0), labelY = photos.map(()=>0), labelStyle = photos.map(()=>'');
  const sways = photos.map(()=>0), flares = photos.map(()=>0), swayVel = photos.map(()=>0), flareVel = photos.map(()=>0);
  let drag: { x: number; y: number; target: number; pitch: number; moved: boolean; time: number; previous: number; speed: number } | null = null;
  let projected: { index: number; left: number; right: number; top: number; bottom: number; depth: number; facing: number }[] = [];
  const marker=document.createElement('i');marker.className='print-ring-front-marker';numbers.append(marker);
  const spans = photos.map((_,i)=> {const span=document.createElement('span'); span.textContent=String(i+1).padStart(2,'0'); numbers.append(span);return span;});
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  photos.forEach((photo,i)=> {
    const texture = gl.createTexture()!; textures.push(texture); gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([74,30,71,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const image = new Image(); images.push(image); image.crossOrigin='anonymous';
    image.onload=()=> {if(disposed)return; gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); schedule();};
    image.onerror=()=> { if(!disposed)cb.failed(); }; image.src=photo.src;
  });
  function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(draw);}
  function layout(){
    w=canvas.clientWidth;h=canvas.clientHeight; const dpr=Math.min(window.devicePixelRatio,1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl!.viewport(0,0,canvas.width,canvas.height);
    scale=ringScale(w,h);let sum=0;
    photos.forEach((photo,i)=>{ const ht=(i%3===0?404:i%3===1?438:354)*scale; heights[i]=ht; widths[i]=ht*photo.width/photo.height; centres[i]=sum+widths[i]!/2;sum+=widths[i]!+48*scale; });
    circumference=Math.max(sum,2*Math.PI*ringRadius(w,h,scale));radius=circumference/(2*Math.PI);
    // Distribute spare circumference evenly so the seam has the same gap.
    centres.forEach((_,i)=>centres[i]!+=(circumference-sum)*i/photos.length);
    lastPosition=position;previousRailVelocity=0;schedule();
  }
  function along(v: number){const floor=Math.floor(v), i=((floor%photos.length)+photos.length)%photos.length; const a=centres[i]??0;const b=i===photos.length-1?circumference+(centres[0]??0):centres[i+1]??0;return Math.floor(floor/photos.length)*circumference+a+(b-a)*(v-floor);}
  function draw(now: number){
    frame=0;if(disposed)return;
    if(stats){const gap=statLast&&now-statLast<250?now-statLast:0;statLast=now;if(gap){statFrames++;statSum+=gap;statWorst=Math.max(statWorst,gap);}if(statFrames>=30){stats.textContent=`frame ${(statSum/statFrames).toFixed(1)} ms · worst ${statWorst.toFixed(1)} ms`;statFrames=0;statSum=0;statWorst=0;}}
    const dt=clamp((now-(last||now-16))/1000,1/240,1/30);last=now;
    if(wheelTime&&now-wheelTime>160){target=boundPrint(settleWheel(target,wheelDir),photos.length);wheelTime=0;}
    const prev=position;
    for(let step=0;step<2;step++){
      const d=dt/2;
      goal+= (target-goal)*(1-Math.exp(-12*d));
      if(reduce.matches){position=target;goal=target;velocity=0;pitch=pitchGoal;openProgress=opened===null?0:1;}
      else { const stiffness=drag?140:64;velocity+=(stiffness*(goal-position)-2*Math.sqrt(stiffness)*velocity)*d;position=boundPrint(position+velocity*d,photos.length);pitch+=(pitchGoal-pitch)*(1-Math.exp(-4*d));openProgress+=((opened===null?0:1)-openProgress)*(1-Math.exp(-2.8*d)); }
    }
    if(Math.abs(target-position)<.0001&&Math.abs(velocity)<.001){position=target;velocity=0;}
    if(Math.abs((opened===null?0:1)-openProgress)<.001)openProgress=opened===null?0:1;
    const railVelocity=(along(position)-along(prev))/dt;
    const acceleration=clamp((railVelocity-previousRailVelocity)/dt,-30000,30000);previousRailVelocity=railVelocity;lastPosition=prev;
    const front=along(position), flat=openProgress*openProgress, p=pitch*(1-openProgress), H0=504*scale;
    const D=h/2/Math.tan(Math.PI/12), steep=1-Math.cos(p);
    const chosen=opened??wrapPrint(position,photos.length), ch=heights[chosen]??H0, cw=widths[chosen]??H0*.66;
    const tall=w/h<=1.05;
    const short=!tall&&(h<=520||w<=860);
    const room=tall?Math.max(80,h*(h<=620?.44:.52)-112):short?h-160:h*.72;
    const zoom=Math.min(room/ch,(tall?w*.78:short?w*.39:w*.42)/cw);
    const centreX=tall?w/2:short?w*.235:w*.27;
    const top=tall?108+(room-ch*zoom)/2:short?72+(room-ch*zoom)/2:h/2-zoom*(ch/2+8*scale);
    const distRing=Math.max(radius+D,(2*radius*Math.abs(Math.sin(p))+H0*Math.cos(p))/(.92*2*Math.tan(Math.PI/12)),w<h?2*radius*Math.abs(Math.sin(p))/(.92*2*Math.tan(Math.PI/12)*w/h):0);
    const dist=distRing*(1-openProgress)+(radius+D/Math.max(.1,zoom))*openProgress;
    const lift=-H0*(.546-.322*steep)*(1-openProgress)+(top-h/2)/Math.max(.1,zoom)*openProgress;
    const pan=(w/2-centreX)/Math.max(.1,zoom)*openProgress;
    const project=(x:number,y:number,z:number)=> {
      const yy=Math.cos(p)*(y-lift)-Math.sin(p)*z;
      const depth=Math.max(20,dist-Math.sin(p)*(y-lift)-Math.cos(p)*z);
      return { x:w/2+(x-pan)*D/depth, y:h/2-yy*D/depth+H0*.0714*(1-steep)*(1-openProgress),depth };
    };
    const pack=(x:number,y:number,z:number,u:number,v:number,shade:number)=>{const q=project(x,y,z);const depthN=(q.depth-20)/(16000-20)*2-1;return [(q.x/w*2-1)*q.depth,(1-q.y/h*2)*q.depth,depthN*q.depth,q.depth,u,v,shade];};
    gl!.useProgram(program);
    gl!.uniform2f(uniforms['size']!,canvas.width,canvas.height);
    gl!.uniform2f(uniforms['origin']!,themeX*canvas.width/w,themeY*canvas.height/h);
    if(themeStart){const t=clamp((now-themeStart)/(reduce.matches?1:1900),0,1);themeRadius=smooth(t)*Math.hypot(w,h)*1.15;if(t===1){themeStart=0;oldColor=newColor;themeRadius=1e6;clearThemeText();}}
    gl!.uniform1f(uniforms['radius']!,themeRadius*canvas.width/w);gl!.uniform3fv(uniforms['old']!,oldColor);gl!.uniform3fv(uniforms['new']!,newColor);
    gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT);
    const upload=(data:Float32Array, mode:number, primitive:number)=> {gl!.uniform1f(uniforms['mode']!,mode);gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer);gl!.bufferData(gl!.ARRAY_BUFFER,data,gl!.DYNAMIC_DRAW);gl!.drawArrays(primitive,0,data.length/STRIDE);};
    const cosP=Math.cos(p),sinP=Math.sin(p),railK=(1-flat)/radius,dropY=H0*.0714*(1-steep)*(1-openProgress);
    gl!.disable(gl!.DEPTH_TEST);upload(backdrop,2,gl!.TRIANGLES);gl!.enable(gl!.DEPTH_TEST);
    projected=[];
    if(soakStart){soak=clamp((now-soakStart)/(reduce.matches?1:2000),0,1);if(soak===1){shown=next;soakStart=0;soak=0;}}
    photos.forEach((_,i)=>{
      let x=(centres[i]??0)-front;x=((x+circumference/2)%circumference+circumference)%circumference-circumference/2;
      const angle=x/radius;const height=heights[i]!,width=widths[i]!;
      const rank=Math.min(8,Math.abs(shortestPrint(chosen,i,photos.length)-chosen));
      const roll=i===chosen?0:smooth(clamp((openProgress-.035*rank)/.7,0,1));
      const far=smooth((Math.abs(angle)-Math.PI/2)/(.35*Math.PI)); const effectiveRoll=Math.max(roll,flat*far);
      const omega=2*Math.PI*Math.sqrt(H0/height);
      if(!reduce.matches){swayVel[i]!+=(.85*acceleration-omega*omega*sways[i]!-2*.34*omega*swayVel[i]!)*dt;sways[i]=clamp(sways[i]!+swayVel[i]!*dt,-.6*height,.6*height);flareVel[i]!+=(railVelocity*railVelocity/radius-omega*omega*flares[i]!-2*.7*omega*flareVel[i]!)*dt;flares[i]=clamp(flares[i]!+flareVel[i]!*dt,0,.8*height);}
      const sway=.2*height*Math.tanh(sways[i]!/(.2*height))*(1-openProgress),flare=.34*height*Math.tanh(flares[i]!/(.34*height))*(1-openProgress);
      const hem=(sway*sway+flare*flare)/(2*height)*.7;
      const point=(u:number,v:number)=> {const r=railPoint(x+(u-.5)*width+sway*v**1.7,radius,flat);return {x:r.x+Math.sin(r.angle)*flare*v**1.7,y:-height*v+hem*v*v,z:r.z+Math.cos(r.angle)*flare*v**1.7,angle:r.angle};};
      const a=point(0,0),b=point(1,0),c=point(0,1),d=point(1,1);
      const corners=[a,b,c,d].map(q=>project(q.x,q.y,q.z));
      const bounds={index:i,left:Math.min(...corners.map(q=>q.x)),right:Math.max(...corners.map(q=>q.x)),top:Math.min(...corners.map(q=>q.y)),bottom:Math.max(...corners.map(q=>q.y)),depth:corners[0]!.depth,facing:Math.cos(angle)};
      if(effectiveRoll<.98)projected.push(bounds);
      const nq=project(a.x,a.y+30*scale,a.z);
      const span=spans[i]!;labelX[i]=nq.x+8*scale;labelY[i]=nq.y-8;
      const look=`${labelX[i]!.toFixed(1)},${labelY[i]!.toFixed(1)},${((.28+.72*smooth((Math.cos(angle)+.2)/.7))*(1-effectiveRoll)).toFixed(3)},${i===wrapPrint(position,photos.length)?1:0}`;
      if(look!==labelStyle[i]){labelStyle[i]=look;span.style.transform=`translate(${labelX[i]!.toFixed(1)}px,${labelY[i]!.toFixed(1)}px)`;span.style.opacity=(( .28+.72*smooth((Math.cos(angle)+.2)/.7))*(1-effectiveRoll)).toFixed(3);span.style.color=i===wrapPrint(position,photos.length)?'var(--ring-ink)':'var(--ring-muted)';}
      span.style.visibility=nq.y<86||nq.y>h-64||nq.x<16||nq.x>w-20?'hidden':'visible';
      if(effectiveRoll>=.993)return;
      const keep=1-effectiveRoll;
      for(let row=0,o=0;row<=ROWS;row++){
        const v=row/ROWS*keep,vp=v**1.7,py=-height*v+hem*v*v-lift;
        for(let col=0;col<=COLS;col++,o+=STRIDE){
          const u=col/COLS,s=x+(u-.5)*width+sway*vp;
          let rx=s,rz=radius,ang=0;
          if(railK>=.000001){ang=railK*s;rx=Math.sin(ang)/railK;const half=Math.sin(ang/2);rz=radius-2*half*half/railK;}
          const px=rx+Math.sin(ang)*flare*vp,pz=rz+Math.cos(ang)*flare*vp;
          const depth=Math.max(20,dist-sinP*py-cosP*pz);
          const sx=w/2+(px-pan)*D/depth,sy=h/2-(cosP*py-sinP*pz)*D/depth+dropY;
          meshData[o]=(sx/w*2-1)*depth;meshData[o+1]=(1-sy/h*2)*depth;meshData[o+2]=((depth-20)/(16000-20)*2-1)*depth;meshData[o+3]=depth;
          meshData[o+4]=u;meshData[o+5]=v;meshData[o+6]=.94+.08*Math.cos(ang+.45);
        }
      }
      const texIndex=i===chosen&&openProgress>.01?shown:i;
      gl!.activeTexture(gl!.TEXTURE0);gl!.bindTexture(gl!.TEXTURE_2D,textures[texIndex]??textures[i]!);
      gl!.activeTexture(gl!.TEXTURE1);gl!.bindTexture(gl!.TEXTURE_2D,textures[i===chosen?next:i]!);
      gl!.uniform1f(uniforms['back']!,Math.cos(angle)<0?1:0);gl!.uniform1f(uniforms['mix']!,i===chosen?soak:0);
      gl!.uniform1f(uniforms['mode']!,0);gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer);gl!.bufferData(gl!.ARRAY_BUFFER,meshData,gl!.DYNAMIC_DRAW);gl!.drawElements(gl!.TRIANGLES,meshIndex.length,gl!.UNSIGNED_SHORT,0);
    });
    for(const bounds of projected){
      if(bounds.facing<.15)continue;
      spans.forEach((span,i)=>{if(i===bounds.index)return;const x=labelX[i]!,y=labelY[i]!+12;const own=projected.find(q=>q.index===i);if(own&&own.depth>bounds.depth+4&&x>bounds.left&&x<bounds.right&&y>bounds.top&&y<bounds.bottom)span.style.visibility='hidden';});
    }
    const mq=project(0,22*Math.max(scale,.68),radius+2);marker.style.transform=`translate(${mq.x-7}px,${mq.y-7}px)`;marker.style.opacity=String(1-openProgress);
    const dots:number[]=[];
    for(let i=0;i<Math.round(circumference/(16*Math.max(scale,.68)));i++){const x=i*16*Math.max(scale,.68)-front;const wrapped=((x+circumference/2)%circumference+circumference)%circumference-circumference/2;const q=railPoint(wrapped,radius,flat);if(flat>.2&&Math.abs(wrapped)>w)continue;dots.push(...pack(q.x,12.5*Math.max(scale,.68),q.z,0,0,1));}
    upload(new Float32Array(dots),1,gl!.POINTS);
    const index=wrapPrint(position,photos.length);if(index!==active){active=index;cb.active(index);}
    canvas.dataset['position']=String(position);canvas.dataset['pitch']=String(pitch);canvas.dataset['openProgress']=String(openProgress);
    canvas.style.touchAction=opened===null&&(position<=.01||position>=photos.length-1-.01)?'pan-y':'none';
    if(themeStart){
      const originRect=canvas.getBoundingClientRect();
      themeText.forEach(({element,old,next})=>{const rect=element.getBoundingClientRect();const x=themeX+originRect.x-rect.x,y=themeY+originRect.y-rect.y;element.style.backgroundImage=`radial-gradient(circle at ${x}px ${y}px, ${next} 0px, ${next} ${themeRadius}px, ${old} ${themeRadius+1.5}px)`;element.style.backgroundClip='text';element.style.color='transparent';});
    }
    if(!ready){ready=true;cb.ready();}
    const unsettled=!!wheelTime||Math.abs(position-target)>.0001||Math.abs(velocity)>.001||Math.abs(pitch-pitchGoal)>.0001||openProgress!==(opened===null?0:1)||!!themeStart||!!soakStart||swayVel.some(v=>Math.abs(v)>.1)||flareVel.some(v=>Math.abs(v)>.1);
    if(unsettled)schedule();else last=0;
  }
  function close(){if(opened===null)return;opened=null;pitchGoal=0;cb.opened(null);suppressWheel=performance.now()+900;canvas.focus({preventScroll:true});schedule();}
  function open(index=wrapPrint(position,photos.length)){if(opened!==null){close();return;}opened=index;shown=index;next=index;target=boundPrint(index,photos.length);goal=target;cb.opened(index);schedule();}
  function turn(direction:number){if(opened!==null){close();return;}target=boundPrint(Math.round(target)+direction,photos.length);schedule();}
  const wheel=(e:WheelEvent)=>{if(e.ctrlKey)return;if(opened===null){const px=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?h:1):0;const step=alignStep((canvas.parentElement??canvas).getBoundingClientRect().top,px,.35*h,px>0?position<photos.length-1-.01:position>.01);if(step===null)return;if(step!==0){e.preventDefault();window.scrollBy({top:step,behavior:'instant'});landed=performance.now()+260;wheelTime=0;return;}}const delta=wheelPrintDelta(e.deltaX,e.deltaY,e.deltaMode,h,circumference/photos.length);if(opened===null&&releasePageScroll(position,target,delta,photos.length)){wheelTime=0;return;}e.preventDefault();const now=performance.now();if(now<landed)return;if(opened!==null){close();return;}if(now<suppressWheel){suppressWheel=now+250;return;}target=boundPrint(target+delta,photos.length);wheelDir=Math.sign(delta)||wheelDir;wheelTime=now;schedule();};
  /* Leftover scroll momentum just after landing must not carry the page past the gallery. */
  const settle=()=>{if(opened!==null||performance.now()>=landed)return;const top=(canvas.parentElement??canvas).getBoundingClientRect().top;if(Math.abs(top)>1&&Math.abs(top)<=.35*h)window.scrollBy({top,behavior:'instant'});};
  const down=(e:PointerEvent)=>{if(e.button!==0)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,target,pitch:pitchGoal,moved:false,time:performance.now(),previous:target,speed:0};};
  const move=(e:PointerEvent)=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(!drag.moved)return;canvas.style.cursor='grabbing';if(opened!==null)return;target=boundPrint(drag.target-dx/(circumference/photos.length),photos.length);goal=target;pitchGoal=tiltPrint(drag.pitch,dy);const now=performance.now();drag.speed=(target-drag.previous)/Math.max(.016,(now-drag.time)/1000);drag.time=now;drag.previous=target;schedule();};
  const up=(e:PointerEvent)=>{if(!drag)return;const was=drag;drag=null;canvas.style.cursor='grab';if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(was.moved){target=boundPrint(releasePrint(target,was.speed),photos.length);schedule();return;}if(opened!==null){close();return;}const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;const hit=projected.filter(q=>q.facing>=.15&&x>=q.left&&x<=q.right&&y>=q.top&&y<=q.bottom).sort((a,b)=>a.depth-b.depth)[0];if(hit)open(hit.index);};
  const cancel=()=>{drag=null;canvas.style.cursor='grab';target=Math.round(target);schedule();};
  const key=(e:KeyboardEvent)=>{if(e.target!==canvas)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Escape'].includes(e.key))e.preventDefault();if(e.key==='Escape')close();else if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowRight'?1:-1);else if(e.key==='ArrowDown'||e.key==='ArrowUp'){pitchGoal=tiltPrint(pitchGoal,e.key==='ArrowDown'?12/.28:-12/.28);schedule();}else if(e.key==='Enter'||e.key===' ')open();};
  const lost=(e:Event)=>{e.preventDefault();cb.failed();};const restored=()=>cb.failed();
  canvas.addEventListener('wheel',wheel,{passive:false});window.addEventListener('scroll',settle,{passive:true});canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('keydown',key);canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
  const resize=new ResizeObserver(layout);resize.observe(canvas);reduce.addEventListener('change',schedule);layout();
  return {turn,open,close,front:()=>{pitchGoal=0;schedule();},photo:(i)=>{if(soakStart||opened===null||i===shown)return false;next=i;soakStart=performance.now();schedule();return true;},theme:(isDark,x,y)=>{if(themeStart)return;dark=isDark;oldColor=newColor;newColor=dark?[.055,.055,.055]:[1,1,1];themeX=x;themeY=y;themeStart=performance.now();
    themeText=Array.from(canvas.parentElement?.querySelectorAll<HTMLElement>('.print-gallery-header h2,.print-gallery-header p,.print-gallery-tools button,.print-gallery-caption span,.print-continue,.print-project h3,.print-project p,.print-project dt,.print-project dd,.print-project-return,.print-ring-numbers span')??[]).map(element=>{const old=getComputedStyle(element).color;const css=getComputedStyle(canvas.parentElement!);const token=element.matches('.print-gallery-header p,.print-project-heading p,.print-project dt')?'--ring-muted':'--ring-ink';return {element,old,next:token==='--ring-muted'?css.getPropertyValue('--primary'):(dark?'rgb(247,247,244)':'rgb(37,37,37)')};});schedule();},dispose:()=>{disposed=true;clearThemeText();cancelAnimationFrame(frame);resize.disconnect();reduce.removeEventListener('change',schedule);images.forEach(im=>{im.onload=null;im.onerror=null;});canvas.removeEventListener('wheel',wheel);window.removeEventListener('scroll',settle);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('keydown',key);canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buffer);gl.deleteBuffer(indexBuffer);stats?.remove();gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);numbers.replaceChildren();}};
}
