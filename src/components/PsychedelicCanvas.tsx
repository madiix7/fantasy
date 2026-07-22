import { useEffect, useRef } from "react";

/**
 * Fullscreen psychedelic WebGL shader.
 * - domain-warped fbm noise (classic IQ warp) driving an OKLCH-ish cosine palette
 * - kaleidoscopic polar folding that intensifies with scroll
 * - mouse-reactive distortion field
 * - 4-on-the-floor "beat" pulse ~122 BPM
 */
const FRAG = `
precision highp float;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;   // normalized -1..1
uniform float u_scroll;  // 0..1 page scroll progress
uniform float u_intensity;

#define TAU 6.28318530718

mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }

float hash(vec2 p){
  p = fract(p*vec2(123.34, 456.21));
  p += dot(p, p+45.32);
  return fract(p.x*p.y);
}

float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  float a = hash(i);
  float b = hash(i+vec2(1,0));
  float c = hash(i+vec2(0,1));
  float d = hash(i+vec2(1,1));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}

float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<6;i++){
    v += a*noise(p);
    p = rot(0.62)*p*2.03 + vec2(3.7, 1.3);
    a *= 0.52;
  }
  return v;
}

// Inigo Quilez cosine palette — tuned for acid magenta/cyan/lime
vec3 pal(float t){
  vec3 a = vec3(0.5, 0.5, 0.5);
  vec3 b = vec3(0.5, 0.5, 0.5);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.00, 0.33, 0.67);
  return a + b*cos(TAU*(c*t + d));
}

void main(){
  vec2 uv = (gl_FragCoord.xy*2.0 - u_res) / min(u_res.x, u_res.y);

  // kaleidoscope fold — segments breathe with time + scroll
  float segs = 6.0 + floor(4.0*(0.5+0.5*sin(u_time*0.13))) + floor(u_scroll*4.0);
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float seg = TAU/segs;
  ang = mod(ang, seg);
  ang = abs(ang - seg*0.5);
  vec2 k = vec2(cos(ang), sin(ang)) * r;

  // mouse gravity well
  vec2 m = u_mouse;
  float md = length(uv - m);
  k += 0.22 * normalize(uv - m + 1e-4) * exp(-md*2.2) * sin(u_time*1.7);

  float t = u_time*0.12;

  // double domain warp
  vec2 q = vec2(fbm(k*1.6 + t), fbm(k*1.6 + vec2(5.2,1.3) - t));
  vec2 w = vec2(fbm(k*1.6 + 3.0*q + vec2(1.7,9.2) + t*0.7),
                fbm(k*1.6 + 3.0*q + vec2(8.3,2.8) - t*0.6));
  float f = fbm(k*1.6 + 3.2*w);

  vec3 col = pal(f + 0.35*q.x + 0.25*w.y + u_time*0.03);
  col = mix(col, pal(f*1.7 - u_time*0.05 + 0.5), 0.45);

  // deepen saturation — neon, not pastel
  col = pow(max(col, 0.0), vec3(1.35));
  col *= 0.92;

  // neon edge lighting on warp contours
  float edge = smoothstep(0.42, 0.5, abs(fract(f*6.0 + u_time*0.22) - 0.5));
  col += pal(u_time*0.07 + f) * pow(1.0-edge, 3.0) * 0.55;

  // 122 BPM four-on-the-floor pulse
  float beat = pow(0.5 + 0.5*sin(u_time*2.034*TAU*0.5), 8.0);
  col *= 0.80 + 0.42*beat;

  // vignette + deep violet core
  col *= 1.0 - 0.62*dot(uv*0.72, uv*0.72);
  col += vec3(0.22,0.03,0.38) * exp(-r*2.6) * 0.3;

  // intensity dimmer (used under content sections)
  col *= u_intensity;

  // subtle posterize for that printed-acid feel
  col = floor(col*24.0)/24.0 + col*0.04;

  // scanline shimmer
  col += 0.02*sin(gl_FragCoord.y*1.7 + u_time*8.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

const VERT = `
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

interface Props {
  className?: string;
  intensity?: number;
  /** when true, shader dims to 34% as you scroll past the first viewport */
  scrollFade?: boolean;
}

export default function PsychedelicCanvas({ className = "", intensity = 1, scrollFade = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;
  const fadeRef = useRef(scrollFade);
  fadeRef.current = scrollFade;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uScroll = gl.getUniformLocation(prog, "u_scroll");
    const uIntensity = gl.getUniformLocation(prog, "u_intensity");

    let mx = 0, my = 0, tmx = 0, tmy = 0;
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX / window.innerWidth) * 2 - 1;
      tmy = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, w * dpr);
      canvas.height = Math.max(1, h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const t = reduced ? 0 : (now - start) / 1000;
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;
      const doc = document.documentElement;
      const scroll = doc.scrollHeight > doc.clientHeight
        ? window.scrollY / (doc.scrollHeight - doc.clientHeight)
        : 0;
      let inten = intensityRef.current;
      if (fadeRef.current) {
        const fade = 1 - Math.min(1, window.scrollY / (window.innerHeight * 0.85));
        inten *= 0.34 + 0.66 * fade;
      }
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uScroll, scroll);
      gl.uniform1f(uIntensity, inten);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
