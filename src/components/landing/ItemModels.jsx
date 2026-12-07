// Low-poly "clay" models of things students trade or lose on campus.
// Built from primitives so colours stay exactly on the CampusReuse palette.
import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";

// Palette: forest green, cream and sand, with the coral, mustard and blue accents
// kept to the objects themselves
const mat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...extra });

const M = {
  emerald: mat("#20603a"),
  emeraldLight: mat("#4e8d64"),
  emeraldDark: mat("#17512f"),
  emeraldDeep: mat("#103f24"),
  mint: mat("#d5e5d9"),
  white: mat("#fbf8f1", { roughness: 0.7 }),
  paper: mat("#f3eee2", { roughness: 0.9 }),
  ink: mat("#1a1814", { roughness: 0.6 }),
  steel: mat("#cfc8ba", { roughness: 0.3, metalness: 0.65 }),
  coral: mat("#e8603f"),
  mustard: mat("#ebb431"),
  blue: mat("#3c6fd8"),
  blueDark: mat("#2d57b0"),
};

const S = { castShadow: true, receiveShadow: true };

function Books() {
  const books = [
    { y: 0, w: 1.15, h: 0.22, d: 0.82, r: 0.05, m: M.coral },
    { y: 0.225, w: 1.02, h: 0.2, d: 0.76, r: -0.14, m: M.mustard },
    { y: 0.43, w: 0.92, h: 0.18, d: 0.7, r: 0.2, m: M.emeraldDeep },
  ];
  return (
    <group position={[0, -0.3, 0]}>
      {books.map((b, i) => (
        <group key={i} position={[0, b.y, 0]} rotation={[0, b.r, 0]}>
          <mesh material={b.m} {...S}>
            <boxGeometry args={[b.w, b.h, b.d]} />
          </mesh>
          {/* page block peeking out of the fore-edge */}
          <mesh material={M.paper} position={[0.035, 0, 0]} {...S}>
            <boxGeometry args={[b.w - 0.02, b.h * 0.72, b.d - 0.06]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Pencil() {
  return (
    <group rotation={[0.2, 0.6, -0.95]}>
      <mesh material={M.mustard} {...S}>
        <cylinderGeometry args={[0.085, 0.085, 1.1, 6]} />
      </mesh>
      <mesh material={M.paper} position={[0, 0.66, 0]} {...S}>
        <coneGeometry args={[0.085, 0.22, 6]} />
      </mesh>
      <mesh material={M.ink} position={[0, 0.75, 0]}>
        <coneGeometry args={[0.03, 0.06, 6]} />
      </mesh>
      <mesh material={M.steel} position={[0, -0.6, 0]} {...S}>
        <cylinderGeometry args={[0.09, 0.09, 0.1, 12]} />
      </mesh>
      <mesh material={M.white} position={[0, -0.71, 0]} {...S}>
        <cylinderGeometry args={[0.085, 0.085, 0.12, 12]} />
      </mesh>
    </group>
  );
}

function Headphones() {
  return (
    <group rotation={[0, 0.5, 0]}>
      <mesh material={M.emerald} position={[0, 0.05, 0]} {...S}>
        <torusGeometry args={[0.5, 0.055, 12, 40, Math.PI]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.5, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={M.mustard} {...S}>
            <cylinderGeometry args={[0.22, 0.22, 0.16, 28]} />
          </mesh>
          <mesh material={M.ink} position={[0, side * -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.15, 0.06, 10, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Charger() {
  const cable = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.22, 0),
      new THREE.Vector3(0.05, -0.5, 0.1),
      new THREE.Vector3(0.45, -0.55, 0.2),
      new THREE.Vector3(0.6, -0.2, 0.1),
      new THREE.Vector3(0.55, 0.15, -0.05),
    ]);
    return new THREE.TubeGeometry(curve, 40, 0.035, 8, false);
  }, []);
  return (
    <group rotation={[0, -0.4, 0]} position={[-0.2, 0.1, 0]}>
      <RoundedBox args={[0.5, 0.42, 0.34]} radius={0.07} smoothness={3} material={M.white} {...S} />
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} material={M.steel} position={[x, 0.3, 0]} {...S}>
          <boxGeometry args={[0.05, 0.18, 0.025]} />
        </mesh>
      ))}
      <mesh material={M.emerald} position={[0, 0.02, 0.172]}>
        <boxGeometry args={[0.16, 0.05, 0.01]} />
      </mesh>
      <mesh geometry={cable} material={M.emerald} {...S} />
      <RoundedBox args={[0.1, 0.18, 0.07]} radius={0.02} position={[0.55, 0.22, -0.05]} material={M.white} {...S} />
    </group>
  );
}

function IdCardModel() {
  const card = useMemo(() => {
    const w = 0.78;
    const h = 1.05;
    const r = 0.08;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const slot = new THREE.Path();
    slot.absellipse(0, h / 2 - 0.1, 0.1, 0.03, 0, Math.PI * 2, true);
    s.holes.push(slot);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false });
    g.translate(0, 0, -0.0175);
    return g;
  }, []);
  const lanyard = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0.45, 0),
        new THREE.Vector3(-0.28, 0.9, -0.05),
        new THREE.Vector3(0, 1.25, -0.1),
        new THREE.Vector3(0.28, 0.9, -0.05),
      ],
      true
    );
    return new THREE.TubeGeometry(curve, 48, 0.028, 6, true);
  }, []);
  return (
    <group rotation={[0, 0.75, 0.12]} position={[0, -0.25, 0]}>
      <mesh geometry={card} material={M.white} {...S} />
      {/* header band, photo and text lines on the front */}
      <mesh material={M.mustard} position={[0, 0.27, 0.019]}>
        <planeGeometry args={[0.78, 0.2]} />
      </mesh>
      <mesh material={M.coral} position={[-0.18, -0.02, 0.019]}>
        <planeGeometry args={[0.24, 0.3]} />
      </mesh>
      {[0.06, -0.04, -0.14].map((y, i) => (
        <mesh key={y} material={M.ink} position={[0.14, y, 0.019]}>
          <planeGeometry args={[i === 0 ? 0.26 : 0.2, 0.035]} />
        </mesh>
      ))}
      <mesh material={M.emeraldDark} position={[0, -0.36, 0.019]}>
        <planeGeometry args={[0.6, 0.06]} />
      </mesh>
      <mesh geometry={lanyard} material={M.emerald} {...S} />
    </group>
  );
}

