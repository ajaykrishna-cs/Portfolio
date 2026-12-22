'use client';

import React, { Component, useEffect, useState, useSyncExternalStore } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { detectWebGLSupport } from '@/lib/webgl';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { LiquidRibbonScene, type HeroSceneState } from './LiquidRibbonScene';

interface ErrorBoundaryState {
  hasError: boolean;
}

class HeroSceneBoundary extends Component<
  { children: React.ReactNode; onError?: () => void },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; onError?: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const noop = () => () => {};
let cachedSupport: boolean | null = null;

function getWebGLSnapshot(): boolean {
  if (cachedSupport === null) cachedSupport = detectWebGLSupport();
  return cachedSupport;
}

interface HeroRibbonCanvasProps {
  sceneState: React.MutableRefObject<HeroSceneState>;
  inView: boolean;
  onFallback?: () => void;
}

export function HeroRibbonCanvas({ sceneState, inView, onFallback }: HeroRibbonCanvasProps) {
  const webglReady = useSyncExternalStore(noop, getWebGLSnapshot, () => null);
  const { reducedMotion, isLowPower } = usePerformanceTier();
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setDpr(isLowPower ? 1 : mobile ? 1.25 : 1.75);
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, [isLowPower]);

  useEffect(() => {
    if (webglReady === false || contextLost) {
      onFallback?.();
    }
  }, [webglReady, contextLost, onFallback]);

  if (!webglReady || contextLost) {
    return null;
  }

  return (
    <HeroSceneBoundary onError={onFallback}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <Canvas
          dpr={dpr}
          frameloop={inView ? 'always' : 'never'}
          camera={{ position: [0, 0, isMobile ? 7.6 : 6.4], fov: isMobile ? 48 : 42, near: 0.1, far: 40 }}
          gl={{
            antialias: !isLowPower,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => setContextLost(false);
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDpr((prev) => Math.max(1, prev - 0.25))}
            onIncline={() => setDpr((prev) => Math.min(isLowPower ? 1.25 : 1.75, prev + 0.25))}
          />
          <LiquidRibbonScene
            sceneState={sceneState}
            isMobile={isMobile}
            isLowPower={isLowPower}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </HeroSceneBoundary>
  );
}
