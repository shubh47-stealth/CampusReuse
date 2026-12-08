// The interactive 3D hero: a white campus with CampusReuse items floating above it.
// Clicking an item (or a chip outside the canvas) flies the camera to its spot.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import CampusBlocks from "./CampusBlocks";
import ItemModel from "./ItemModels";
import { ITEMS, PAD_HEIGHT, cellToWorld, spotCenter } from "./spots";

const ITEM_SCALE = 1.45; // items read larger than life, like landmarks

// Camera looks from the south-east at a fixed isometric-like angle
const VIEW_DIR = new THREE.Vector3(1, 0.95, 1).normalize();
const RIGHT = new THREE.Vector3(1, 0, -1).normalize(); // screen-right on the ground plane
const UP = new THREE.Vector3(0, 1, 0);

// Frame-rate independent exponential smoothing
const damp = (lambda, dt) => 1 - Math.exp(-lambda * dt);

function CameraRig({ focus, compact, reduced }) {
  const { camera, pointer } = useThree();
  // scratch vectors live in refs so they can be mutated every frame
  const look = useRef(new THREE.Vector3());
  const goalPosRef = useRef(new THREE.Vector3());
  const goalLookRef = useRef(new THREE.Vector3());
  const tmpRef = useRef(new THREE.Vector3());

  const computeGoal = () => {
    const goalPos = goalPosRef.current;
    const goalLook = goalLookRef.current;
    if (focus) {
      const [x, y, z] = spotCenter(focus);
      goalLook.set(x, y - 0.4, z);
      // keep the focused items left of the info card on wide screens, above it on phones
      if (compact) goalLook.y -= 1.3;
      else goalLook.addScaledVector(RIGHT, 2.4);
      goalPos.copy(goalLook).addScaledVector(VIEW_DIR, compact ? 19 : 19);
    } else {
      goalLook.set(1.4, 1.9, 0);
      // on wide screens push the campus right, clear of the headline
      if (!compact) goalLook.addScaledVector(RIGHT, -3.1);
      goalPos.copy(goalLook).addScaledVector(VIEW_DIR, compact ? 24 : 27);
    }
  };

  // Intro: start high and wide, then settle (skipped for reduced motion)
  useEffect(() => {
    computeGoal();
    const goalPos = goalPosRef.current;
    const goalLook = goalLookRef.current;
    if (reduced) {
      camera.position.copy(goalPos);
      look.current.copy(goalLook);
    } else {
      camera.position.copy(goalPos).addScaledVector(VIEW_DIR, 9).addScaledVector(UP, 6);
      look.current.copy(goalLook).addScaledVector(UP, 1.5);
    }
    camera.lookAt(look.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    computeGoal();
    const goalPos = goalPosRef.current;
    const goalLook = goalLookRef.current;
    const tmp = tmpRef.current;
    // gentle parallax toward the pointer
    if (!reduced) {
      const strength = focus ? 0.5 : 1.1;
      tmp.copy(goalPos)
        .addScaledVector(RIGHT, pointer.x * strength)
        .addScaledVector(UP, pointer.y * strength * 0.6);
    } else {
      tmp.copy(goalPos);
    }
    const k = reduced ? 1 : damp(focus ? 2.6 : 2.0, dt);
    camera.position.lerp(tmp, k);
    look.current.lerp(goalLook, k);
    camera.lookAt(look.current);
  });

  return null;
}

function FloatingItem({ item, active, dimmed, reduced, onSelect, hovered, setHovered }) {
  const ref = useRef();
  const [x, z] = cellToWorld(item.cell);
  // hovering the item itself, or its chip below the canvas
  const isHover = hovered === item.id || hovered === `spot:${item.spot}`;

  useFrame((_, rawDt) => {
    if (!ref.current) return;
    const dt = Math.min(rawDt, 0.05);
    const target = ITEM_SCALE * item.scale * (active ? 1.15 : isHover ? 1.1 : dimmed ? 0.88 : 1);
    const s = THREE.MathUtils.lerp(ref.current.scale.x, target, reduced ? 1 : damp(10, dt));
    ref.current.scale.setScalar(s);
  });

  return (
    <group position={[x, PAD_HEIGHT + item.lift, z]}>
      <Float
        speed={reduced ? 0 : 1.4}
        rotationIntensity={reduced ? 0 : 0.35}
        floatIntensity={reduced ? 0 : 0.6}
        floatingRange={[-0.08, 0.14]}
      >
        <group
          ref={ref}
          scale={ITEM_SCALE * item.scale}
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
          <ItemModel id={item.id} />
        </group>
      </Float>
    </group>
  );
}

function Scene({ focus, onSelect, compact, reduced, hovered, setHovered, theme }) {
  return (
    <>
      <color attach="background" args={[theme.bg]} />
      <fog attach="fog" args={[theme.bg, 30, 58]} />
      <hemisphereLight args={["#ffffff", theme.hemiGround, 1.15]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[7, 14, 4]}
        intensity={2.1}
        castShadow
        shadow-mapSize={compact ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
      />
      {/* cool fill from the opposite side keeps shadowed faces from going grey */}
      <directionalLight position={[-8, 6, -6]} intensity={0.5} color={theme.fill} />

      <CameraRig focus={focus} compact={compact} reduced={reduced} />
      <CampusBlocks radius={compact ? 6 : 8} theme={theme} />

      {ITEMS.map((item) => (
        <FloatingItem
          key={item.id}
          item={item}
          active={focus === item.spot}
          dimmed={Boolean(focus) && focus !== item.spot}
          reduced={reduced}
          onSelect={onSelect}
          hovered={hovered}
          setHovered={setHovered}
        />
      ))}
    </>
  );
}

export default function CampusScene({ focus, onSelect, onClear, compact, reduced, active, hovered, setHovered, theme }) {
  // reset the cursor if the canvas unmounts mid-hover
  useEffect(() => () => (document.body.style.cursor = ""), []);

  return (
    <Canvas
      shadows="soft"
      dpr={[1, compact ? 1.5 : 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 26, near: 0.5, far: 120, position: [20, 20, 20] }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}
      onPointerMissed={onClear}
      aria-hidden="true"
    >
      <Scene
        focus={focus}
        onSelect={onSelect}
        compact={compact}
        reduced={reduced}
        hovered={hovered}
        setHovered={setHovered}
        theme={theme}
      />
    </Canvas>
  );
}
