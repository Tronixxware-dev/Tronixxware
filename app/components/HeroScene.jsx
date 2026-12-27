'use client';

import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, DoubleSide, MathUtils, SRGBColorSpace } from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars, useTexture } from '@react-three/drei';
import { logoTextImage } from '../lib/logoText';

// Product card sizes in world units (before meshScale). Order matches
// HERO_IMAGES: phone, laptop, earbuds, watch, macbook, ps5, vr, speaker1,
// speaker2, speaker3. Bigger/chunkier products get a slightly larger plane so
// everything reads at a similar visual weight on the orbit.
const SIZES = [1.7, 1.9, 1.6, 1.3, 1.55, 1.75, 1.1, 1.8, 1.7, 1.8];

// Watch (3) and the blue speaker (9) are hidden on mobile only so the smaller
// ring doesn't get crowded — desktop shows the full set.
const HIDDEN_ON_MOBILE = [3, 9];

class CardBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.warn('One hero image failed to render — skipping just that card.', error);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

// One product on the 3D carousel. Every frame it is placed on a tilted
// elliptical orbit around the centre core: front cards sit lower, bigger and
// fully opaque, back cards sit higher, smaller (perspective) and fade out,
// and each card yaws slightly toward the centre so the ring feels solid.
// On first load the cards fly out from the core one after another.
function OrbitCard({ url, index, count, size, rig, rx, rz, tilt, dir = 1, speedMul = 1, yOff = 0, zOff = 0, dim = 0 }) {
  const group = useRef(null);
  const mat = useRef(null);
  const born = useRef(null);
  const texture = useTexture(url);

  useFrame((state) => {
    const g = group.current;
    if (!g || !mat.current) return;
    const t = state.clock.elapsedTime;
    if (born.current === null) born.current = t;
    const p = MathUtils.clamp((t - born.current - index * 0.09) / 1.1, 0, 1);
    const e = 1 - Math.pow(1 - p, 3); // ease-out cubic

    const a = dir * rig.current.angle * speedMul + (index / count) * Math.PI * 2 + (1 - e) * 1.6;
    const s = Math.sin(a);
    const c = Math.cos(a);

    g.position.set(c * rx * e, -s * tilt + yOff + Math.sin(t * 1.2 + index * 1.7) * 0.14, s * rz * e + zOff);
    g.rotation.y = -c * 0.38;
    g.rotation.z = Math.sin(t * 0.9 + index) * 0.04;
    g.scale.setScalar(size * (0.25 + 0.75 * e));

    const depth = (s + 1) / 2; // 0 = back of the ring, 1 = front
    mat.current.opacity = e * (0.5 + 0.5 * depth) * (1 - dim);
  });

  return (
    <group ref={group}>
      <mesh>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={mat} map={texture} side={DoubleSide} toneMapped={false} transparent alphaTest={0.05} />
      </mesh>
    </group>
  );
}

