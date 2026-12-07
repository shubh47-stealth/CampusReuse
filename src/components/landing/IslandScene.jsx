// The landing hero's 3D scene: a compact isometric block of campus with the things
// students trade or lose floating around it. Orthographic camera, no shadow maps
// (each item gets a soft painted shadow), so it stays light on laptops and phones.
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import ItemModel from "./ItemModels";
import { ISLAND_ITEMS } from "./islandItems";

const GRID = 7; // blocks per side
const HALF = (GRID - 1) / 2;
const ITEM_SCALE = 1.4;

// First-visit intro: blocks rise in a wave from the front corner to the back, then the
// items pop in one by one. About a second in all; once per browser session.
const BLOCK_RISE = 0.5; // seconds each block takes
const WAVE_STEP = 0.035; // delay between diagonals of the wave
const ITEMS_START = 0.55; // when the first item appears
const ITEM_STEP = 0.07;
const ITEM_POP = 0.45;
const INTRO_KEY = "cr-hero-intro";
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

// Deterministic random so the island looks the same on every visit
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Faint diagonal hatching on the block sides, like a printed illustration
function hatchTexture(base, line) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = line;
  g.lineWidth = 2;
  for (let k = -64; k < 64; k += 16) {
    g.beginPath();
    g.moveTo(k, 64);
    g.lineTo(k + 64, 0);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

function useIsland() {
  return useMemo(() => {
    const rand = mulberry32(47);
    const blocks = [];
    const heights = new Map();
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const edge = Math.max(Math.abs(i - HALF), Math.abs(j - HALF)) / HALF; // 0 centre .. 1 rim
        let h = 0.5 + Math.pow(rand(), 1.4) * 2.8 * (1.15 - edge * 0.5);
        if (rand() > 0.88) h += 1.5; // a few towers
        h = Math.round(h / 0.3) * 0.3;
        const x = i - HALF;
        const z = j - HALF;
        // a low plaza under each item, and short blocks just in front of it (toward the camera)
        if (ISLAND_ITEMS.some(({ at: [ax, az] }) => ax === x && az === z)) h = 0.6;
        else if (
          ISLAND_ITEMS.some(({ at: [ax, az] }) => {
            const dx = x - ax;
            const dz = z - az;
            return dx >= -1 && dz >= -1 && dx <= 2 && dz <= 2 && dx + dz >= 0;
          })
        )
          h = Math.min(h, 1.5);
        heights.set(`${i},${j}`, h);
        blocks.push({ x, z, h });
      }
    }
    const top = new THREE.MeshLambertMaterial({ color: "#efe5cf" });
    const sideA = new THREE.MeshLambertMaterial({ map: hatchTexture("#ddcda9", "#d2c19b") });
    const sideB = new THREE.MeshLambertMaterial({ map: hatchTexture("#c9b78f", "#bead84") });
    const base = new THREE.MeshLambertMaterial({ color: "#cdbb93" });
    // BoxGeometry face order: +x, -x, +y, -y, +z, -z
    const mats = [sideA, sideA, top, top, sideB, sideB];
    // height of the island surface under a world point, 0 off the island
    const surfaceAt = (x, z) => {
      const i = Math.round(x + HALF);
      const j = Math.round(z + HALF);
      return heights.get(`${i},${j}`) ?? 0;
    };
    return { blocks, mats, base, surfaceAt };
  }, []);
}

// The intro's own clock: it only advances on frames that are actually drawn, with each step
// capped, so a slow first frame (shaders compiling) can't skip the animation
function IntroClock({ clockRef }) {
  useFrame((_, rawDt) => {
    clockRef.current += Math.min(rawDt, 1 / 30);
  });
  return null;
}

