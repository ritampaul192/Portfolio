"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Html,
  useProgress,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import { AvatarRig } from "./AvatarRig";

const DEFAULT_CAM_POS = new THREE.Vector3(0, 0.32, 2.35);
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0.22, 0);

function TelemetryLoader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="glass-panel px-4 py-2 rounded-full font-mono text-[11px] tracking-[0.2em] uppercase text-accent">
        INITIALIZING RIG // {progress.toFixed(0)}%
      </div>
    </Html>
  );
}

function CameraController({ inspectMode }: { inspectMode: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  // Smoothly return camera to default hero framing when exiting Inspect Mode
  useEffect(() => {
    if (!inspectMode && controlsRef.current) {
      gsap.to(camera.position, {
        x: DEFAULT_CAM_POS.x,
        y: DEFAULT_CAM_POS.y,
        z: DEFAULT_CAM_POS.z,
        duration: 0.75,
        ease: "power3.out",
      });
      gsap.to(controlsRef.current.target, {
        x: DEFAULT_CAM_TARGET.x,
        y: DEFAULT_CAM_TARGET.y,
        z: DEFAULT_CAM_TARGET.z,
        duration: 0.75,
        ease: "power3.out",
        onUpdate: () => controlsRef.current?.update(),
      });
    }
  }, [inspectMode, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={inspectMode}
      target={[DEFAULT_CAM_TARGET.x, DEFAULT_CAM_TARGET.y, DEFAULT_CAM_TARGET.z]}
      enablePan={false}
      enableZoom={true}
      minDistance={1.15}
      maxDistance={3.4}
      minPolarAngle={Math.PI / 3.4}
      maxPolarAngle={Math.PI / 1.85}
      enableDamping
      dampingFactor={0.05}
    />
  );
}

interface SpatialCanvasProps {
  modelUrl?: string;
  inspectMode: boolean;
}

export function SpatialCanvas({
  modelUrl = "/models/base-avatar.glb",
  inspectMode,
}: SpatialCanvasProps) {
  const [eventSource, setEventSource] = useState<HTMLElement | undefined>(undefined);

  useEffect(() => {
    setEventSource(document.body);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-0 transition-opacity duration-500 ${
        inspectMode ? "pointer-events-auto cursor-grab active:cursor-grabbing" : "pointer-events-none"
      }`}
    >
      {eventSource && (
        <Canvas
          shadows
          dpr={[1, 2]}
          eventSource={eventSource}
          gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
          camera={{
            position: [DEFAULT_CAM_POS.x, DEFAULT_CAM_POS.y, DEFAULT_CAM_POS.z],
            fov: 34,
          }}
        >
          {/* Studio Three-Point Lighting Rig */}
          {/* 1. Soft Ambient Base */}
          <ambientLight intensity={0.35} />

          {/* 2. Warm Key Light (sculpts facial contours & blue suit fabric) */}
          <directionalLight
            position={[2.4, 3.8, 3.2]}
            intensity={1.75}
            color="#fff7ed"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0001}
          />

          {/* 3. Cool Fill Light (softens shadows on opposite side) */}
          <directionalLight position={[-2.8, 1.5, 2.0]} intensity={0.65} color="#cbd5e1" />

          {/* 4. High-Contrast Electric Cyan Rim Light (separates silhouette from #09090B) */}
          <spotLight
            position={[-2.2, 3.2, -2.4]}
            intensity={3.2}
            angle={0.55}
            penumbra={1}
            color="#22d3ee"
          />

          {/* Subtle secondary violet rim accent from opposite rear angle */}
          <spotLight
            position={[2.4, 2.6, -2.5]}
            intensity={1.5}
            angle={0.5}
            penumbra={1}
            color="#8b5cf6"
          />

          {/* HDRI Reflections for Eyeglass Lenses & Suit Speculars */}
          <Environment preset="city" environmentIntensity={0.55} />

          <Suspense fallback={<TelemetryLoader />}>
            <AvatarRig modelUrl={modelUrl} inspectMode={inspectMode} />
            <ContactShadows
              position={[0, -1.35, 0]}
              opacity={0.6}
              scale={5.5}
              blur={2.5}
              far={2.8}
              color="#000000"
            />
          </Suspense>

          <CameraController inspectMode={inspectMode} />
        </Canvas>
      )}
    </div>
  );
}