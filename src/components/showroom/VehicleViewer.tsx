"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
 ContactShadows,
 Environment,
 Grid,
 Lightformer,
 OrbitControls,
 useGLTF,
 useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { isWebGLAvailable } from "@/lib/utils";
import { AlertTriangle, Loader2 } from "lucide-react";

export type CameraPresetKey =
  | "threeQuarter"
  | "front"
  | "rear"
  | "left"
  | "right"
  | "top";

export type StudioEnvironment = "dark-studio" | "bright-studio" | "outdoor";

export interface VehicleViewerProps {
 modelUrl?: string | null;
 paintHex: string;
 paintFinish: "Metallic" | "Solid" | "Matte" | "Dual-Tone";
 wheelFinishHex?: string;
 environment: StudioEnvironment;
 cameraPreset: CameraPresetKey;
 autoRotate?: boolean;
 onModelLoaded?: (meshCount: number) => void;
 onModelError?: (message: string) => void;
}

const CAMERA_PRESETS: Record<
 CameraPresetKey,
  { position: [number, number, number]; target: [number, number, number] }
> = {
 threeQuarter: { position: [4.6, 2.0, 5.2], target: [0, 0.75, 0] },
 front: { position: [0, 1.45, 6.0], target: [0, 0.7, 0] },
 rear: { position: [0, 1.45, -6.0], target: [0, 0.7, 0] },
 left: { position: [-6.2, 1.35, 0], target: [0, 0.7, 0] },
 right: { position: [6.2, 1.35, 0], target: [0, 0.7, 0] },
 top: { position: [0, 7.6, 0.2], target: [0, 0.3, 0] },
};

/* Error boundary so a malformed GLB never crashes the page */
class ViewerErrorBoundary extends Component<
  { children: React.ReactNode; onError?: (msg: string) => void; fallbackTitle: string },
  { hasError: boolean; message: string }
> {
 constructor(props: {
 children: React.ReactNode;
 onError?: (msg: string) => void;
 fallbackTitle: string;
  }) {
 super(props);
 this.state = { hasError: false, message: "" };
  }

 static getDerivedStateFromError(error: Error) {
 return { hasError: true, message: error.message || "Unable to load 3D asset" };
  }

 componentDidCatch(error: Error) {
 this.props.onError?.(error.message);
  }

 render() {
 if (this.state.hasError) {
 return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-obsidian p-8 text-center">
          <AlertTriangle className="h-8 w-8 text-crimson mb-3" />
          <p className="font-display text-lg text-ink-primary">{this.props.fallbackTitle}</p>
          <p className="text-xs text-ink-secondary max-w-md mt-2">
            {this.state.message}. Verify the GLB/GLTF asset is valid and CORS-accessible.
          </p>
        </div>
      );
    }
 return this.props.children;
  }
}

