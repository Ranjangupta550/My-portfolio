/* How the avatar is coloured, shared by its solid form and its points. Surfaces that face
   forward take their colour from the photo. A photo has no sides, so there each material
   is painted: skin with a beard, dark glossy hair, black cloth, clear plastic. */
export const PAINT = /* glsl */ `
  uniform sampler2D uMap;
  float grain(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float cloud(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(grain(i), grain(i + vec2(1, 0)), f.x), mix(grain(i + vec2(0, 1)), grain(i + 1.0), f.x), f.y);
  }
  /* The beard on the cheek and jaw, as seen in the side view: it stops short of the ear. */
  float beard(vec3 q){
    float rough = (cloud(q.yz * 0.09) - 0.5) * 26.0 + (cloud(q.yz * vec2(0.3, 0.8)) - 0.5) * 22.0;
    float cheek = 436.0 + max(0.0, q.z - 112.0) * 0.98;
    float jaw = 628.0 + max(0.0, q.z - 60.0) * 0.72;
    float b = smoothstep(cheek - 30.0, cheek + 60.0, q.y + rough) * smoothstep(jaw + 32.0, jaw - 26.0, q.y + rough);
    b *= smoothstep(48.0, 84.0, q.z + rough * 0.6);
    /* short hairs lying down and back */
    float hairs = cloud(vec2(q.y * 0.16 + q.z * 0.12, (q.z - q.y * 0.55) * 0.62));
    b *= (0.42 + 0.62 * hairs) * mix(0.62, 1.0, smoothstep(470.0, 640.0, q.y));
    /* the sideburn, joining it to the hair */
    float burn = smoothstep(52.0, 78.0, q.z + rough * 0.7) * smoothstep(128.0, 96.0, q.z + (q.y - 385.0) * 0.12 + rough * 0.7) * smoothstep(368.0, 384.0, q.y) * smoothstep(505.0, 392.0, q.y + rough);
    return max(b, burn * (0.62 + 0.45 * hairs));
  }
  /* q: place in photo pixels, n: normal when facing forward, m: normal as seen now,
     along: which way a strand runs, as seen now */
  vec3 paint(float kind, vec3 q, vec3 n, vec3 m, vec3 toEye, float tone, vec3 along){
    vec4 ph = texture2D(uMap, vec2(q.x / 1086.0, 1.0 - q.y / 1075.0));
    vec3 sun = normalize(vec3(-0.45, 0.45, 0.78));
    float light = max(0.0, dot(m, sun));
    float key = 0.36 + 0.78 * light;
    float facing = clamp(dot(m, toEye), 0.0, 1.0);
    float edge = pow(1.0 - facing, 3.0);
    vec3 rim = edge * mix(vec3(0.30, 0.25, 0.22), vec3(0.85, 0.06, 0.12), smoothstep(-0.2, 0.3, m.x));
    if (kind < 0.5) {
      float blotch = cloud(q.yz * 0.035) * 0.6 + cloud(q.yz * 0.14) * 0.4;
      vec3 skin = mix(vec3(0.66, 0.425, 0.30), vec3(0.77, 0.52, 0.375), blotch) * (0.965 + 0.07 * grain(floor(q.yz * 1.3)));
      /* it is darker in the folds of the ear and behind it */
      float ear = smoothstep(196.0, 206.0, abs(q.x - 548.0)) * smoothstep(380.0, 395.0, q.y);
      skin *= mix(1.0, 0.62 + 0.5 * smoothstep(-0.35, 0.55, n.z), ear);
      skin = mix(skin, vec3(0.105, 0.075, 0.064), min(0.9, beard(q)));
      /* nose and lips always come from the photo, or their small folds show as lines */
      float middle = smoothstep(96.0, 74.0, abs(q.x - 541.0)) * smoothstep(385.0, 425.0, q.y) * smoothstep(628.0, 612.0, q.y) * smoothstep(185.0, 215.0, q.z);
      float w = smoothstep(0.22, 0.62, n.z);
      w = max(mix(w, smoothstep(0.5, 0.8, n.z), ear), middle) * step(0.95, ph.a) * smoothstep(188.0, 206.0, q.y);
      float glow = mix(0.8 + 0.28 * light, 1.0, middle * 0.75);
      vec3 c = mix(skin * key, ph.rgb * glow, w);
      /* under the hair the scalp is dark */
      return mix(c, vec3(0.03, 0.025, 0.025), tone) + rim * 0.1;
    }
    if (kind < 1.5) {
      vec3 hair = mix(vec3(0.012, 0.011, 0.012), vec3(0.062, 0.054, 0.055), tone);
      /* hair shines in a band across the strands, not in a spot */
      vec3 T = normalize(along + m * (tone - 0.5) * 0.22);
      float a = dot(T, normalize(sun + toEye));
      float b = dot(T, normalize(vec3(0.7, 0.75, -0.1) + toEye));
      float shine = pow(max(0.0, 1.0 - a * a), 34.0) * smoothstep(-0.1, 0.7, dot(m, sun)) + 0.4 * pow(max(0.0, 1.0 - b * b), 60.0);
      hair = hair * (0.6 + 0.8 * light) + shine * tone * tone * vec3(0.34, 0.31, 0.32);
      float dark = dot(ph.rgb, vec3(0.3, 0.6, 0.1));
      float w = smoothstep(0.3, 0.68, n.z) * step(0.97, ph.a) * smoothstep(0.4, 0.27, dark) * smoothstep(0.11, 0.05, ph.r - ph.b) * smoothstep(60.0, 150.0, q.z);
      return mix(hair, ph.rgb * (0.72 + 0.62 * tone), w * 0.86) + rim * 0.16 * (0.3 + tone);
    }
    if (kind < 2.5) {
      vec3 cloth = vec3(0.082, 0.077, 0.077) * (0.9 + 0.2 * cloud(q.xy * 0.6 + q.z * 0.6));
      float w = smoothstep(0.42, 0.8, n.z) * step(0.9, ph.a);
      return mix(cloth * (0.45 + light), ph.rgb * (0.8 + 0.28 * light), w) + rim * 0.17;
    }
    float glint = pow(max(0.0, dot(reflect(-sun, m), toEye)), 18.0);
    return vec3(0.86, 0.79, 0.73) * (0.62 + 0.42 * light) + glint * 0.8 + edge * 0.3;
  }`
