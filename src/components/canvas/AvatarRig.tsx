"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AvatarRigProps {
  modelUrl?: string;
  inspectMode: boolean;
}

export function AvatarRig({
  modelUrl = "/models/base-avatar.glb",
  inspectMode,
}: AvatarRigProps) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const modelGroupRef = useRef<THREE.Group>(null);

  const headBoneRef = useRef<THREE.Bone | null>(null);
  const neckBoneRef = useRef<THREE.Bone | null>(null);
  const bodyMeshRef = useRef<THREE.SkinnedMesh | null>(null);

  // Store rest rotations so cursor tracking offsets from the pose cleanly
  const headRestRot = useRef(new THREE.Euler());
  const neckRestRot = useRef(new THREE.Euler());

  const { scene, animations } = useGLTF(modelUrl);
  const { actions } = useAnimations(animations, modelGroupRef);

  // 1. Traverse scene dynamically (supports seamless base -> final GLB swap)
  useEffect(() => {
    const clipName = animations[0]?.name;
    const action = clipName ? actions[clipName] : null;
    if (action) {
      action.reset().fadeIn(0.4).play();
    }

    scene.traverse((child) => {
      // Locate Head & Neck bones in standard Avaturn armature
      if ((child as THREE.Bone).isBone) {
        const bone = child as THREE.Bone;
        if (bone.name === "Head") {
          headBoneRef.current = bone;
          headRestRot.current.copy(bone.rotation);
        } else if (bone.name === "Neck") {
          neckBoneRef.current = bone;
          neckRestRot.current.copy(bone.rotation);
        }
      }

      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Capture facial morph targets for natural blinking
        if (
          mesh.name === "avaturn_body" &&
          (mesh as THREE.SkinnedMesh).morphTargetDictionary
        ) {
          bodyMeshRef.current = mesh as THREE.SkinnedMesh;
        }

        // Refine eyeglass lens reflections if present
        if (mesh.name === "avaturn_glasses_1") {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.transparent = true;
          mat.opacity = 0.22;
          mat.roughness = 0.08;
          mat.metalness = 0.85;
        }
      }
    });

    return () => {
      action?.fadeOut(0.4);
    };
  }, [actions, animations, scene, modelUrl]);

  // 2. GSAP ScrollTrigger Choreography (disabled while Inspect Mode is active)
  useEffect(() => {
    const group = outerGroupRef.current;
    if (!group) return;

    if (inspectMode) {
      // Smoothly return avatar to center stage for 360° inspection
      gsap.to(group.position, { x: 0, y: -1.35, z: 0, duration: 0.6, ease: "power2.out" });
      gsap.to(group.rotation, { x: 0, y: 0, z: 0, duration: 0.6, ease: "power2.out" });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#portfolio-scroll-root",
          start: "top top",
          end: "bottom bottom",
          scrub: 1.1,
        },
      });

      // Beat 1 -> Timeline section: Shift avatar right, slight 3/4 turn toward timeline cards
      tl.to(group.position, { x: 0.68, y: -1.32, z: 0.15, ease: "power1.inOut" })
        .to(group.rotation, { y: -0.35, ease: "power1.inOut" }, "<")

        // Beat 2 -> Projects section: Shift avatar left, angled toward project showcase
        .to(group.position, { x: -0.68, y: -1.32, z: 0.2, ease: "power1.inOut" })
        .to(group.rotation, { y: 0.38, ease: "power1.inOut" }, "<")

        // Beat 3 -> Contact section: Re-center slightly to the right for final CTA framing
        .to(group.position, { x: 0.45, y: -1.35, z: 0.35, ease: "power1.inOut" })
        .to(group.rotation, { y: -0.2, ease: "power1.inOut" }, "<");
    });

    return () => ctx.revert();
  }, [inspectMode]);

  // 3. Per-Frame Cursor Head/Neck Tracking + Natural Blinking
  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dampSpeed = Math.min(delta * 6, 1);

    // Cursor tracking on Neck & Head bones (yields smoothly in Inspect Mode)
    const targetYaw = inspectMode ? 0 : THREE.MathUtils.clamp(state.pointer.x * 0.42, -0.45, 0.45);
    const targetPitch = inspectMode ? 0 : THREE.MathUtils.clamp(-state.pointer.y * 0.26, -0.25, 0.28);

    if (neckBoneRef.current) {
      neckBoneRef.current.rotation.y = THREE.MathUtils.lerp(
        neckBoneRef.current.rotation.y,
        neckRestRot.current.y + targetYaw * 0.4,
        dampSpeed
      );
      neckBoneRef.current.rotation.x = THREE.MathUtils.lerp(
        neckBoneRef.current.rotation.x,
        neckRestRot.current.x + targetPitch * 0.4,
        dampSpeed
      );
    }

    if (headBoneRef.current) {
      headBoneRef.current.rotation.y = THREE.MathUtils.lerp(
        headBoneRef.current.rotation.y,
        headRestRot.current.y + targetYaw * 0.6,
        dampSpeed
      );
      headBoneRef.current.rotation.x = THREE.MathUtils.lerp(
        headBoneRef.current.rotation.x,
        headRestRot.current.x + targetPitch * 0.6,
        dampSpeed
      );
    }

    // Subtle periodic eye blink (no lip-sync)
    const mesh = bodyMeshRef.current;
    if (mesh?.morphTargetDictionary && mesh.morphTargetInfluences) {
      const dict = mesh.morphTargetDictionary;
      const influences = mesh.morphTargetInfluences;
      const blinkCycle = t % 4.2;
      const blinkVal = blinkCycle > 4.06 ? 1 : 0;

      if (dict["eyeBlinkLeft"] !== undefined) {
        influences[dict["eyeBlinkLeft"]] = THREE.MathUtils.lerp(
          influences[dict["eyeBlinkLeft"]],
          blinkVal,
          0.45
        );
      }
      if (dict["eyeBlinkRight"] !== undefined) {
        influences[dict["eyeBlinkRight"]] = THREE.MathUtils.lerp(
          influences[dict["eyeBlinkRight"]],
          blinkVal,
          0.45
        );
      }
    }
  });

  return (
    <group ref={outerGroupRef} position={[0, -1.35, 0]}>
      <group ref={modelGroupRef}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload("/models/base-avatar.glb");