/* Smooth animated camera preset transitions */
function CameraRig({
 preset,
 controlsRef,
}: {
 preset: CameraPresetKey;
 controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
 const { camera } = useThree();
 const desiredPos = useMemo(() => new THREE.Vector3(...CAMERA_PRESETS[preset].position), [preset]);
 const desiredTarget = useMemo(() => new THREE.Vector3(...CAMERA_PRESETS[preset].target), [preset]);
 const animatingRef = useRef(true);

 useEffect(() => {
 animatingRef.current = true;
  }, [preset]);

 useFrame((_, delta) => {
 if (!animatingRef.current) return;
 const step = Math.min(1, delta * 5.2);
 camera.position.lerp(desiredPos, step);
 if (controlsRef.current) {
 controlsRef.current.target.lerp(desiredTarget, step);
 controlsRef.current.update();
    }
 if (camera.position.distanceTo(desiredPos) < 0.025) {
 animatingRef.current = false;
    }
  });

 return null;
}

/* Licensed GLTF/GLB Vehicle Mesh Loader */
function LoadedVehicleModel({
 url,
 paintHex,
 paintFinish,
 wheelFinishHex,
 onModelLoaded,
}: {
 url: string;
 paintHex: string;
 paintFinish: VehicleViewerProps["paintFinish"];
 wheelFinishHex?: string;
 onModelLoaded?: (meshCount: number) => void;
}) {
 const gltf = useGLTF(url);

 const clonedScene = useMemo(() => {
 const clone = gltf.scene.clone(true);
 // Normalize scale & ground placement automatically
 const box = new THREE.Box3().setFromObject(clone);
 const size = box.getSize(new THREE.Vector3());
 const maxDim = Math.max(size.x, size.y, size.z, 0.001);
 const targetSize = 4.2;
 const scale = targetSize / maxDim;
 clone.scale.setScalar(scale);
 const scaledBox = new THREE.Box3().setFromObject(clone);
 const center = scaledBox.getCenter(new THREE.Vector3());
 clone.position.x -= center.x;
 clone.position.z -= center.z;
 clone.position.y -= scaledBox.min.y;
 return clone;
  }, [gltf.scene]);

 useEffect(() => {
 let meshCount = 0;
 const color = new THREE.Color(paintHex);
 const wheelColor = wheelFinishHex ? new THREE.Color(wheelFinishHex) : null;
 const roughness = paintFinish === "Matte" ? 0.58 : paintFinish === "Solid" ? 0.28 : 0.16;
 const metalness = paintFinish === "Matte" ? 0.35 : paintFinish === "Solid" ? 0.2 : 0.88;
 const clearcoat = paintFinish === "Matte" ? 0.08 : 1.0;

 clonedScene.traverse((child) => {
 if ((child as THREE.Mesh).isMesh) {
 meshCount += 1;
 const mesh = child as THREE.Mesh;
 mesh.castShadow = true;
 mesh.receiveShadow = true;
 const nameLower = `${mesh.name} ${(mesh.material as THREE.Material)?.name ?? ""}`.toLowerCase();

 if (nameLower.includes("paint") || nameLower.includes("body") || nameLower.includes("carpaint")) {
 mesh.material = new THREE.MeshPhysicalMaterial({
 color,
 metalness,
 roughness,
 clearcoat,
 clearcoatRoughness: paintFinish === "Matte" ? 0.6 : 0.08,
          });
        } else if (wheelColor && (nameLower.includes("rim") || nameLower.includes("alloy") || nameLower.includes("wheel"))) {
 if (!nameLower.includes("tire") && !nameLower.includes("tyre") && !nameLower.includes("rubber")) {
 const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
 mat.color = wheelColor;
 mat.metalness = 0.85;
 mat.roughness = 0.25;
 mesh.material = mat;
          }
        }
      }
    });
 onModelLoaded?.(meshCount);
  }, [clonedScene, paintHex, paintFinish, wheelFinishHex, onModelLoaded]);

 return <primitive object={clonedScene} />;
}

/**
 * Calibrated Studio Turntable & PBR Paint Material Calibration Rig.
 * Displayed honestly when no licensed GLB model for a specific real-world vehicle is attached.
 * Intentionally NOT shaped like a fake generic car to honour the 3D accuracy rule.
 */
function CalibrationStudioRig({
 paintHex,
 paintFinish,
 wheelFinishHex = "#9EA4AD",
}: {
 paintHex: string;
 paintFinish: VehicleViewerProps["paintFinish"];
 wheelFinishHex?: string;
}) {
 const speedFormRef = useRef<THREE.Group>(null);
 const ringRef = useRef<THREE.Mesh>(null);

 const roughness = paintFinish === "Matte" ? 0.56 : paintFinish === "Solid" ? 0.24 : 0.14;
 const metalness = paintFinish === "Matte" ? 0.35 : paintFinish === "Solid" ? 0.18 : 0.92;
 const clearcoat = paintFinish === "Matte" ? 0.06 : 1.0;

 useFrame((state) => {
 const t = state.clock.getElapsedTime();
 if (speedFormRef.current) {
 speedFormRef.current.position.y = 0.95 + Math.sin(t * 0.9) * 0.03;
    }
 if (ringRef.current) {
 ringRef.current.rotation.z = t * 0.12;
    }
  });

 return (
    <group>
      {/* Turntable plinth */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.95, 3.05, 0.12, 96]} />
        <meshStandardMaterial color="#121418" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.121, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.86, 2.92, 96]} />
        <meshBasicMaterial color="#E53935" transparent opacity={0.7} />
      </mesh>

      {/* Wheel-base calibration tick marks */}
      <mesh ref={ringRef} position={[0, 0.123, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.15, 2.18, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
      </mesh>

      {/* Sculptural Speedform Frog / PBR Automotive Paint Shader Sample */}
      <group ref={speedFormRef} position={[0, 0.95, 0]}>
        {/* Main clearcoat metallic dome (classic automotive paint-booth speedform) */}
        <mesh castShadow receiveShadow scale={[1.38, 0.78, 1.0]}>
          <sphereGeometry args={[0.92, 72, 72]} />
          <meshPhysicalMaterial
 color={paintHex}
 metalness={metalness}
 roughness={roughness}
 clearcoat={clearcoat}
 clearcoatRoughness={paintFinish === "Matte" ? 0.55 : 0.06}
 envMapIntensity={1.5}
 />
        </mesh>

        {/* Secondary machined alloy ring representing wheel-finish shader */}
        <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[1.05, 0.055, 32, 96]} />
          <meshStandardMaterial
 color={wheelFinishHex}
 metalness={0.92}
 roughness={0.2}
 envMapIntensity={1.35}
 />
        </mesh>
      </group>

      {/* Dimension bounds frame matching sub-4m hatchback footprint (3.99m × 1.755m) */}
      <lineSegments position={[0, 0.13, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(3.99, 0.01, 1.755)]} />
        <lineBasicMaterial color="#ffffff" transparent opacity={0.2} />
      </lineSegments>
    </group>
  );
}

