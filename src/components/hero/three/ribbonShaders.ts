/**
 * Custom GLSL shaders for the signature electric-cobalt liquid-glass ribbon.
 * Designed for crisp editorial light-mode canvas (#F5F6FA) with deep navy,
 * electric cobalt (#2455F4), cyan (#18B6E8), and controlled violet (#6D5EF9).
 */

export const RIBBON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uImpulse;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle traveling liquid undulation along the tube length
    float waveA = sin(uv.x * 10.0 - uTime * 1.35 + uScroll * 4.2) * 0.085;
    float waveB = cos(uv.x * 18.0 + uTime * 0.9 - uPointer.x * 2.5) * 0.04;
    float pulse = sin(uv.x * 14.0 - uTime * 6.0) * uImpulse * 0.14;
    float totalWave = waveA + waveB + pulse;

    pos += normal * totalWave;
    vWave = totalWave;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uImpulse;
  uniform vec3 uColorCobalt;
  uniform vec3 uColorCyan;
  uniform vec3 uColorViolet;
  uniform vec3 uColorNavy;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vWave;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    vec3 normal = normalize(vNormal);

    // Physical Fresnel rim for sleek translucent glass-chrome silhouette
    float ndv = abs(dot(normal, viewDir));
    float fresnel = pow(1.0 - clamp(ndv, 0.0, 1.0), 2.35);

    // Animated color flow along the ribbon length
    float flow = sin(vUv.x * 6.28318 * 1.2 - uTime * 0.55 + uScroll * 3.0) * 0.5 + 0.5;
    vec3 baseColor = mix(uColorCobalt, uColorViolet, smoothstep(0.15, 0.85, vUv.x));
    baseColor = mix(baseColor, uColorCyan, flow * 0.55 + fresnel * 0.35);

    // Crisp studio top-left key specular highlight
    vec3 lightDir = normalize(vec3(-0.55, 0.78, 0.65));
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 42.0);

    // Secondary cool rim highlight
    vec3 rimDir = normalize(vec3(0.7, -0.4, 0.5));
    float rimSpec = pow(max(dot(normal, rimDir), 0.0), 16.0) * 0.45;

    // Subtle deep-navy core shading so the ribbon has rich volumetric weight on light canvas
    float shade = 0.52 + 0.48 * max(dot(normal, lightDir), 0.0);
    vec3 color = mix(uColorNavy, baseColor, 0.78) * shade;

    // Traveling luminous energy band
    float energy = smoothstep(0.92, 1.0, sin(vUv.x * 16.0 - uTime * 2.1 + uImpulse * 4.0) * 0.5 + 0.5);
    color += uColorCyan * (energy * 0.35 + fresnel * 0.42 + uImpulse * 0.25);
    color += vec3(0.96, 0.98, 1.0) * (spec * 0.95 + rimSpec * 0.3);

    float alpha = clamp(uOpacity * (0.78 + fresnel * 0.22 + spec * 0.15), 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Subtle vertex-displaced liquid-chrome companion shader for the floating
 * sculptural lens nested inside the hero ribbon's curve.
 */
export const LENS_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uImpulse;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisp;

  void main() {
    vec3 p = position;
    float d = sin(p.x * 3.1 + uTime * 1.1) * cos(p.y * 2.7 - uTime * 0.85) * 0.095;
    d += sin(p.z * 4.2 + uTime * 1.4 + uPointer.x * 1.5) * 0.045;
    d += sin(length(p.xy) * 6.0 - uTime * 5.0) * uImpulse * 0.08;

    p += normal * d;
    vDisp = d;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const LENS_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorCobalt;
  uniform vec3 uColorCyan;
  uniform vec3 uColorViolet;
  uniform vec3 uColorOffWhite;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vDisp;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);
    float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.6);

    vec3 L1 = normalize(vec3(-0.6, 0.8, 0.7));
    vec3 H1 = normalize(L1 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 56.0);

    vec3 L2 = normalize(vec3(0.75, -0.35, 0.5));
    vec3 H2 = normalize(L2 + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 22.0);

    // Chrome-pearl base reflecting cobalt, cyan, and soft off-white canvas
    float tint = smoothstep(-0.08, 0.1, vDisp);
    vec3 body = mix(uColorOffWhite * 0.92, mix(uColorCobalt, uColorCyan, tint), 0.34 + fresnel * 0.52);
    body = mix(body, uColorViolet, fresnel * 0.38);

    vec3 color = body * (0.72 + 0.28 * max(dot(N, L1), 0.0));
    color += vec3(1.0) * spec1 * 1.1;
    color += uColorCyan * spec2 * 0.45;
    color += uColorCobalt * fresnel * 0.35;

    gl_FragColor = vec4(color, 0.94);
  }
`;