function Island({ data, intro, clockRef }) {
  const meshes = useRef([]);
  const done = useRef(!intro);
  useFrame(() => {
    if (done.current) return;
    const t = clockRef.current;
    data.blocks.forEach((b, k) => {
      const m = meshes.current[k];
      if (!m) return;
      // front corner (largest x + z, nearest the camera) rises first
      const diagonal = 2 * HALF - (b.x + b.z); // 0 at the front corner, 12 at the back
      const e = Math.max(0.001, easeOutCubic(clamp01((t - diagonal * WAVE_STEP) / BLOCK_RISE)));
      m.scale.y = e;
      m.position.y = 0.24 + (b.h * e) / 2;
    });
    if (t > 4 * HALF * WAVE_STEP + BLOCK_RISE + 0.1) done.current = true;
  });
  return (
    <group>
      {/* a low plinth ties the blocks into one island */}
      <mesh position={[0, 0.12, 0]} material={data.base}>
        <boxGeometry args={[GRID + 0.1, 0.24, GRID + 0.1]} />
      </mesh>
      {data.blocks.map((b, k) => (
        <mesh
          key={k}
          ref={(el) => (meshes.current[k] = el)}
          position={[b.x, intro ? 0.24 : b.h / 2 + 0.24, b.z]}
          scale={intro ? [1, 0.001, 1] : 1}
          material={data.mats}
        >
          <boxGeometry args={[0.96, b.h, 0.96]} />
        </mesh>
      ))}
    </group>
  );
}

// A sticky note with written lines (the island's "notes" for the Textbooks & notes spot)
const noteMats = {
  paper: new THREE.MeshLambertMaterial({ color: "#ebb431" }),
  ink: new THREE.MeshBasicMaterial({ color: "#6b4a10" }),
};
function Notes() {
  return (
    <group rotation={[-0.35, 0.78, 0.1]}>
      <RoundedBox args={[1.1, 1.0, 0.06]} radius={0.04} smoothness={2} material={noteMats.paper} />
      {[0.26, 0.09, -0.08, -0.25].map((y, i) => (
        <mesh key={y} material={noteMats.ink} position={[i === 3 ? -0.12 : 0, y, 0.035]}>
          <planeGeometry args={[i === 3 ? 0.56 : 0.8, 0.055]} />
        </mesh>
      ))}
    </group>
  );
}

const shadowMat = new THREE.MeshBasicMaterial({ color: "#3a3326", transparent: true, opacity: 0.13, depthWrite: false });

function FloatingItem({ item, data, active, dimmed, reduced, onSelect, hovered, setHovered, introAt, clockRef }) {
  const ref = useRef();
  const shadowRef = useRef();
  const isHover = hovered === item.id || hovered === `spot:${item.spot}`;
  const [x, z] = item.at;
  const y = data.surfaceAt(x, z) + 0.24 + item.lift;
  const ground = data.surfaceAt(x, z) + 0.25;

  useFrame((_, rawDt) => {
    if (!ref.current) return;
    const dt = Math.min(rawDt, 0.05);
    const target = ITEM_SCALE * item.scale * (active ? 1.18 : isHover ? 1.1 : dimmed ? 0.86 : 1);
    // intro: pop in with a small overshoot, then hand over to the hover/focus easing below
    if (introAt != null) {
      const t = (clockRef.current - introAt) / ITEM_POP;
      if (t < 1) {
        const a = t <= 0 ? 0.0001 : Math.max(0.0001, easeOutBack(t));
        ref.current.scale.setScalar(target * a);
        if (shadowRef.current) {
          const ss = (target / ITEM_SCALE) * 1.15 * Math.min(1, a);
          shadowRef.current.scale.set(ss, ss * 0.62, 1);
        }
        return;
      }
    }
    const k = reduced ? 1 : 1 - Math.exp(-10 * dt);
    const s = THREE.MathUtils.lerp(ref.current.scale.x, target, k);
    ref.current.scale.setScalar(s);
    if (shadowRef.current) {
      const ss = THREE.MathUtils.lerp(shadowRef.current.scale.x, (target / ITEM_SCALE) * 1.15, k);
      shadowRef.current.scale.set(ss, ss * 0.62, 1);
    }
  });

  return (
    <>
      <mesh
        ref={shadowRef}
        material={shadowMat}
        position={[x, ground, z]}
        rotation={[-Math.PI / 2, 0, Math.PI / 4]}
        scale={introAt != null ? 0.0001 : 1}
      >
        <circleGeometry args={[0.75, 40]} />
      </mesh>
      <group position={[x, y, z]}>
        <Float
          speed={reduced ? 0 : 1.3}
          rotationIntensity={reduced ? 0 : 0.25}
          floatIntensity={reduced ? 0 : 0.5}
          floatingRange={[-0.08, 0.12]}
        >
          <group
            ref={ref}
            scale={introAt != null ? 0.0001 : ITEM_SCALE * item.scale}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(item.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHovered((h) => (h === item.id ? null : h));
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item.spot);
            }}
          >
            {item.id === "notes" ? <Notes /> : <ItemModel id={item.id} />}
          </group>
        </Float>
      </group>
    </>
  );
}

