'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clamp, lerp } from '@/lib/utils';
import {
  LENS_FRAGMENT_SHADER,
  LENS_VERTEX_SHADER,
  RIBBON_FRAGMENT_SHADER,
  RIBBON_VERTEX_SHADER,
} from './ribbonShaders';

export interface HeroSceneState {
  pointerX: number;
  pointerY: number;
  scroll: number;
  impulseTime: number;
}

interface LiquidRibbonSceneProps {
  sceneState: React.MutableRefObject<HeroSceneState>;
  isMobile: boolean;
  isLowPower: boolean;
  reducedMotion: boolean;
}

const COLOR_COBALT = new THREE.Color('#2455F4');
const COLOR_CYAN = new THREE.Color('#18B6E8');
const COLOR_VIOLET = new THREE.Color('#6D5EF9');
const COLOR_NAVY = new THREE.Color('#10182B');
const COLOR_OFFWHITE = new THREE.Color('#F5F6FA');

/**
 * Deterministic PRNG so atmospheric particle coordinates stay pure and stable.
 */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function LiquidRibbonScene({
  sceneState,
  isMobile,
  isLowPower,
  reducedMotion,
}: LiquidRibbonSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const lensRef = useRef<THREE.Mesh>(null);
  const filamentRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const ribbonMatRef = useRef<THREE.ShaderMaterial>(null);
  const filamentMatRef = useRef<THREE.ShaderMaterial>(null);
  const lensMatRef = useRef<THREE.ShaderMaterial>(null);

  const tubularSegs = isLowPower ? 96 : isMobile ? 120 : 180;
  const radialSegs = isLowPower ? 14 : isMobile ? 18 : 26;
  const lensSegs = isLowPower ? 36 : isMobile ? 48 : 72;

  // Sweeping dimensional spline that frames the headline and exits downward
  const { mainRibbonGeo, filamentGeo } = useMemo(() => {
    const mainCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-5.8, 1.9, -2.6),
        new THREE.Vector3(-2.6, 0.7, -1.2),
        new THREE.Vector3(0.15, 0.35, -0.4),
        new THREE.Vector3(2.35, 1.35, 0.85),
        new THREE.Vector3(3.95, 0.15, -0.3),
        new THREE.Vector3(2.0, -1.35, 0.45),
        new THREE.Vector3(0.35, -2.35, -0.55),
        new THREE.Vector3(0.15, -4.4, -1.4),
      ],
      false,
      'catmullrom',
      0.55
    );

    const filCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-5.4, 1.45, -2.1),
        new THREE.Vector3(-2.2, 1.25, -0.6),
        new THREE.Vector3(0.55, 0.05, 0.25),
        new THREE.Vector3(2.85, 0.95, 1.15),
        new THREE.Vector3(3.55, -0.55, 0.15),
        new THREE.Vector3(1.55, -1.75, 0.65),
        new THREE.Vector3(0.1, -2.85, -0.3),
        new THREE.Vector3(0.12, -4.6, -1.1),
      ],
      false,
      'catmullrom',
      0.55
    );

    return {
      mainRibbonGeo: new THREE.TubeGeometry(mainCurve, tubularSegs, 0.24, radialSegs, false),
      filamentGeo: new THREE.TubeGeometry(filCurve, tubularSegs, 0.055, Math.max(10, radialSegs - 8), false),
    };
  }, [tubularSegs, radialSegs]);

  const lensGeo = useMemo(
    () => new THREE.SphereGeometry(isMobile ? 0.62 : 0.78, lensSegs, lensSegs),
    [isMobile, lensSegs]
  );

  // Subtle restrained atmospheric motes for deep parallax
  const particlesGeo = useMemo(() => {
    const count = isLowPower ? 55 : isMobile ? 75 : 130;
    const rng = seededRandom(4219);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 14;
      positions[i * 3 + 1] = (rng() - 0.5) * 8.5;
      positions[i * 3 + 2] = (rng() - 0.5) * 7 - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isLowPower, isMobile]);

  useEffect(() => {
    return () => {
      mainRibbonGeo.dispose();
      filamentGeo.dispose();
      lensGeo.dispose();
      particlesGeo.dispose();
    };
  }, [mainRibbonGeo, filamentGeo, lensGeo, particlesGeo]);

  const ribbonUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uImpulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorCobalt: { value: COLOR_COBALT },
      uColorCyan: { value: COLOR_CYAN },
      uColorViolet: { value: COLOR_VIOLET },
      uColorNavy: { value: COLOR_NAVY },
      uOpacity: { value: 0.94 },
    }),
    []
  );

  const filamentUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uImpulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorCobalt: { value: COLOR_CYAN },
      uColorCyan: { value: COLOR_OFFWHITE },
      uColorViolet: { value: COLOR_COBALT },
      uColorNavy: { value: COLOR_VIOLET },
      uOpacity: { value: 0.82 },
    }),
    []
  );

  const lensUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uImpulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorCobalt: { value: COLOR_COBALT },
      uColorCyan: { value: COLOR_CYAN },
      uColorViolet: { value: COLOR_VIOLET },
      uColorOffWhite: { value: COLOR_OFFWHITE },
    }),
    []
  );

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const now = performance.now() / 1000;
    const s = sceneState.current;
    const p = clamp(s.scroll, 0, 1);
    const px = reducedMotion ? 0 : s.pointerX;
    const py = reducedMotion ? 0 : s.pointerY;

    const sinceImpulse = now - s.impulseTime;
    const impulse =
      sinceImpulse >= 0 && sinceImpulse < 1.5 && !reducedMotion
        ? Math.exp(-sinceImpulse * 2.8)
        : 0;

    // Update custom GLSL uniforms smoothly
    if (ribbonMatRef.current) {
      ribbonMatRef.current.uniforms.uTime.value = t;
      ribbonMatRef.current.uniforms.uScroll.value = p;
      ribbonMatRef.current.uniforms.uImpulse.value = impulse;
      ribbonMatRef.current.uniforms.uPointer.value.set(px, py);
    }

    if (filamentMatRef.current) {
      filamentMatRef.current.uniforms.uTime.value = t * 1.18 + 1.4;
      filamentMatRef.current.uniforms.uScroll.value = p;
      filamentMatRef.current.uniforms.uImpulse.value = impulse;
      filamentMatRef.current.uniforms.uPointer.value.set(px, py);
    }

    if (lensMatRef.current) {
      lensMatRef.current.uniforms.uTime.value = t;
      lensMatRef.current.uniforms.uImpulse.value = impulse;
      lensMatRef.current.uniforms.uPointer.value.set(px, py);
    }

    // Subtle pointer-responsive spatial tilt on the entire ribbon assembly
    if (rootRef.current) {
      const baseX = isMobile ? -0.35 : 0.1;
      const baseY = isMobile ? 0.55 : 0.15;
      rootRef.current.position.x = lerp(rootRef.current.position.x, baseX + px * 0.28, 0.055);
      rootRef.current.position.y = lerp(
        rootRef.current.position.y,
        baseY + py * 0.18 + p * 0.9,
        0.055
      );
      rootRef.current.rotation.y = lerp(rootRef.current.rotation.y, px * 0.14 - p * 0.28, 0.05);
      rootRef.current.rotation.x = lerp(rootRef.current.rotation.x, -py * 0.09 + p * 0.12, 0.05);
    }

    // Companion liquid-chrome lens nested gracefully inside the upper-right bend
    if (lensRef.current) {
      const lx = isMobile ? 1.15 : 2.55;
      const ly = isMobile ? 1.25 : 0.42;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.12;
      lensRef.current.position.x = lerp(lensRef.current.position.x, lx + px * 0.42, 0.06);
      lensRef.current.position.y = lerp(
        lensRef.current.position.y,
        ly + floatY + py * 0.28 - p * 0.65,
        0.06
      );
      lensRef.current.rotation.y = t * 0.16;
      lensRef.current.rotation.x = t * 0.09;
      lensRef.current.scale.setScalar(1 + impulse * 0.12);
    }

    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.y = t * 0.02 + px * 0.04;
      particlesRef.current.rotation.x = py * 0.025;
    }

    // Camera pulls subtly forward into the ribbon curve as user scrolls down
    const cam = state.camera;
    cam.position.x = lerp(cam.position.x, px * 0.32, 0.05);
    cam.position.y = lerp(cam.position.y, py * 0.22 - p * 0.35, 0.05);
    cam.position.z = lerp(cam.position.z, (isMobile ? 7.6 : 6.4) - p * 1.45, 0.05);
    cam.lookAt(px * 0.1, py * 0.05 - p * 0.2, 0);
  });

  return (
    <>
      <group ref={rootRef} scale={isMobile ? 0.72 : 1.0}>
        {/* Primary dimensional electric-cobalt liquid-glass ribbon */}
        <mesh geometry={mainRibbonGeo}>
          <shaderMaterial
            ref={ribbonMatRef}
            vertexShader={RIBBON_VERTEX_SHADER}
            fragmentShader={RIBBON_FRAGMENT_SHADER}
            uniforms={ribbonUniforms}
            transparent
            depthWrite
          />
        </mesh>

        {/* Secondary intertwined cyan/violet highlight filament */}
        <mesh ref={filamentRef} geometry={filamentGeo}>
          <shaderMaterial
            ref={filamentMatRef}
            vertexShader={RIBBON_VERTEX_SHADER}
            fragmentShader={RIBBON_FRAGMENT_SHADER}
            uniforms={filamentUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Liquid-chrome companion sculptural lens nested inside the right curve */}
        <mesh ref={lensRef} geometry={lensGeo} position={[isMobile ? 1.15 : 2.55, 0.42, -0.15]}>
          <shaderMaterial
            ref={lensMatRef}
            vertexShader={LENS_VERTEX_SHADER}
            fragmentShader={LENS_FRAGMENT_SHADER}
            uniforms={lensUniforms}
            transparent
          />
        </mesh>
      </group>

      {/* Restrained atmospheric cobalt/cyan depth motes */}
      <points ref={particlesRef} geometry={particlesGeo}>
        <pointsMaterial
          color="#2455F4"
          size={isMobile ? 0.04 : 0.036}
          transparent
          opacity={0.32}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
