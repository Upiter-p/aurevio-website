"use client";

import { useEffect, useRef } from "react";

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision mediump float;
varying vec2 uv;
uniform sampler2D outgoing, incoming;
uniform vec2 crop, pointer;
uniform float phase, age;
vec2 cover(vec2 point) { return (point - vec2(.68,.5)) * crop + vec2(.68,.5); }
void main() {
  float wave = sin(uv.y * 5.8 + phase * 4.) * .05 + sin(uv.y * 2.6 - phase * 3.) * .13;
  float edge = uv.x - (1.31 - phase * 1.62 + wave);
  float ridge = exp(-edge * edge * 60.) * sin(3.14159 * phase);
  vec2 bend = vec2(.13 + .04 * uv.y, .047 * sin(uv.y * 5.)) * ridge;
  vec2 offset = pointer * .009;
  vec2 a = cover((uv-.5) * (.95-.07*phase) + .5 + offset + bend);
  vec2 b = cover((uv-.5) * (.86+.10*(1.-exp(-age*.48))) + .5 + offset - bend*.72);
  vec3 rgb = mix(texture2D(outgoing,a).rgb, texture2D(incoming,b).rgb, smoothstep(-.045,.045,edge));
  gl_FragColor = vec4(rgb + vec3(.105,.077,.048)*ridge, 1.);
}`;

// Only the existing decorative background is painted. All controls remain native.
export function HeroMotion() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const layer = canvas?.parentElement;
    if (!canvas || !layer) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const images = Array.from(layer.querySelectorAll<HTMLImageElement>("img.studio-scene"));
    if (!images.length || reduced.matches) return;
    const gl = canvas.getContext("webgl", {alpha: false, antialias: false, powerPreference: "low-power"});
    if (!gl) return;

    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const shaders: WebGLShader[] = [];
    const textures: WebGLTexture[] = [];
    let disposed = false, ready = false, visible = false, frame = 0, last = 0, elapsed = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const hero = layer.parentElement;
    let loc: Record<string, WebGLUniformLocation | null> = {};
    function render(now: number) {
      frame = 0;
      if (!gl || !canvas || !layer || !ready || !visible || reduced.matches || document.hidden || disposed) return;
      elapsed += last ? Math.min((now-last)/1000,.075) : 0;
      last = now;
      const seconds = 5.2, step = Math.floor(elapsed/seconds);
      const next = step % images.length, prev = step ? (next+images.length-1)%images.length : next;
      const age = elapsed % seconds, t = step ? Math.min(1,age/1.28) : 1;
      const width = Math.max(1,Math.round(layer.clientWidth*Math.min(devicePixelRatio,1.4)));
      const height = Math.max(1,Math.round(layer.clientHeight*Math.min(devicePixelRatio,1.4)));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width; canvas.height = height; gl.viewport(0,0,width,height);
      }
      const ratio = (width/height)/(images[next].naturalWidth/images[next].naturalHeight);
      x += (targetX-x)*.10; y += (targetY-y)*.10;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,textures[prev]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,textures[next]);
      gl.uniform2f(loc.crop,Math.min(1,ratio),Math.min(1,1/ratio));
      gl.uniform2f(loc.pointer,x,y); gl.uniform1f(loc.phase,t*t*(3-2*t)); gl.uniform1f(loc.age,age);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      canvas.style.visibility = "visible";
      frame = requestAnimationFrame(render);
    }
    function sync() {
      cancelAnimationFrame(frame); last=0;
      if (reduced.matches || !ready) canvas!.style.visibility="hidden";
      if (ready && visible && !document.hidden && !reduced.matches && !disposed) frame=requestAnimationFrame(render);
    }
    function move(event: PointerEvent) {
      if (!hero || event.pointerType!=="mouse") return;
      const box=hero.getBoundingClientRect();
      targetX=(event.clientX-box.left)/box.width*2-1; targetY=1-(event.clientY-box.top)/box.height*2;
    }
    function reset(){targetX=0;targetY=0;}
    function contextLost(){ready=false;sync();}
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(layer);
    reduced.addEventListener("change",sync); document.addEventListener("visibilitychange",sync);
    hero?.addEventListener("pointermove",move); hero?.addEventListener("pointerleave",reset);
    canvas.addEventListener("webglcontextlost",contextLost);

    Promise.all(images.map(img=>img.decode())).then(()=>{
      if(disposed || !program || !buffer) return;
      for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
        const shader=gl.createShader(type);
        if(!shader)return;
        shaders.push(shader); gl.shaderSource(shader,source); gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;
        gl.attachShader(program,shader);
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
      gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const pos=gl.getAttribLocation(program,"position");
      gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
      loc=Object.fromEntries(["crop","phase","pointer","age","incoming","outgoing"].map(name=>[name,gl.getUniformLocation(program,name)]));
      gl.uniform1i(loc.outgoing,0);gl.uniform1i(loc.incoming,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      for(const img of images){
        const texture=gl.createTexture(); if(!texture)return;
        textures.push(texture); gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
        for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
      }
      ready=true; sync();
    }).catch(()=>{ /* Original image layers also handle an unavailable renderer. */ });
    return ()=>{
      disposed=true; cancelAnimationFrame(frame);observer.disconnect();
      document.removeEventListener("visibilitychange",sync);reduced.removeEventListener("change",sync);
      hero?.removeEventListener("pointermove",move);hero?.removeEventListener("pointerleave",reset);
      canvas.removeEventListener("webglcontextlost",contextLost);canvas.style.visibility="hidden";
      textures.forEach(t=>gl.deleteTexture(t));shaders.forEach(s=>gl.deleteShader(s));gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[]);
  return <canvas ref={ref} className="studio-motion-layer" aria-hidden="true" />;
}
