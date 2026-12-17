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
precision highp float;
varying vec2 uv;
uniform vec2 size;
uniform float progress;
uniform sampler2D studio, mobile, restaurant;
uniform vec2 crop;

vec2 rotate2(vec2 p, float a) { float s = sin(a), c = cos(a); return mat2(c,-s,s,c)*p; }
float sat(float v) { return clamp(v,0.,1.); }
float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 mirrorUV(vec2 p) { return 1.-abs(mod(p,2.)-1.); }
vec3 photograph(sampler2D photo, vec2 p) {
  vec3 rgb=texture2D(photo,mirrorUV((p-.5)*crop+vec2(.5+.18*(1.-crop.x),.5))).rgb;
  float y=dot(rgb,vec3(.28,.59,.13));
  return mix(vec3(y*1.10,y*1.015,y*.88),rgb,.25);
}

float stars(vec2 p,float cells) {
  vec2 g=p*cells, id=floor(g), offset=vec2(hash(id),hash(id+7.));
  float d=length(fract(g)-(.15+.7*offset));
  return (1.-smoothstep(.002,.085,d))*smoothstep(.46,.97,hash(id+38.));
}

void main() {
  float p=progress;
  if(p<.001) {gl_FragColor=vec4(photograph(studio,uv),1.);return;}
  if(p>.999) {gl_FragColor=vec4(photograph(restaurant,uv),1.);return;}
  vec2 aspect=size/min(size.x,size.y);
  vec2 centre=vec2(.57+.09*sin(p*5.2),.47+.065*sin(p*6.0));
  vec2 v=(uv-centre)*aspect;
  float r=max(length(v),.002), theta=atan(v.y,v.x);
  float active=sin(p*3.14159265);
  float twist=.49*sin(2.*theta+2.7*p)+.21*sin(3.*theta-2.*p);
  float dist=r*exp(.24*twist);
  float hole=mix(-.17,length(aspect)*.88,smoothstep(.015,.985,p));
  float lip=dist-hole;
  float band=exp(-lip*lip/(.030+.036*active))*active;
  vec2 radial=v/r, tangent=vec2(-radial.y,radial.x);
  vec2 bend=(radial*(.61+.22*cos(theta*2.-p*7.))+tangent*(.20+.25*sin(theta+p*5.)))*band;
  vec2 outward=centre+rotate2(v+bend*.70,band*(.55+.18*sin(3.*theta)))/aspect;
  vec2 inward=centre+rotate2(v-bend*.89,-band*.63)/aspect;
  vec3 original=photograph(studio,outward);
  vec3 destination=photograph(mobile,inward);
  float lastWave=(p-.76)*6.4+uv.y*.17+.05*sin(uv.y*6.-p*8.);
  float lastEdge=lastWave-uv.x;
  float lastBend=exp(-lastEdge*lastEdge*52.)*smoothstep(.74,.81,p);
  destination=mix(photograph(mobile,inward+radial*.075*lastBend),
                  photograph(restaurant,inward-tangent*.09*lastBend),smoothstep(-.065,.065,lastEdge));
  vec3 background=mix(destination,original,smoothstep(-.05,.05,lip));

  // A deep aperture with three parallax distances. All positions derive from the scroll value.
  vec2 sky=rotate2(v,.22*p);
  vec3 space=vec3(.018,.027,.033)+.032*vec3(.87,.97,.95)*exp(-r*2.);
  float specks=stars(sky/(.68+.85*p)+1.3,65.)*.49+stars(sky/(.44+1.13*p)-2.,39.)*.75
             +stars(sky/(.23+1.6*p)+6.,24.)*.88;
  space+=specks*vec3(1.,.88,.69);
  float dustAxis=sky.y+.46*sky.x+.065*sin(sky.x*6.+p);
  float dust=exp(-pow(dustAxis*8.,2.))*(.5+.5*sin(sky.x*11.+sky.y*7.));
  space+=vec3(.069,.059,.045)*dust;
  float night=smoothstep(.10,.40,p)*(1.-smoothstep(.52,.77,p));
  background=mix(background,space,night*(1.-smoothstep(-.11,.035,lip))*.99);

  // Interleaved, twisted glass sheets. Their changing normals reflect the original photograph.
  vec3 metal=vec3(.08,.095,.10);
  float coverage=0.;
  for(int i=0;i<7;i++){
    float k=float(i)/6.;
    float corr=.055*sin(3.*theta+4.5*p+k*4.)+.034*cos(5.*theta-4.*p+k*6.);
    float fold=lip+(.28*k-.095)+corr+.13*sin(theta*2.+k*4.+p*4.);
    float width=.031+.035*(1.-k);
    float surface=exp(-fold*fold/(width*width*2.));
    float normal=fold/width;
    float az=.5+.5*cos(theta*2.-.8+k*2.+p*3.);
    float shine=exp(-pow((normal-.45)*3.4,2.))*(.24+.76*pow(az,2.));
    float edge=exp(-pow((normal+.65)*6.2,2.));
    vec2 reflection=centre+rotate2(v,.4+k)+radial*(normal*.26)+tangent*.18*sin(theta*3.+k*4.);
    vec3 env=photograph(studio,reflection);
    vec3 alloy=mix(vec3(.21,.115,.063),vec3(.38,.43,.40),az);
    vec3 material=vec3(.036,.043,.045)+env*(.39+.28*az)+alloy*(.16+.55*az)
                  +shine*vec3(.94,.80,.58)+edge*vec3(.30,.39,.37);
    metal=mix(metal,material,surface);
    coverage=max(coverage,surface);
  }
  vec3 color=mix(background,metal,sat(coverage*active*1.38));
  color+=vec3(.16,.115,.067)*exp(-abs(lip)*8.)*active;
  gl_FragColor=vec4(color,1.);
}`;

export function HeroMotion() {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current, layer=canvas?.parentElement;
    const track=canvas?.closest<HTMLElement>(".flight-track, .home-flight");
    if(!canvas || !layer || !track) return;
    // Touch devices use the lightweight CSS photo transition, not a shader.
    // Avoid compiling the shader on reduced-motion or narrow screens.
    if (matchMedia("(max-width: 767px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const sources=Array.from(layer.querySelectorAll<HTMLImageElement>("img.studio-scene"));
    const images=sources.length===1 ? [sources[0],sources[0],sources[0]] : sources;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    if(images.length!==3) return;
    const gl=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false,powerPreference:"low-power"});
    if(!gl) return;
    const program=gl.createProgram(), buffer=gl.createBuffer();
    if(!program || !buffer) return;
    const shaders:WebGLShader[]=[], textures:WebGLTexture[]=[];
    let alive=true,ready=false,visible=false,frame=0;
    const locations:Record<string, WebGLUniformLocation|null>={};
    let elapsed=0, previous=0, painted=0;
    function draw(now:number){
      frame=0;
      if(!alive || !ready || !visible || document.hidden || !canvas || !layer || !gl || !track || reduced.matches) return;
      elapsed+=previous ? Math.min(100,now-previous) : 0;
      previous=now;
      frame=requestAnimationFrame(draw);
      if(now-painted<1000/32)return;
      painted=now;
      const width=layer.clientWidth,height=layer.clientHeight;
      const dpr=Math.min(devicePixelRatio,1.5,1500/Math.max(width,height,1));
      const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      const span=track.classList.contains("home-flight") ? track.offsetHeight : track.offsetHeight-(track.firstElementChild?.clientHeight??innerHeight);
      const scroll=Math.min(1,Math.max(0,-track.getBoundingClientRect().top/Math.max(1,span)));
      const phase=elapsed/7500+scroll*.72;
      const progress=(1-Math.cos(phase*Math.PI))/2;
      const ratio=(w/h)/(images[0].naturalWidth/images[0].naturalHeight);
      gl.uniform2f(locations.crop,Math.min(1,ratio),Math.min(1,1/ratio));
      gl.uniform2f(locations.size,w,h);gl.uniform1f(locations.progress,progress);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      canvas.style.visibility="visible";
    }
    function queue(){
      if(reduced.matches || !visible || document.hidden || !ready){
        cancelAnimationFrame(frame);frame=0;previous=0;
        if(reduced.matches)canvas!.style.visibility="hidden";
        return;
      }
      if(!frame)frame=requestAnimationFrame(draw);
    }
    function lost(){ready=false;canvas!.style.visibility="hidden";}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue();});observer.observe(layer);
    const resize=new ResizeObserver(queue);resize.observe(layer);
    reduced.addEventListener("change",queue);document.addEventListener("visibilitychange",queue);
    window.addEventListener("scroll",queue,{passive:true});canvas.addEventListener("webglcontextlost",lost);
    Promise.all(images.map(img=>img.decode())).then(()=>{
      if(!alive)return;
      for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
        const s=gl.createShader(type);if(!s)return;shaders.push(s);
        gl.shaderSource(s,source);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return;
        gl.attachShader(program,s);
      }
      gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
      gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const attr=gl.getAttribLocation(program,"position");gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      for(const [i,name] of ["studio","mobile","restaurant"].entries()){
        const tex=gl.createTexture();if(!tex)return;textures.push(tex);
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);
        for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(program,name),i);
      }
      for(const key of ["crop","progress","size"])locations[key]=gl.getUniformLocation(program,key);
      ready=true;queue();
    }).catch(()=>{});
    return ()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();
      window.removeEventListener("scroll",queue);reduced.removeEventListener("change",queue);
      document.removeEventListener("visibilitychange",queue);canvas.removeEventListener("webglcontextlost",lost);
      textures.forEach(t=>gl.deleteTexture(t));shaders.forEach(s=>gl.deleteShader(s));gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[]);
  return <canvas className="flight-glass" aria-hidden="true" ref={ref}/>;
}
