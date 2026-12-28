'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useState } from 'react';

// Orbit rings + glowing core. Shared by the loading state and the static
// fallback so the hero looks the same while the 3D scene is on its way.
function Orbit({ children }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* soft glow on the "floor" */}
      <div className="absolute left-1/2 top-[60%] h-[34%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-cyan-400/10 blur-2xl" />
      {/* outer + inner ring */}
      <div className="absolute left-1/2 top-[60%] h-[40%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-slate-200/50" />
      <div className="absolute left-1/2 top-[60%] h-[24%] w-[56%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-slate-200/25" />
      {/* pulsing core */}
      <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2">
        <div className="hero-core-pulse h-20 w-20 rounded-full border border-amber-300/60 sm:h-24 sm:w-24" style={{ background: 'radial-gradient(circle at 35% 30%, #3a3320 0%, #0a0a0a 60%)' }} />
      </div>
      {children}
    </div>
  );
}

// Shown while the 3D scene downloads: rings + a breathing core + three dots.
function SceneLoader() {
  return (
    <Orbit>
      <div className="absolute left-1/2 top-[88%] flex -translate-x-1/2 items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="hero-dot h-1.5 w-1.5 rounded-full bg-white/70" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
    </Orbit>
  );
}

// Used when the 3D scene can't run (reduced motion, old phone, error): the
// real product pictures laid out around the same rings, gently floating.
function StaticShowcase({ images = [] }) {
  const items = images.slice(0, 6);
  return (
    <Orbit>
      {items.map((src, i) => {
        const angle = (i / items.length) * Math.PI * 2 - Math.PI / 2;
        const x = 50 + 40 * Math.cos(angle);
        const y = 60 + 15 * Math.sin(angle);
        const front = Math.sin(angle) > 0.2;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={src}
            alt=""
            className="absolute h-auto -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)] animate-[float-slow_6s_ease-in-out_infinite]"
            style={{
              left: `${x}%`,
              top: `${y - (front ? 6 : 12)}%`,
              width: front ? '24%' : '17%',
              maxWidth: front ? 130 : 96,
              animationDelay: `${i * 0.5}s`,
              zIndex: front ? 2 : 1,
            }}
          />
        );
      })}
    </Orbit>
  );
}

const HeroScene = dynamic(() => import('./HeroScene'), {
  ssr: false,
  loading: () => <SceneLoader />,
});

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.warn('Hero 3D scene failed, showing static fallback instead.', error);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function HeroVisual({ images }) {
  const [ready, setReady] = useState(false);
  const [use3D, setUse3D] = useState(true);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setUse3D(!reduceMotion);
    setReady(true);
  }, []);

  if (!ready || !images || images.length === 0) return <SceneLoader />;
  if (!use3D) return <StaticShowcase images={images} />;

  return (
    <SceneErrorBoundary fallback={<StaticShowcase images={images} />}>
      <HeroScene images={images} />
    </SceneErrorBoundary>
  );
}