/* Studio / Outdoor Lighting Environments */
function StudioLighting({ environment }: { environment: StudioEnvironment }) {
 const isBright = environment === "bright-studio";
 const isOutdoor = environment === "outdoor";

 return (
    <>
      <color
 attach="background"
 args={[isBright ? "#D8DCE3" : isOutdoor ? "#1E2633" : "#090A0C"]}
 />
      <ambientLight intensity={isBright ? 0.65 : isOutdoor ? 0.5 : 0.25} />
      <directionalLight
 position={[5, 8, 5]}
 intensity={isBright ? 2.1 : isOutdoor ? 2.8 : 1.7}
 castShadow
 shadow-mapSize={[1024, 1024]}
 color={isOutdoor ? "#FFF2DC" : "#FFFFFF"}
 />
      <directionalLight
 position={[-6, 4, -5]}
 intensity={isBright ? 0.8 : 1.1}
 color={isOutdoor ? "#89B6FF" : "#CBD5E1"}
 />
      <Environment resolution={256} frames={1}>
        {isOutdoor ? (
          <>
            <Lightformer form="ring" intensity={2.2} position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={22} color="#B8D4FF" />
            <Lightformer form="circle" intensity={4} position={[12, 6, 8]} scale={5} color="#FFF4D8" />
            <Lightformer form="rect" intensity={0.8} position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[30, 30, 1]} color="#2A3038" />
          </>
        ) : isBright ? (
          <>
            <Lightformer form="rect" intensity={2.5} position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 6, 1]} color="#FFFFFF" />
            <Lightformer form="rect" intensity={1.8} position={[-8, 3, 0]} rotation={[0, Math.PI / 2, 0]} scale={[10, 4, 1]} color="#F1F5F9" />
            <Lightformer form="rect" intensity={1.8} position={[8, 3, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 4, 1]} color="#F1F5F9" />
          </>
        ) : (
          <>
            <Lightformer form="rect" intensity={3.2} position={[0, 6.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 1.8, 1]} color="#FFFFFF" />
            <Lightformer form="rect" intensity={1.9} position={[0, 6.5, 3.8]} rotation={[Math.PI / 2.2, 0, 0]} scale={[8, 0.8, 1]} color="#E2E8F0" />
            <Lightformer form="rect" intensity={1.5} position={[-7, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[8, 1.4, 1]} color="#94A3B8" />
            <Lightformer form="rect" intensity={2.2} position={[7, 2.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[7, 1.2, 1]} color="#F8FAFC" />
            <Lightformer form="rect" intensity={0.7} position={[0, 1.5, -8]} scale={[12, 1.2, 1]} color="#E53935" />
          </>
        )}
      </Environment>
    </>
  );
}

