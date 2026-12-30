import { useEffect, useRef } from "react";

// Six hospitals orbit one shared model; pulses travel inward (weights, not records).
const FRAG = `precision mediump float;
uniform vec2 r; uniform float t, s;
void main(){
  vec2 p=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);
  p-=vec2(r.x>r.y?.55:0.,r.x>r.y?0.:.35);
  p*=1.+s*.6;
  float g=.018/(length(p)+.02);
  for(int i=0;i<6;i++){
    float a=float(i)*1.0472+t*.08+s*2.;
    vec2 n=vec2(cos(a),sin(a)*.62)*.85;
    g+=.006/(length(p-n)+.008);
    float h=clamp(dot(p,n)/dot(n,n),0.,1.);
    float d=length(p-n*h);
    g+=.0012/(d+.004)*(.25+pow(fract(h+t*.22+float(i)*.17),8.));
  }
  g+=.002/(abs(length(p*vec2(1.,1.61))-.85)+.012);
  gl_FragColor=vec4(vec3(.176,.851,.769)*g,min(g,1.));
}`;

export default function Hero() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const gl = c.getContext("webgl");
    if (!gl) return; // the page background is the fallback
    const sh = (type, src) => {
      const o = gl.createShader(type);
      gl.shaderSource(o, src);
      gl.compileShader(o);
      return o;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const v = gl.getAttribLocation(prog, "v");
    gl.enableVertexAttribArray(v);
    gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
    const [r, t, s] = ["r", "t", "s"].map((n) => gl.getUniformLocation(prog, n));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    const draw = (ms) => {
      const k = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
        gl.viewport(0, 0, w, h);
      }
      const scroll = parseFloat(document.documentElement.style.getPropertyValue("--scroll")) || 0;
      gl.uniform2f(r, w, h);
      gl.uniform1f(t, still ? 0 : ms / 1000);
      gl.uniform1f(s, still ? 0 : scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} className="hero-gl" aria-hidden="true" />;
}
