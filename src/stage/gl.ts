import type { Rig } from './rigs'

export type Tex = WebGLTexture
export interface Fx {
  /** 1 spin disc · 2 water ripple · 3 breathe · 4 boing (one-shot) · 5 light pulse · 6 swing */
  kind: 1 | 2 | 3 | 4 | 5 | 6
  x: number; y: number; rx: number; ry: number; amount: number; speed: number
}
export interface BonePose { r?: number; x?: number; y?: number; sx?: number; sy?: number }
export interface PuppetPose {
  bones: Record<string, BonePose>; alpha?: Record<string, number>
  blink: number; mouth: number; turn: number
}
export interface Xform { x: number; y: number; scale: number; flip?: boolean; alpha?: number; light?: [number, number, number]; glow?: number }

const VS_BG = `attribute vec2 p;uniform vec4 cam;varying vec2 u;void main(){u=p;gl_Position=vec4(p.x*1280.*cam.x+cam.z,p.y*720.*cam.y+cam.w,0.,1.);}`
const FS_BG = `precision highp float;varying vec2 u;uniform sampler2D t;uniform sampler2D t2;uniform float mixv;uniform float time;uniform float night;uniform vec4 a[10];uniform vec4 b[10];uniform float w;
vec3 smp(vec2 q){vec3 c=texture2D(t,q).rgb;if(mixv>0.)c=mix(c,texture2D(t2,q).rgb,mixv);return c;}
void main(){vec2 q=u*vec2(1280.,720.);float gl=0.;
for(int i=0;i<10;i++){float k=b[i].z;if(k<.5)continue;vec2 c=a[i].xy,r=a[i].zw,d=(q-c)/r;float l=length(d);float am=b[i].x,sp=b[i].y;
 if(k<1.5){if(l<1.&&(am<=0.||d.y<am)){float an=time*sp;float cs=cos(an),sn=sin(an);d=mat2(cs,-sn,sn,cs)*d;if(am>0.&&d.y>am)d=-d;q=mix(q,c+d*r,smoothstep(1.,.97,l));}}
 else if(k<2.5){float m=smoothstep(1.,.55,l);q+=m*am*vec2(sin(d.y*9.+time*sp*2.3+sin(d.x*5.+time*sp)),cos(d.x*8.-time*sp*1.7));}
 else if(k<3.5){float m=smoothstep(1.,.2,l);float z=sin(time*sp);q=mix(q,c+vec2(0.,r.y)+(q-c-vec2(0.,r.y))*vec2(1.-am*.45*z,1.-am*z),m);}
 else if(k<4.5){float m=smoothstep(1.,.25,l);float z=am*sin(time*sp);q=mix(q,c+vec2(0.,r.y)+(q-c-vec2(0.,r.y))*vec2(1.+z,1.-z),m);}
 else if(k<5.5){gl+=smoothstep(1.,0.,l)*am*(.6+.4*sin(time*sp));}
 else {float m=smoothstep(1.,.7,abs(d.x))*smoothstep(1.,.8,abs(d.y));q.x+=m*am*sin(time*sp)*(d.y+1.)*.5;}
}
vec3 c=smp(clip(q/vec2(1280.,720.)));
if(night>0.){float L=dot(c,vec3(.3,.55,.15));vec3 n=mix(vec3(L),c,.8)*vec3(.44,.56,.98)+pow(max(L-.42,0.)*1.7,1.3)*c*vec3(1.1,.95,.7);n+=vec3(.0,.014,.05)*(1.-L);c=mix(c,n,night);}
c*=1.+gl;gl_FragColor=vec4(c*w,1.);}`.replace('clip(q/vec2(1280.,720.))', 'clamp(q/vec2(1280.,720.),vec2(.001),vec2(.999))')

