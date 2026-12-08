// The white "clay" campus the items float above, modelled on the dense isometric
// city of the Spline reference: tightly packed towers with fine window grids,
// round and setback towers, rooftop details, and rooftop pads under each item.
import { useMemo } from "react";
import * as THREE from "three";
import { ITEMS, PAD_HEIGHT, cellToWorld } from "./spots";

// Deterministic random so the campus looks the same on every visit
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One facade bay: a recessed window with a frame line, repeated across every wall
function makeWindowCanvas(theme) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#f0e7d4";
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = theme.window;
  g.fillRect(12, 14, 40, 34);
  g.fillStyle = theme.windowLine;
  g.fillRect(31, 14, 2, 34); // mullion
  g.fillStyle = "#e3d8c1";
  g.fillRect(10, 48, 44, 4); // sill
  return c;
}

const ROUND_TOWERS = new Set(["-3,-2", "3,-5", "-5,3"]);
const TALL = new Set(["-2,-4", "0,-2", "-4,0", "2,6", "5,-3", "-1,5", "6,1", "-6,-2", "1,-6"]);
const PLAZAS = new Set(["-2,3", "3,1", "1,0", "-4,-4"]);

export default function CampusBlocks({ radius = 7, theme }) {
  const data = useMemo(() => {
    const rand = mulberry32(47);
    const padCells = new Set(ITEMS.map((it) => it.cell.join(",")));
    const nearItem = (i, j) => ITEMS.some(({ cell: [a, b] }) => Math.abs(a - i) <= 1 && Math.abs(b - j) <= 1);
    const canvas = makeWindowCanvas(theme);
    const cache = new Map();
    const roof = new THREE.MeshStandardMaterial({ color: "#f2ead9", roughness: 0.95 });

    const facade = (len, h) => {
      const rx = Math.max(1, Math.round(len / 0.2));
      const ry = Math.max(1, Math.round(h / 0.24));
      const key = `${rx}-${ry}`;
      if (!cache.has(key)) {
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = 8;
        tex.repeat.set(rx, ry);
        cache.set(key, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, map: tex }));
      }
      return cache.get(key);
    };
    const boxMats = (w, d, h) => {
      const sx = facade(d, h); // faces along x look at the depth
      const sz = facade(w, h);
      return [sx, sx, roof, roof, sz, sz];
    };

    const buildings = [];
    const pads = [];

    for (let i = -radius; i <= radius; i++) {
      for (let j = -radius; j <= radius; j++) {
        if (Math.hypot(i, j) > radius + 0.5) continue;
        const key = `${i},${j}`;
        const [x, z] = cellToWorld([i, j]);
        if (padCells.has(key)) {
          pads.push({ x, z });
          continue;
        }
        if (PLAZAS.has(key)) continue;

        const edge = Math.hypot(i, j) / radius;
        const w = 1.04 + rand() * 0.16;
        const d = 1.04 + rand() * 0.16;
        let h = 1.0 + Math.pow(rand(), 1.3) * 2.6 * (1.15 - edge * 0.45);
        if (TALL.has(key)) h = 3.8 + rand() * 1.2;
        if (nearItem(i, j)) h = Math.min(h, PAD_HEIGHT + 0.5);
        h = Math.max(0.6, Math.round(h / 0.24) * 0.24);

        if (ROUND_TOWERS.has(key)) {
          const r = 0.55;
          const th = 4.3;
          const side = facade(Math.PI * 2 * r, th);
          buildings.push({ kind: "round", x, z, r, h: th, mats: [side, roof, roof] });
          continue;
        }

        const b = { kind: "box", x, z, w, d, h, mats: boxMats(w, d, h), extras: [] };
        // setback upper storeys on taller blocks
        if (h > 2.4 && rand() > 0.45) {
          const uw = w * (0.55 + rand() * 0.15);
          const ud = d * (0.55 + rand() * 0.15);
          const uh = Math.round((0.7 + rand() * 1.2) / 0.24) * 0.24;
          b.extras.push({ w: uw, d: ud, h: uh, y: h, ox: (rand() - 0.5) * 0.2, oz: (rand() - 0.5) * 0.2, mats: boxMats(uw, ud, uh) });
        }
        // small rooftop plant rooms
        const n = rand() > 0.35 ? 1 + Math.floor(rand() * 2) : 0;
        for (let k = 0; k < n; k++) {
          const top = b.extras[0] ? b.extras[0] : { w, d, h, y: 0, ox: 0, oz: 0 };
          const s = 0.18 + rand() * 0.16;
          b.extras.push({
            w: s,
            d: s * (0.8 + rand() * 0.6),
            h: 0.12 + rand() * 0.12,
            y: top.y + top.h,
            ox: top.ox + (rand() - 0.5) * (top.w - s) * 0.8,
            oz: top.oz + (rand() - 0.5) * (top.d - s) * 0.8,
            plain: true,
          });
        }
        buildings.push(b);
      }
    }
    return { buildings, pads, roof };
  }, [radius, theme]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial color={theme.ground} roughness={1} />
      </mesh>

      {data.buildings.map((b, idx) =>
        b.kind === "round" ? (
          <group key={idx} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]} material={b.mats} castShadow receiveShadow>
              <cylinderGeometry args={[b.r, b.r, b.h, 40]} />
            </mesh>
            <mesh position={[0, b.h + 0.06, 0]} material={data.roof} castShadow receiveShadow>
              <cylinderGeometry args={[b.r * 0.82, b.r * 0.82, 0.12, 40]} />
            </mesh>
          </group>
        ) : (
          <group key={idx} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]} material={b.mats} castShadow receiveShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
            </mesh>
            {b.extras.map((e, k) => (
              <mesh
                key={k}
                position={[e.ox, e.y + e.h / 2, e.oz]}
                material={e.plain ? data.roof : e.mats}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[e.w, e.h, e.d]} />
              </mesh>
            ))}
          </group>
        )
      )}

      {data.pads.map((p, idx) => (
        <group key={idx} position={[p.x, 0, p.z]}>
          <mesh position={[0, PAD_HEIGHT / 2, 0]} material={data.roof} castShadow receiveShadow>
            <boxGeometry args={[1.12, PAD_HEIGHT, 1.12]} />
          </mesh>
          <mesh position={[0, PAD_HEIGHT + 0.015, 0]} receiveShadow>
            <cylinderGeometry args={[0.44, 0.44, 0.03, 40]} />
            <meshStandardMaterial color="#d5e5d9" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
