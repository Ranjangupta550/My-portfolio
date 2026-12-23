/* The avatar's two looks: points of code while it forms, solid once the scan has passed. */
import { PAINT } from './paint.js'

/* The head turns on the neck to look at the cursor; the shoulders stay where they are. */
const LOOK = /* glsl */ `
  uniform vec2 uLook;
  attribute vec3 aPhoto, aFlow; attribute float aKind, aTone;
  mat3 look(){
    float w = abs(aKind - 2.0) < 0.5 ? 0.0 : smoothstep(790.0, 640.0, aPhoto.y);
    float a = uLook.x * w, b = uLook.y * w;
    return mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)) * mat3(1.0, 0.0, 0.0, 0.0, cos(b), sin(b), 0.0, -sin(b), cos(b));
  }
  const vec3 NECK = vec3(0.005, -0.14, -0.04);`
/* How much has crumbled into points: only the far left and right of what you see now,
   so a shoulder turned towards you stays whole. x is measured from the camera's axis. */
const EDGE = 'float crumble(float x){ return smoothstep(385.0, 520.0, abs(x) * 1043.7); }'
const LINE = 'float height(float y){ return 1.0 - y / 1075.0; } float scanLine(float s){ return s * 1.12 - 0.06; }'

export const SOLID = {
  vertexShader: `${LOOK} varying vec3 vQ, vN, vM, vE, vF; varying float vK, vT;
    void main(){
      mat3 turn = look();
      vQ = aPhoto; vN = normal; vM = normalMatrix * (turn * normal); vF = normalMatrix * (turn * aFlow); vK = aKind; vT = aTone;
      vec4 mv = modelViewMatrix * vec4(turn * (position - NECK) + NECK, 1.0);
      vE = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `uniform float uScan; varying vec3 vQ, vN, vM, vE, vF; varying float vK, vT; ${PAINT} ${EDGE} ${LINE}
    void main(){
      float gap = scanLine(uScan) - height(vQ.y);
      if (uScan < 1.0 && gap < 0.0) discard;
      if (grain(floor(vQ.xy * 0.3) + floor(vQ.z * 0.3)) < crumble(vE.x)) discard;
      vec3 e = normalize(vE), m = normalize(vM);
      if (dot(m, e) < 0.0) m = -m;
      vec3 c = paint(vK, vQ, normalize(vN), m, e, vT, vF);
      c += vec3(1.0, 0.1, 0.16) * smoothstep(0.045, 0.0, gap) * step(uScan, 0.999);
      /* clear plastic: you see through its faces, and its edges catch the light */
      float clear = vK > 2.5 ? 0.15 + 0.6 * max(0.85 * smoothstep(0.03, 0.4, 1.0 - abs(normalize(vN).z)), pow(1.0 - abs(dot(m, e)), 1.3)) : 1.0;
      gl_FragColor = vec4(c, clear);
    }`,
}
export const DOTS = {
  vertexShader: `${LOOK} uniform float uForm, uSize, uScan; varying vec3 vC; ${PAINT} ${EDGE} ${LINE}
    void main(){
      float r = grain(aPhoto.xy), r2 = grain(aPhoto.yz + 7.0);
      float t = clamp(uForm * 1.7 - r * 0.35 - height(aPhoto.y) * 0.35, 0.0, 1.0);
      t = 1.0 - pow(1.0 - t, 2.4);
      mat3 turn = look();
      vec3 p = turn * (position - NECK) + NECK;
      p.y += (0.25 + r2 * 0.9) * (1.0 - t);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vec3 e = normalize(-mv.xyz), m = normalize(normalMatrix * (turn * normal));
      vC = mix(vec3(1.0, 0.13, 0.2), paint(aKind, aPhoto, normal, m, e, aTone, normalMatrix * (turn * aFlow)), smoothstep(0.75, 1.0, t));
      /* gone once the solid has replaced it, except along the crumbling shoulders */
      bool replaced = scanLine(uScan) > height(aPhoto.y) || uScan >= 1.0;
      bool shown = t > 0.02 && dot(m, e) > -0.02 && !(replaced && (r > crumble(mv.x) * 0.8 || crumble(mv.x) > 0.6 + r2 * 0.4));
      gl_PointSize = max(1.0, uSize / -mv.z) * mix(0.55, 1.0, t) * (replaced ? 0.75 : 1.0);
      gl_Position = projectionMatrix * mv;
      /* thin out towards the top, so the falling points have no hard edge */
      if (!shown || r2 > smoothstep(1.0, 0.8, gl_Position.y / gl_Position.w)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`,
  fragmentShader: 'varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; if (dot(d, d) > 0.25) discard; gl_FragColor = vec4(vC, 1.0); }',
}
