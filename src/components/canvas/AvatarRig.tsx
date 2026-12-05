"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function AvatarRig({ modelUrl = "/models/base-avatar.glb" }: { modelUrl?: string }) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const modelGroupRef = useRef<THREE.Group>(null);
  const [poseReady, setPoseReady] = useState(false);

  const headBoneRef = useRef<THREE.Bone | null>(null);
  const neckBoneRef = useRef<THREE.Bone | null>(null);
  const bodyMeshRef = useRef<THREE.SkinnedMesh | null>(null);

  const headRestRot = useRef(new THREE.Euler());
  const neckRestRot = useRef(new THREE.Euler());

  const { scene, animations } = useGLTF(modelUrl);
  const { actions, mixer } = useAnimations(animations, modelGroupRef);

  // Start idle clip and evaluate frame 0 BEFORE first browser paint to prevent T-pose flash
  useLayoutEffect(() => {
    const clipName = animations[0]?.name;
    const action = clipName ? actions[clipName] : null;
    if (action) {
      action.reset().play();
      mixer.update(0.016);
    }

    scene.traverse((child) => {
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

        if (
          mesh.name === "avaturn_body" &&
          (mesh as THREE.SkinnedMesh).morphTargetDictionary
        ) {
          bodyMeshRef.current = mesh as THREE.SkinnedMesh;
        }

        if (mesh.name === "avaturn_glasses_1") {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.transparent = true;
          mat.opacity = 0.22;
          mat.roughness = 0.08;
          mat.metalness = 0.85;
        }
      }
    });

    setPoseReady(true);

    return () => {
      action?.stop();
    };
  }, [actions, animations, mixer, scene, modelUrl]);

  // Smoothly fade out completely by 65% of #hero so below-the-fold cards stay crisp
  useEffect(() => {
    const group = outerGroupRef.current;
    const canvasWrapper = document.getElementById("spatial-canvas-wrapper");
    if (!group || !canvasWrapper) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "65% top",
          scrub: 0.5,
        },
      });

      tl.to(group.position, { y: -1.78, z: -0.35, ease: "power2.inOut" })
        .to(canvasWrapper, { opacity: 0, ease: "power2.inOut" }, "<");
    });

    return () => ctx.revert();
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dampSpeed = Math.min(delta * 6, 1);

    const targetYaw = THREE.MathUtils.clamp(state.pointer.x * 0.45, -0.48, 0.48);
    const targetPitch = THREE.MathUtils.clamp(-state.pointer.y * 0.28, -0.26, 0.28);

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
    <group ref={outerGroupRef} position={[0, -1.62, 0]} visible={poseReady}>
      <group ref={modelGroupRef}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload("/models/base-avatar.glb");