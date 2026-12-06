"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Environment, Html, useProgress, Sparkles } from "@react-three/drei";
import { AvatarRig } from "./AvatarRig";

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

function VolumetricBacklight() {
  const glowTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(256, 256, 15, 256, 256, 256);
    grad.addColorStop(0, "rgba(139, 92, 246, 0.58)");
    grad.addColorStop(0.45, "rgba(34, 211, 238, 0.24)");
    grad.addColorStop(1, "rgba(6, 6, 9, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    return new THREE.CanvasTexture(canvas);
  }, []);

  if (!glowTexture) return null;

  return (
    <mesh position={[0, 0.08, -0.65]}>
      <planeGeometry args={[2.1, 2.1]} />
      <meshBasicMaterial map={glowTexture} transparent depthWrite={false} />
    </mesh>
  );
}

export function SpatialCanvas({ modelUrl = "/models/base-avatar.glb" }: { modelUrl?: string }) {
  const [eventSource, setEventSource] = useState<HTMLElement | undefined>(undefined);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setEventSource(document.body);
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div
      id="spatial-canvas-wrapper"
      style={
        isMobile
          ? {
              maskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
            }
          : undefined
      }
      className={
        isMobile
          ? "relative w-full h-[350px] pt-16 z-0 overflow-hidden pointer-events-none select-none"
          : "fixed inset-0 z-0 pointer-events-none select-none"
      }
    >
      {eventSource && (
        <Canvas
          shadows
          dpr={[1, 2]}
          eventSource={eventSource}
          className="touch-pan-y"
          gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
          camera={{ position: [0, 0.02, isMobile ? 1.42 : 1.48], fov: 30 }}
        >
          <ambientLight intensity={0.38} />

          <directionalLight
            position={[2.2, 3.6, 3.0]}
            intensity={1.8}
            color="#fff7ed"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0001}
          />

          <directionalLight position={[-2.5, 1.4, 2.0]} intensity={0.68} color="#cbd5e1" />

          {/* Dual Violet & Cyan Shoulder Rim Lights for Silhouette Separation */}
          <spotLight
            position={[-2.1, 2.6, -2.1]}
            intensity={4.2}
            angle={0.55}
            penumbra={1}
            color="#8b5cf6"
          />

          <spotLight
            position={[2.1, 2.4, -2.1]}
            intensity={3.8}
            angle={0.55}
            penumbra={1}
            color="#22d3ee"
          />

          <Environment preset="city" environmentIntensity={0.55} />

          <Suspense fallback={<TelemetryLoader />}>
            <VolumetricBacklight />
            <Sparkles
              count={36}
              scale={[3.2, 2.2, 2.2]}
              size={1.25}
              speed={0.3}
              opacity={0.4}
              color="#a78bfa"
            />
            <AvatarRig modelUrl={modelUrl} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}