const VS = `attribute vec2 p;attribute vec2 uv;uniform vec4 cam;varying vec2 u;void main(){u=uv;gl_Position=vec4(p.x*cam.x+cam.z,p.y*cam.y+cam.w,0.,1.);}`
const FS = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 size;uniform vec2 org;uniform vec4 light;uniform float alpha;uniform float glow;uniform float face;uniform vec4 e1;uniform vec4 e2;uniform vec4 mo;uniform vec4 hd;uniform vec3 fv;
float bend(float v,float p){return sign(v)*pow(abs(v),p);}
vec2 eye(vec2 q,vec4 e){if(e.z<1.)return q;vec2 r=e.zw*vec2(1.5,1.75);vec2 d=(q-e.xy)/r;if(abs(d.x)<1.&&abs(d.y)<1.){float k=fv.x*(1.-d.x*d.x*d.x*d.x);d.y=bend(d.y,1./(1.+k*4.5));return e.xy+d*r;}return q;}
void main(){vec2 q=u*size;if(face>.5){q-=org;
 vec2 n=(q-hd.xy)/hd.zw;if(dot(n,n)<1.)q.x-=fv.z*hd.z*.13*(1.-n.x*n.x)*(1.-n.y*n.y);
 vec2 r=mo.zw*vec2(1.45,2.);vec2 d=(q-mo.xy)/r;if(abs(d.x)<1.&&abs(d.y)<1.){float k=(1.-d.x*d.x);float o=fv.y;d.y=bend(d.y,o>0.?1.+o*.55*k:1./(1.-o*1.5*k));q=mo.xy+d*r;}
 q=eye(q,e1);q=eye(q,e2);q+=org;}
 vec4 c=texture2D(t,q/size);if(c.a<.004)discard;vec3 k=c.rgb*light.rgb;k+=glow*vec3(1.,.8,.35)*c.a*.35;gl_FragColor=vec4(k,c.a)*alpha;}`
const FS_SOFT = `precision mediump float;varying vec2 u;uniform vec4 col;uniform float shape;void main(){float l=length(u);float a;if(shape<.5)a=smoothstep(1.,0.,l);else if(shape<1.5){a=smoothstep(1.,.9,l);}else{vec2 q=abs(u);a=clamp((.012/(q.x*q.y+.012))*(1.-l),0.,1.);}gl_FragColor=vec4(col.rgb*col.a*a,col.a*a);}`

interface LayerMesh { name: string; rest: Float32Array; uv: WebGLBuffer; pos: WebGLBuffer; out: Float32Array; idx: WebGLBuffer; count: number; bone?: string; bones?: string[]; weights?: Float32Array; org: [number, number] }
type Mat = [number, number, number, number, number, number]
const mul = (m: Mat, n: Mat): Mat => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]

export class Painter {
  gl: WebGLRenderingContext
  private bg: WebGLProgram; private sp: WebGLProgram; private so: WebGLProgram
  private quad: WebGLBuffer; private qpos: WebGLBuffer; private quv: WebGLBuffer; private qidx: WebGLBuffer
  private meshes = new Map<string, LayerMesh[]>()
  private loc = new Map<WebGLProgram, Record<string, WebGLUniformLocation | null>>()
  cam: [number, number, number, number] = [1, 1, 0, 0]

  canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement, opaque = true) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl', { alpha: !opaque, premultipliedAlpha: true, antialias: true })
    if (!gl) throw new Error('WebGL unavailable')
    this.gl = gl
    this.bg = this.program(VS_BG, FS_BG); this.sp = this.program(VS, FS); this.so = this.program(VS, FS_SOFT)
    this.quad = this.buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]))
    this.qpos = gl.createBuffer()!; this.quv = this.buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]))
    this.qidx = gl.createBuffer()!; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.qidx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 1, 3, 2]), gl.STATIC_DRAW)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }
  private program(vs: string, fs: string): WebGLProgram {
    const gl = this.gl, p = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'uv'); gl.linkProgram(p); this.loc.set(p, {}); return p
  }
  private u(p: WebGLProgram, n: string) { const c = this.loc.get(p)!; return n in c ? c[n] : (c[n] = this.gl.getUniformLocation(p, n)) }
  private buffer(d: Float32Array): WebGLBuffer { const gl = this.gl, b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b }

  texture(img: TexImageSource): Tex {
    const gl = this.gl, t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    return t
  }
  private bind(t: Tex, unit = 0) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(gl.TEXTURE0) }
  resize(w: number, h: number, dpr: number) {
    const W = Math.round(w * dpr), H = Math.round(h * dpr)
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H }
    this.gl.viewport(0, 0, W, H)
  }
  /** art-space rectangle that fills the canvas */
  view(x: number, y: number, w: number, h: number) { this.cam = [2 / w, -2 / h, -1 - (2 * x) / w, 1 + (2 * y) / h] }
  clear() { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT) }

  background(t: Tex, time: number, fx: Fx[], night: number, t2?: Tex | null, mix = 0, bright = 1) {
    const gl = this.gl, p = this.bg; gl.useProgram(p); this.bind(t); this.bind(t2 ?? t, 1)
    gl.uniform1i(this.u(p, 't'), 0); gl.uniform1i(this.u(p, 't2'), 1); gl.uniform1f(this.u(p, 'mixv'), t2 ? mix : 0)
    gl.uniform4fv(this.u(p, 'cam'), this.cam); gl.uniform1f(this.u(p, 'time'), time); gl.uniform1f(this.u(p, 'night'), night); gl.uniform1f(this.u(p, 'w'), bright)
    const a = new Float32Array(40), b = new Float32Array(40)
    fx.slice(0, 10).forEach((f, i) => { a.set([f.x, f.y, f.rx, f.ry], i * 4); b.set([f.amount, f.speed, f.kind, 0], i * 4) })
    gl.uniform4fv(this.u(p, 'a[0]'), a); gl.uniform4fv(this.u(p, 'b[0]'), b)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  private quadAt(x: number, y: number, w: number, h: number, rot: number, uv?: [number, number, number, number]) {
    const gl = this.gl, c = Math.cos(rot), s = Math.sin(rot), hw = w / 2, hh = h / 2
    const v = new Float32Array(8);[[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].forEach(([a, b], i) => { v[i * 2] = x + a * c - b * s; v[i * 2 + 1] = y + a * s + b * c })
    gl.bindBuffer(gl.ARRAY_BUFFER, this.qpos); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STREAM_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    if (uv) { gl.bindBuffer(gl.ARRAY_BUFFER, this.quv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]]), gl.STREAM_DRAW) } else gl.bindBuffer(gl.ARRAY_BUFFER, this.quv)
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.qidx)
  }
  private sprite(light: [number, number, number], alpha: number, glow: number) {
    const gl = this.gl, p = this.sp; gl.useProgram(p); gl.uniform1i(this.u(p, 't'), 0); gl.uniform4fv(this.u(p, 'cam'), this.cam); gl.uniform4f(this.u(p, 'light'), light[0], light[1], light[2], 1)
    gl.uniform1f(this.u(p, 'alpha'), alpha); gl.uniform1f(this.u(p, 'glow'), glow); gl.uniform1f(this.u(p, 'face'), 0)
  }
  image(t: Tex, x: number, y: number, w: number, h: number, rot = 0, alpha = 1, light: [number, number, number] = [1, 1, 1], glow = 0) {
    this.sprite(light, alpha, glow); this.gl.uniform2f(this.u(this.sp, 'size'), 1, 1); this.bind(t); this.quadAt(x, y, w, h, rot, [0, 0, 1, 1]); this.gl.drawElements(this.gl.TRIANGLES, 6, this.gl.UNSIGNED_SHORT, 0)
  }
  soft(x: number, y: number, rx: number, ry: number, color: [number, number, number, number], add = false, shape: 0 | 1 | 2 = 0, rot = 0) {
    const gl = this.gl, p = this.so; gl.useProgram(p); gl.uniform4fv(this.u(p, 'cam'), this.cam); gl.uniform4fv(this.u(p, 'col'), color); gl.uniform1f(this.u(p, 'shape'), shape)
    if (add) gl.blendFunc(gl.ONE, gl.ONE); this.quadAt(x, y, rx * 2, ry * 2, rot, [-1, -1, 1, 1]); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); if (add) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  private rigMeshes(rig: Rig): LayerMesh[] {
    const hit = this.meshes.get(rig.id); if (hit) return hit
    const gl = this.gl
    const out = rig.layers.map((l): LayerMesh => {
      const [ax, ay, w, h, x0, y0] = rig.rects[l.name], nx = Math.max(1, Math.ceil(w / l.cell)), ny = Math.max(1, Math.ceil(h / l.cell))
      const rest = new Float32Array((nx + 1) * (ny + 1) * 2), uv = new Float32Array(rest.length), idx: number[] = []
      for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k += 2) {
        const px = (i / nx) * w, py = (j / ny) * h; rest[k] = x0 + px; rest[k + 1] = y0 + py; uv[k] = (ax + px) / rig.aw; uv[k + 1] = (ay + py) / rig.ah
        if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1) }
      }
      const ib = gl.createBuffer()!; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
      const m: LayerMesh = { name: l.name, rest, out: new Float32Array(rest.length), uv: this.buffer(uv), pos: gl.createBuffer()!, idx: ib, count: idx.length, bone: l.bone, org: [ax - x0, ay - y0] }
      if (l.skin) {
        const sk = l.skin, n = rest.length / 2; m.bones = sk.map((s) => s.bone); m.weights = new Float32Array(n * sk.length)
        for (let v = 0; v < n; v++) {
          let sum = 0
          sk.forEach((s, i) => {
            const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], len = dx * dx + dy * dy || 1, qx = rest[v * 2] - s.a[0], qy = rest[v * 2 + 1] - s.a[1]
            const t = Math.max(0, Math.min(1, (qx * dx + qy * dy) / len)), d = Math.max(0, Math.hypot(qx - dx * t, qy - dy * t) - s.r), wt = 1 / Math.pow(d + 5, 3.2)
            m.weights![v * sk.length + i] = wt; sum += wt
          })
          sk.forEach((_, i) => { m.weights![v * sk.length + i] /= sum })
        }
      }
      return m
    })
    this.meshes.set(rig.id, out); return out
  }

  puppet(rig: Rig, tex: Tex, pose: PuppetPose, xf: Xform) {
    const gl = this.gl, f = xf.flip ? -1 : 1
    const base: Mat = [xf.scale * f, 0, 0, xf.scale, xf.x - rig.foot[0] * xf.scale * f, xf.y - rig.foot[1] * xf.scale]
    const mats: Record<string, Mat> = {}
    for (const k of rig.boneOrder) {
      const b = rig.bones[k], q = pose.bones[k], parent = b.parent ? mats[b.parent] : base
      if (!q) { mats[k] = parent; continue }
      const c = Math.cos(q.r ?? 0), s = Math.sin(q.r ?? 0), sx = q.sx ?? 1, sy = q.sy ?? 1
      const m: Mat = [c * sx, s * sx, -s * sy, c * sy, 0, 0]; m[4] = b.x + (q.x ?? 0) - (m[0] * b.x + m[2] * b.y); m[5] = b.y + (q.y ?? 0) - (m[1] * b.x + m[3] * b.y)
      mats[k] = mul(parent, m)
    }
    this.sprite(xf.light ?? [1, 1, 1], xf.alpha ?? 1, xf.glow ?? 0); const p = this.sp; gl.uniform2f(this.u(p, 'size'), rig.aw, rig.ah); this.bind(tex)
    for (const m of this.rigMeshes(rig)) {
      const a = pose.alpha?.[m.name] ?? 1; if (a <= 0.01) continue
      gl.uniform1f(this.u(p, 'alpha'), (xf.alpha ?? 1) * a)
      const { rest, out } = m
      if (m.bone) { const q = mats[m.bone]; for (let i = 0; i < rest.length; i += 2) { out[i] = q[0] * rest[i] + q[2] * rest[i + 1] + q[4]; out[i + 1] = q[1] * rest[i] + q[3] * rest[i + 1] + q[5] } }
      else {
        const B = m.bones!.map((k) => mats[k]), n = B.length, W = m.weights!
        for (let i = 0, v = 0; i < rest.length; i += 2, v++) {
          const x = rest[i], y = rest[i + 1]; let X = 0, Y = 0
          for (let k = 0; k < n; k++) { const w = W[v * n + k]; if (w < 0.004) continue; const q = B[k]; X += w * (q[0] * x + q[2] * y + q[4]); Y += w * (q[1] * x + q[3] * y + q[5]) }
          out[i] = X; out[i + 1] = Y
        }
      }
      const face = m.name.startsWith(rig.face.layer); gl.uniform1f(this.u(p, 'face'), face ? 1 : 0)
      if (face) {
        const F = rig.face, e = F.eyes; gl.uniform2f(this.u(p, 'org'), m.org[0], m.org[1]); gl.uniform4fv(this.u(p, 'e1'), e[0] ?? [0, 0, 0, 0]); gl.uniform4fv(this.u(p, 'e2'), e[1] ?? [0, 0, 0, 0])
        gl.uniform4fv(this.u(p, 'mo'), F.mouth); gl.uniform4fv(this.u(p, 'hd'), F.head); gl.uniform3f(this.u(p, 'fv'), pose.blink, pose.mouth, pose.turn)
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, m.pos); gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0)
    }
  }
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
