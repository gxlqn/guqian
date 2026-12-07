"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Mesh } from "three";

function Knot() {
  const ref = useRef<Mesh>(null);
  const still = useRef(false);

  // 尊重系统的减少动态效果设置
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    still.current = mq.matches;
    const sync = () => (still.current = mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useFrame((state, delta) => {
    const mesh = ref.current;
    if (!mesh || still.current) return;

    mesh.rotation.y += delta * 0.35;
    mesh.rotation.x += delta * 0.11;

    // 轻微跟随指针，让静止时也有反馈
    mesh.position.x += (state.pointer.x * 0.18 - mesh.position.x) * 0.04;
    mesh.position.y += (state.pointer.y * 0.12 - mesh.position.y) * 0.04;
  });

  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[1, 0.32, 220, 32]} />
      <meshStandardMaterial color="#8cb4ff" metalness={0.9} roughness={0.16} />
    </mesh>
  );
}

export default function Scene() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.2], fov: 45 }}>
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <directionalLight position={[-4, -2, -3]} intensity={1} color="#5f7dd6" />
      <Knot />
    </Canvas>
  );
}