/* Loading Progress Overlay */
function LoadingOverlay() {
 const { active, progress } = useProgress();
 if (!active) return null;
 return (
    <div className="absolute inset-0 z-20 bg-obsidian/85 flex flex-col items-center justify-center gap-3 pointer-events-none">
      <Loader2 className="h-6 w-6 text-crimson animate-spin" />
      <p className="text-xs tracking-[0.2em] text-ink-primary">
 Loading 3D Asset · {Math.round(progress)}%
      </p>
      <div className="w-48 h-1 bg-surface overflow-hidden">
        <div
 className="h-full bg-crimson transition-all"
 style={{ width: `${Math.round(progress)}%` }}
 />
      </div>
    </div>
  );
}

export function VehicleViewer({
 modelUrl,
 paintHex,
 paintFinish,
 wheelFinishHex = "#9EA4AD",
 environment,
 cameraPreset,
 autoRotate = true,
 onModelLoaded,
 onModelError,
}: VehicleViewerProps) {
 const [webglOk, setWebglOk] = useState<boolean | null>(null);
 const controlsRef = useRef<OrbitControlsImpl | null>(null);

 useEffect(() => {
 setWebglOk(isWebGLAvailable());
  }, []);

 if (webglOk === null) {
 return (
      <div className="w-full h-full flex items-center justify-center bg-obsidian text-ink-muted text-xs tracking-[0.2em]">
 Initializing WebGL Viewport...
      </div>
    );
  }

 if (!webglOk) {
 return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-obsidian p-8 text-center">
        <AlertTriangle className="h-8 w-8 text-crimson mb-3" />
        <p className="font-display text-xl text-ink-primary">WebGL Unavailable</p>
        <p className="text-sm text-ink-secondary max-w-md mt-2">
 Your device or browser has WebGL disabled. You can still inspect every vehicle&apos;s high-resolution studio gallery and full specification dossier.
        </p>
      </div>
    );
  }

 return (
    <div className="relative w-full h-full overflow-hidden">
      <LoadingOverlay />
      <ViewerErrorBoundary
 fallbackTitle="3D Asset Failed to Load"
 onError={onModelError}
      >
        <Canvas
 shadows
 dpr={[1, 2]}
 camera={{ position: CAMERA_PRESETS.threeQuarter.position, fov: 36 }}
 gl={{
 antialias: true,
 toneMapping: THREE.ACESFilmicToneMapping,
 toneMappingExposure: environment === "bright-studio" ? 0.92 : 1.05,
          }}
        >
          <StudioLighting environment={environment} />
          <CameraRig preset={cameraPreset} controlsRef={controlsRef} />

          <Suspense fallback={null}>
            {modelUrl ? (
              <LoadedVehicleModel
 url={modelUrl}
 paintHex={paintHex}
 paintFinish={paintFinish}
 wheelFinishHex={wheelFinishHex}
 onModelLoaded={onModelLoaded}
 />
            ) : (
              <CalibrationStudioRig
 paintHex={paintHex}
 paintFinish={paintFinish}
 wheelFinishHex={wheelFinishHex}
 />
            )}
          </Suspense>

          <ContactShadows
 position={[0, 0.002, 0]}
 opacity={environment === "bright-studio" ? 0.45 : 0.65}
 scale={12}
 blur={2.2}
 far={4.5}
 />

          <Grid
 position={[0, 0.001, 0]}
 args={[24, 24]}
 cellSize={0.5}
 cellThickness={0.5}
 cellColor={environment === "bright-studio" ? "#B0B7C3" : "#22262E"}
 sectionSize={2}
 sectionThickness={1}
 sectionColor={environment === "bright-studio" ? "#8E97A6" : "#323742"}
 fadeDistance={16}
 fadeStrength={1.5}
 />

          <OrbitControls
 ref={controlsRef}
 makeDefault
 enableDamping
 dampingFactor={0.06}
 autoRotate={autoRotate}
 autoRotateSpeed={0.65}
 minDistance={2.8}
 maxDistance={12}
 maxPolarAngle={Math.PI / 2 - 0.04}
 />
        </Canvas>
      </ViewerErrorBoundary>
    </div>
  );
}