function Keys() {
  return (
    <group rotation={[0.15, 0.75, 0.15]} position={[0, 0.25, 0]}>
      <mesh material={M.steel} {...S}>
        <torusGeometry args={[0.2, 0.035, 10, 32]} />
      </mesh>
      {[
        { a: -0.5, m: M.emerald },
        { a: 0.35, m: M.white },
      ].map(({ a, m }) => (
        <group key={a} rotation={[0, 0, a]}>
          <group position={[0, -0.42, 0]}>
            <mesh material={m} rotation={[Math.PI / 2, 0, 0]} {...S}>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 24]} />
            </mesh>
            <mesh material={M.steel} position={[0, -0.32, 0]} {...S}>
              <boxGeometry args={[0.08, 0.46, 0.035]} />
            </mesh>
            <mesh material={M.steel} position={[0.06, -0.46, 0]} {...S}>
              <boxGeometry args={[0.06, 0.06, 0.035]} />
            </mesh>
          </group>
        </group>
      ))}
      <RoundedBox
        args={[0.22, 0.36, 0.06]}
        radius={0.04}
        position={[0.05, 0.4, 0]}
        rotation={[0, 0, 0.25]}
        material={M.emeraldDeep}
        {...S}
      />
    </group>
  );
}

function Bottle() {
  const body = useMemo(() => {
    const pts = [
      [0, 0],
      [0.27, 0],
      [0.3, 0.05],
      [0.3, 0.78],
      [0.25, 0.92],
      [0.17, 0.98],
      [0.17, 1.04],
      [0, 1.04],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  return (
    <group position={[0, -0.6, 0]} rotation={[0, 0, -0.12]}>
      <mesh geometry={body} material={M.coral} {...S} />
      <mesh material={M.white} position={[0, 0.45, 0]} {...S}>
        <cylinderGeometry args={[0.305, 0.305, 0.28, 40]} />
      </mesh>
      <mesh material={M.white} position={[0, 1.13, 0]} {...S}>
        <cylinderGeometry args={[0.19, 0.19, 0.2, 32]} />
      </mesh>
      <mesh material={M.ink} position={[0, 1.28, 0]} rotation={[0, 0, Math.PI / 2]} {...S}>
        <torusGeometry args={[0.1, 0.025, 8, 24]} />
      </mesh>
    </group>
  );
}

function BackpackModel() {
  return (
    <group rotation={[0, 0.55, 0]} position={[0, -0.1, 0]}>
      <RoundedBox args={[0.82, 1.0, 0.46]} radius={0.16} smoothness={4} material={M.emerald} {...S} />
      <RoundedBox
        args={[0.62, 0.42, 0.16]}
        radius={0.08}
        smoothness={3}
        position={[0, -0.2, 0.26]}
        material={M.emeraldDark}
        {...S}
      />
      <mesh material={M.white} position={[0, -0.03, 0.345]}>
        <boxGeometry args={[0.5, 0.025, 0.01]} />
      </mesh>
      <mesh material={M.emeraldDeep} position={[0, 0.52, 0]} {...S}>
        <torusGeometry args={[0.13, 0.03, 8, 24, Math.PI]} />
      </mesh>
    </group>
  );
}

function Tee() {
  const shirt = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.2, 0.5);
    s.quadraticCurveTo(0, 0.3, 0.2, 0.5); // neckline
    s.lineTo(0.55, 0.4);
    s.lineTo(0.8, 0.1);
    s.lineTo(0.6, -0.04);
    s.lineTo(0.43, 0.12);
    s.lineTo(0.43, -0.58);
    s.lineTo(-0.43, -0.58);
    s.lineTo(-0.43, 0.12);
    s.lineTo(-0.6, -0.04);
    s.lineTo(-0.8, 0.1);
    s.lineTo(-0.55, 0.4);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 16,
    });
    g.translate(0, 0, -0.04);
    return g;
  }, []);
  return (
    <group rotation={[0.05, 0.7, 0.08]}>
      <mesh geometry={shirt} material={M.blue} {...S} />
      {/* pocket */}
      <mesh material={M.blueDark} position={[0.2, 0.08, 0.08]}>
        <planeGeometry args={[0.16, 0.16]} />
      </mesh>
    </group>
  );
}

