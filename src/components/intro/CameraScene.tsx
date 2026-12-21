import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import {
  FINAL_FLASH_AT,
  PULL_BACK_END,
  apertureOpening,
  flashLevel,
} from "@/lib/intro-timeline";

const GOLD = "#c5a46a";
const BODY = "#161513";
const BLADES = 9;
const HOLE = 0.86; // opening radius when wide open (hidden behind the 0.8 bezel)
const BLADE_TOP = 1.05; // outer edge of every blade, inside the barrel

const ease = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

function Rig({ time, onReady, studio = false }: { time: RefObject<number>; onReady: () => void; studio?: boolean }) {
  const cam = useThree((s) => s.camera);
  const camera = useRef<THREE.Group>(null);
  const blades = useRef<THREE.Group>(null);
  const bladeMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const flash = useRef<THREE.PointLight>(null);
  const ready = useRef(false);
  const grain = useMemo(() => {
    const pixels = new Uint8Array(64 * 64 * 4);
    for (let i = 0; i < 64 * 64; i++) {
      const value = 140 + ((i * 37 + Math.floor(i / 64) * 17) % 80);
      pixels[i * 4] = value;
      pixels[i * 4 + 1] = value;
      pixels[i * 4 + 2] = value;
      pixels[i * 4 + 3] = 255;
    }
    const texture = new THREE.DataTexture(pixels, 64, 64);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(12, 12);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.24 }),
    [],
  );
  const bladeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: GOLD,
        metalness: 1,
        roughness: 0.46,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const bodyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: BODY, metalness: 0.35, roughness: 0.65, roughnessMap: grain }),
    [grain],
  );
  useEffect(() => () => { grain.dispose(); goldMat.dispose(); bladeMat.dispose(); bodyMat.dispose(); }, [grain, goldMat, bladeMat, bodyMat]);

  useFrame(() => {
    const t = time.current ?? 0;
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    // Camera dolly: extreme close-up on the iris, pull back, then dive in for the last flash.
    const pull = ease(t / PULL_BACK_END);
    const dive = studio ? 0 : ease((t - (FINAL_FLASH_AT - 0.55)) / 0.6);
    const narrow = cam instanceof THREE.PerspectiveCamera && cam.aspect < 1;
    const far = narrow ? 11.5 : 7.2;
    cam.position.set(studio ? 0.6 : 0, studio ? 0.5 : 0, studio ? 7.8 - 0.15 * flashLevel(t) : 1.75 + (far - 1.75) * pull - (far - 1.2) * dive);
    cam.lookAt(0, 0, 0);

    if (camera.current) {
      const settle = 1 - pull;
      camera.current.rotation.y = studio ? -0.2 : -0.75 * settle + Math.sin(t * 0.7) * 0.07 * pull * (1 - dive);
      camera.current.rotation.x = studio ? 0.07 : 0.28 * settle + Math.sin(t * 0.5) * 0.03 * pull * (1 - dive);
      // recoil on every click
      camera.current.position.z = -0.12 * flashLevel(t);
    }

    const open = apertureOpening(t);
    if (blades.current) {
      const r = HOLE * open;
      blades.current.rotation.z = open * 0.9 + t * 0.05;
      const h = BLADE_TOP - r;
      for (const m of bladeMeshes.current) {
        if (!m) continue;
        m.scale.y = h;
        m.position.y = r + h / 2;
      }
    }
    if (flash.current) flash.current.intensity = 260 * flashLevel(t) + 420 * dive;
  });

  return (
    <>
      {!studio && <color attach="background" args={["#0b0b0a"]} />}
      {!studio && <fog attach="fog" args={["#0b0b0a", 9, 20]} />}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#050504"]} />
        <Lightformer form="rect" intensity={7} color="#ffe2a8" position={[4, 3, 4]} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={3} color="#fff4dc" position={[-5, 1, 3]} scale={[2, 7, 1]} />
        <Lightformer form="ring" intensity={5} color="#ffd9a0" position={[0, 0, 7]} scale={3} />
        <Lightformer form="rect" intensity={2.5} color="#c5a46a" position={[0, -5, 2]} scale={[9, 1, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 6, -2]} scale={[8, 1.2, 1]} rotation={[Math.PI / 2, 0, 0]} />
      </Environment>
      <pointLight ref={flash} position={[0, 0.4, 3.2]} color="#fff1d0" intensity={0} distance={30} />
      <spotLight position={[5, 6, 6]} angle={0.5} penumbra={1} intensity={90} color="#ffe6b8" />
      {studio && <directionalLight position={[3, 5, 6]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.025} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={0.5} shadow-camera-far={20} />}

      <group ref={camera}>
        {/* body */}
        <RoundedBox args={[4.6, 2.8, 1.5]} radius={0.22} smoothness={5} position={[0, -0.1, -1.55]} material={bodyMat} castShadow receiveShadow />
        <RoundedBox args={[1.9, 0.75, 1.3]} radius={0.16} smoothness={4} position={[0, 1.5, -1.55]} material={bodyMat} />
        <RoundedBox args={[0.95, 2.8, 1.9]} radius={0.3} smoothness={4} position={[-1.95, -0.1, -1.3]} material={bodyMat} />
        {/* gold trim, dials, shutter button */}
        <mesh position={[0, 1.31, -0.795]} material={goldMat}>
          <boxGeometry args={[4.4, 0.03, 0.02]} />
        </mesh>
        <mesh position={[0, -1.3, -0.795]} material={goldMat}>
          <boxGeometry args={[4.4, 0.03, 0.02]} />
        </mesh>
        <mesh position={[-1.9, 1.42, -1.25]} material={goldMat}>
          <cylinderGeometry args={[0.2, 0.2, 0.16, 40]} />
        </mesh>
        <mesh position={[1.65, 1.42, -1.55]} material={goldMat}>
          <cylinderGeometry args={[0.36, 0.36, 0.22, 48]} />
        </mesh>
        <mesh position={[1.65, 1.56, -1.55]} material={bodyMat}>
          <cylinderGeometry args={[0.28, 0.28, 0.1, 48]} />
        </mesh>
        <mesh position={[1.85, 0.75, -0.79]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 32]} />
        </mesh>

        {/* lens barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.35]} material={bodyMat}>
          <cylinderGeometry args={[1.32, 1.42, 1.5, 96, 1, true]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.78]} material={goldMat}>
          <cylinderGeometry args={[1.47, 1.47, 0.07, 96]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.2]} material={goldMat}>
          <cylinderGeometry args={[1.39, 1.39, 0.05, 96, 1, true]} />
        </mesh>
        <mesh position={[0, 0, 0.4]} material={goldMat}>
          <torusGeometry args={[1.3, 0.06, 24, 128]} />
        </mesh>
        {/* front bezel hides the blade corners */}
        <mesh position={[0, 0, 0.36]} material={bodyMat}>
          <ringGeometry args={[0.8, 1.3, 96]} />
        </mesh>
        <mesh position={[0, 0, 0.365]} material={goldMat}>
          <torusGeometry args={[0.8, 0.018, 16, 128]} />
        </mesh>

        {/* iris: nine blades, each a plane whose lower edge is tangent to the opening */}
        <group ref={blades} position={[0, 0, 0.2]}>
          {Array.from({ length: BLADES }, (_, i) => (
            <group key={i} rotation={[0, 0, (i / BLADES) * Math.PI * 2]} position={[0, 0, i * 0.004]}>
              <group rotation={[0.035, 0, 0]}>
                <mesh
                  ref={(m) => {
                    bladeMeshes.current[i] = m;
                  }}
                  position={[0, BLADE_TOP / 2, 0]}
                  material={bladeMat}
                >
                  <planeGeometry args={[1.6, 1]} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
        {/* inside of the lens: dark glass with a warm glint */}
        <mesh position={[0, 0, -0.5]}>
          <circleGeometry args={[1.25, 64]} />
          <meshStandardMaterial color="#060504" metalness={1} roughness={0.15} />
        </mesh>
        <mesh position={[0.18, 0.2, -0.3]}>
          <sphereGeometry args={[0.55, 48, 32, 0, Math.PI * 2, 0, 0.7]} />
          <meshStandardMaterial color="#2a1c0c" metalness={1} roughness={0.05} transparent opacity={0.55} />
        </mesh>
      </group>
      {studio && <EffectComposer multisampling={0}><N8AO aoRadius={0.3} intensity={1} halfRes /><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /></EffectComposer>}
    </>
  );
}

export default function CameraScene({
  time,
  onReady,
  studio = false,
}: {
  time: RefObject<number>;
  onReady: () => void;
  studio?: boolean;
}) {
  return (
    <Canvas
      shadows={studio}
      dpr={[1, 1.5]}
      camera={{ fov: 38, near: 0.3, far: 40, position: [0, 0, 1.75] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Rig time={time} onReady={onReady} studio={studio} />
    </Canvas>
  );
}