// "Car wrap" skin for the crystal: a canvas texture with the black base colour
// and a single gold TronixX logo stretched edge to edge over the whole body. The
// crystal's UVs wrap it all the way round, so the logo turns with the crystal
// instead of floating in front of it.
function SkinMaterial() {
  const logo = useTexture(logoTextImage);
  const map = useMemo(() => {
    const img = logo.image;
    if (!img) return null;
    const cw = 2048;
    const ch = 1024;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, ch);
    // A variety of blacks: jet black at the poles, graphite across the middle.
    grad.addColorStop(0, '#040405');
    grad.addColorStop(0.35, '#121317');
    grad.addColorStop(0.5, '#1c1d22');
    grad.addColorStop(0.65, '#121317');
    grad.addColorStop(1, '#040405');
    g.fillStyle = grad;
    g.fillRect(0, 0, cw, ch);
    // One single logo wrapped over the ENTIRE crystal, edge to edge. First
    // find the tight bounding box of the lettering (ignoring the transparent
    // padding around it), then stretch that box to fill the whole texture, so
    // there is no bare crystal left at the top, bottom or sides. The texture
    // covers 360 x 180 degrees; a small margin keeps the two ends of the logo
    // from touching at the seam.
    const probe = document.createElement('canvas');
    probe.width = img.width;
    probe.height = img.height;
    const pg = probe.getContext('2d');
    pg.drawImage(img, 0, 0);
    const px = pg.getImageData(0, 0, img.width, img.height).data;
    let minX = img.width;
    let minY = img.height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < img.height; y += 1) {
      for (let x = 0; x < img.width; x += 1) {
        if (px[(y * img.width + x) * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const sw = Math.max(1, maxX - minX + 1);
    const sh = Math.max(1, maxY - minY + 1);
    const mx = cw * 0.012;
    const my = ch * 0.02;
    g.drawImage(img, minX, minY, sw, sh, mx, my, cw - mx * 2, ch - my * 2);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, [logo]);

  return (
    <meshStandardMaterial
      map={map}
      emissive="#ffffff"
      emissiveMap={map}
      emissiveIntensity={0.35}
      metalness={0.6}
      roughness={0.22}
      flatShading
    />
  );
}

// Faceted crystal in the middle of the ring, wrapped in the logo skin. It
// turns mostly around its vertical axis (like a globe) so the lettering
// stays readable as it spins.
function Core({ scale = 1 }) {
  const solid = useRef(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (solid.current) {
      solid.current.rotation.y += delta * 0.5;
      solid.current.rotation.x = 0.18 + Math.sin(t * 0.5) * 0.08;
      solid.current.scale.setScalar(1 + Math.sin(t * 1.6) * 0.03);
    }
  });

  return (
    <group position={[0, -0.45, 0]} scale={scale}>
      <mesh ref={solid}>
        <icosahedronGeometry args={[1.05, 4]} />
        <Suspense fallback={<meshStandardMaterial color="#121317" metalness={0.6} roughness={0.22} flatShading />}>
          <SkinMaterial />
        </Suspense>
      </mesh>
    </group>
  );
}

// Orbit track on the floor plus two ripples that keep expanding outward from
// the core, like a radar pulse.
function Floor({ rx, rz }) {
  const r1 = useRef(null);
  const r2 = useRef(null);
  const m1 = useRef(null);
  const m2 = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    [
      [r1, m1, 0],
      [r2, m2, 0.5],
    ].forEach(([r, m, offset]) => {
      if (!r.current || !m.current) return;
      const k = (t * 0.22 + offset) % 1;
      r.current.scale.set(rx * (0.3 + 0.85 * k), rz * (0.3 + 0.85 * k), 1);
      m.current.opacity = 0.35 * (1 - k) * Math.min(1, k * 6);
    });
  });

  return (
    <group position={[0, -1.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh scale={[rx * 1.15, rz * 1.15, 1]}>
        <ringGeometry args={[0.992, 1, 128]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.4} />
      </mesh>
      <mesh ref={r1}>
        <ringGeometry args={[0.985, 1, 128]} />
        <meshBasicMaterial ref={m1} color="#22d3ee" transparent opacity={0} />
      </mesh>
      <mesh ref={r2}>
        <ringGeometry args={[0.985, 1, 128]} />
        <meshBasicMaterial ref={m2} color="#22d3ee" transparent opacity={0} />
      </mesh>
    </group>
  );
}

// Real night-sky starfield: thousands of tiny white points at different
// depths and sizes that twinkle on their own, drifting very slowly so the
// sky never feels frozen.
function StarField({ isSmall }) {
  const ref = useRef(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.012;
    ref.current.rotation.z += delta * 0.004;
  });
  return (
    <group ref={ref}>
      <Stars radius={70} depth={45} count={isSmall ? 1800 : 3500} factor={isSmall ? 4 : 5} saturation={0} fade speed={1.4} />
    </group>
  );
}

// An occasional shooting star streaking across the back of the scene: a
// tapered white streak (fades from a transparent tail to a bright head)
// that appears at a random spot every few seconds.
const frac = (n) => n - Math.floor(n);
function ShootingStar({ rx }) {
  const mesh = useRef(null);
  const mat = useRef(null);
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 8;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.7, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 8);
    return new CanvasTexture(c);
  }, []);

  useFrame((state) => {
    if (!mesh.current || !mat.current) return;
    const PERIOD = 6.5;
    const DUR = 0.9;
    const t = state.clock.elapsedTime + 2.5;
    const cycle = Math.floor(t / PERIOD);
    const k = (t % PERIOD) / DUR;
    if (k > 1) {
      mat.current.opacity = 0;
      return;
    }
    const x0 = (frac(Math.sin(cycle * 12.9898) * 43758.5453) * 1.6 - 0.5) * rx;
    const y0 = 1.8 + frac(Math.sin(cycle * 78.233) * 12345.678) * 1.8;
    const angle = Math.PI + 0.5; // travels left and down
    const dist = 11 * k;
    mesh.current.position.set(x0 + Math.cos(angle) * dist, y0 + Math.sin(angle) * dist, -8);
    mesh.current.rotation.z = angle;
    mat.current.opacity = Math.sin(Math.PI * k);
  });

  return (
    <mesh ref={mesh} position={[0, 0, -8]}>
      <planeGeometry args={[2.4, 0.04]} />
      <meshBasicMaterial ref={mat} map={texture} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Scene({ items, isSmall }) {
  const { viewport } = useThree();
  const rig = useRef({ angle: 0, speed: 0.22 });

  // Ring width follows the canvas width so it fills wide screens without
  // spilling off narrow ones.
  const rx = Math.min(viewport.width * (isSmall ? 0.36 : 0.34), 12);
  const rz = isSmall ? 2.4 : 3.4;
  const tilt = isSmall ? 0.5 : 0.6;
  const meshScale = isSmall ? 1.15 : 1.3;

  useFrame((state, delta) => {
    // Pointer on the right speeds the orbit up, on the left slows/reverses it.
    const target = 0.22 + state.pointer.x * 0.22;
    rig.current.speed += (target - rig.current.speed) * 0.04;
    rig.current.angle += delta * rig.current.speed;

    // Gentle camera parallax following the pointer.
    state.camera.position.x += (state.pointer.x * 1.1 - state.camera.position.x) * 0.04;
    state.camera.position.y += (0.9 + state.pointer.y * 0.5 - state.camera.position.y) * 0.04;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} />
      <directionalLight position={[-5, -2, 3]} intensity={0.6} color="#67e8f9" />

      <StarField isSmall={isSmall} />
      <ShootingStar rx={rx} />
      <Floor rx={rx} rz={rz} />
      <Core scale={isSmall ? 1.55 : 1.45} />

      <Suspense fallback={null}>
        {items.map(({ url, i }, n) => (
          <CardBoundary key={`hero-card-${i}`}>
            <OrbitCard
              url={url}
              index={n}
              count={items.length}
              size={SIZES[i] * meshScale}
              rig={rig}
              rx={rx}
              rz={rz}
              tilt={tilt}
            />
          </CardBoundary>
        ))}
      </Suspense>
    </>
  );
}

export default function HeroScene({ images }) {
  const [isSmall, setIsSmall] = useState(false);

  useEffect(() => {
    const check = () => setIsSmall(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const items = (images || [])
    .filter(Boolean)
    .slice(0, SIZES.length)
    .map((url, i) => ({ url, i }))
    .filter(({ i }) => !(isSmall && HIDDEN_ON_MOBILE.includes(i)));

  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={isSmall ? [1, 1.2] : [1, 1.6]}
        camera={{ position: [0, 0.9, isSmall ? 9 : 10], fov: isSmall ? 52 : 45 }}
        gl={{ alpha: true, antialias: true }}
      >
        <Scene items={items} isSmall={isSmall} />
      </Canvas>
    </div>
  );
}