function Watch() {
  return (
    <group rotation={[0.35, 0.75, -0.2]}>
      <mesh material={M.steel} rotation={[Math.PI / 2, 0, 0]} {...S}>
        <cylinderGeometry args={[0.3, 0.3, 0.12, 40]} />
      </mesh>
      <mesh material={M.white} position={[0, 0, 0.062]}>
        <circleGeometry args={[0.25, 40]} />
      </mesh>
      <mesh material={M.ink} position={[0, 0.07, 0.065]}>
        <planeGeometry args={[0.025, 0.15]} />
      </mesh>
      <mesh material={M.emerald} position={[0.05, 0.02, 0.066]} rotation={[0, 0, -1.1]}>
        <planeGeometry args={[0.02, 0.12]} />
      </mesh>
      {[1, -1].map((s) => (
        <RoundedBox
          key={s}
          args={[0.32, 0.5, 0.06]}
          radius={0.025}
          position={[0, s * 0.48, -0.02]}
          rotation={[s * 0.35, 0, 0]}
          material={M.emerald}
          {...S}
        />
      ))}
    </group>
  );
}

const MODELS = {
  books: Books,
  pencil: Pencil,
  headphones: Headphones,
  charger: Charger,
  idcard: IdCardModel,
  keys: Keys,
  bottle: Bottle,
  backpack: BackpackModel,
  tee: Tee,
  watch: Watch,
};

export default function ItemModel({ id }) {
  const Model = MODELS[id];
  return Model ? <Model /> : null;
}