// Fits the island and its items to the canvas, and adds a slight pointer parallax
function Rig({ reduced, compact }) {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const parallax = useRef(new THREE.Vector2());
  useEffect(() => {
    // world width the view must show: island plus the items around it
    const span = compact ? 11.6 : 10.8;
    const cam = get().camera;
    cam.zoom = Math.min(size.width / span, size.height / (compact ? 9.4 : 9.6));
    cam.updateProjectionMatrix();
  }, [get, size, compact]);
  useFrame((state, rawDt) => {
    const off = 0;
    const p = parallax.current;
    if (!reduced) {
      const dt = Math.min(rawDt, 0.05);
      const k = 1 - Math.exp(-3 * dt);
      p.x += (state.pointer.x - p.x) * k;
      p.y += (state.pointer.y - p.y) * k;
    }
    // look above the island centre so the items hovering over it stay in frame
    const ly = 2.9;
    state.camera.position.set(20 + off + p.x * 0.9, 20 + ly - 1.3 + p.y * 0.6, 20 - off - p.x * 0.9);
    state.camera.lookAt(0.9 + off, ly, 0.9 - off);
  });
  return null;
}

export default function IslandScene({ focus, onSelect, onClear, compact, reduced, active, hovered, setHovered }) {
  const data = useIsland();
  useEffect(() => () => (document.body.style.cursor = ""), []);
  // play the intro on the first visit of a browser session only (and never with reduced motion)
  const [intro] = useState(() => {
    if (reduced) return false;
    try {
      return !sessionStorage.getItem(INTRO_KEY);
    } catch {
      return false;
    }
  });
  const introClock = useRef(0);
  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* storage blocked: the intro just plays again next time */
    }
  }, []);

  return (
    <Canvas
      orthographic
      dpr={[1, compact ? 1.5 : 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [20, 20, 20], zoom: 40, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping, powerPreference: "high-performance" }}
      onCreated={({ camera }) => camera.lookAt(0.9, 1.3, 0.9)}
      onPointerMissed={onClear}
      aria-hidden="true"
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[6, 12, 2.5]} intensity={1.4} />
      <directionalLight position={[-6, 4, 8]} intensity={0.35} color="#fff6e6" />
      <Rig reduced={reduced} compact={compact} />
      <IntroClock clockRef={introClock} />
      <Island data={data} intro={intro} clockRef={introClock} />
      {ISLAND_ITEMS.map((item, i) => (
        <FloatingItem
          key={item.id}
          item={item}
          data={data}
          active={focus === item.spot}
          dimmed={Boolean(focus) && focus !== item.spot}
          reduced={reduced}
          onSelect={onSelect}
          hovered={hovered}
          setHovered={setHovered}
          introAt={intro ? ITEMS_START + i * ITEM_STEP : null}
          clockRef={introClock}
        />
      ))}
    </Canvas>
  );
}
