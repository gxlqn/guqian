"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL = "/models/susu.glb";
const AUTO_ROTATE = { amplitude: 0.22, speed: 0.45 };

declare global {
  interface Window {
    __view?: {
      profile: string;
      motion: string;
      meshes: number;
      height: number;
      polys: number;
      animated: number;
    };
  }
}

/* 风：全身随风摆 + 头发 / 飘带的局部飘动（顶点着色器，模型本身没有骨骼）
 * 坐标约定：几何局部 +Z = 世界向上。 */
const FLOW = [
  { prefix: "Hong_Hair_Inner", amp: 0.8, dep: 1.6, gate: 0.35, speed: 1.15, phase: 0.9 },
  { prefix: "Hong_Hair", amp: 1.0, dep: 2.0, gate: 0.35, speed: 1.0, phase: 0.0 },
  { prefix: "Hong_Band", amp: 1.2, dep: 1.8, gate: 0.5, speed: 1.35, phase: 2.1 },
  { prefix: "Hong_Accessery", amp: 1.6, dep: 2.2, gate: 0.45, speed: 1.2, phase: 3.4 },
  { prefix: "Hong_Cloth", amp: 0, dep: 0, gate: 1, speed: 0.9, phase: 1.3 },
  { prefix: "Hong_Rubbin", amp: 0.8, dep: 0.8, gate: 0.3, speed: 1.1, phase: 0.4 },
];

type Motion = {
  animated: number;
  setEnabled: (v: boolean) => void;
  update: (t: number, dt: number, strength: number) => void;
};

function petalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext("2d")!;
  g.translate(32, 32);
  g.beginPath();
  g.moveTo(0, -25);
  g.bezierCurveTo(19, -25, 23, -3, 12, 12);
  g.bezierCurveTo(6, 20, 2, 22, 0, 25);
  g.bezierCurveTo(-2, 22, -6, 20, -12, 12);
  g.bezierCurveTo(-23, -3, -19, -25, 0, -25);
  const grad = g.createLinearGradient(0, -25, 0, 25);
  grad.addColorStop(0, "#fff2f7");
  grad.addColorStop(0.55, "#ffc2d8");
  grad.addColorStop(1, "#f792b4");
  g.fillStyle = grad;
  g.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWind(scene: THREE.Scene, root: THREE.Object3D, bounds: THREE.Box3): Motion {
  const time = { value: 0 };
  const wind = { value: 1 };
  const groundY = bounds.min.y;
  const invH = 1 / Math.max(1, bounds.max.y - bounds.min.y);
  let animated = 0;

  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.name.startsWith("Hong")) return;

    const flow = FLOW.find((f) => o.name.startsWith(f.prefix));
    let extra = "";
    let cacheKey = o.name;
    if (flow && (flow.amp > 0 || flow.dep > 0)) {
      o.geometry.computeBoundingBox();
      const box = o.geometry.boundingBox!;
      const top = box.max.z;
      const inv = 1 / Math.max(1, box.max.z - box.min.z);
      cacheKey += `-${top.toFixed(2)}-${inv.toFixed(5)}-${flow.amp}-${flow.dep}-${flow.gate}-${flow.speed}-${flow.phase}`;
      extra = [
        `float w = clamp((${top.toFixed(2)} - position.z) * ${inv.toFixed(5)}, 0.0, 1.0);`,
        `float wh = smoothstep(${flow.gate.toFixed(2)}, 1.0, w) * uWind;`,
        `float lt = uTime * ${flow.speed.toFixed(2)} + ${flow.phase.toFixed(2)};`,
        `transformed.x += (sin(lt + position.z * 0.08) + 0.35 * sin(lt * 2.3 + position.z * 0.17)) * ${flow.amp.toFixed(2)} * wh;`,
        `transformed.y += cos(lt * 0.9 + position.z * 0.06) * ${flow.dep.toFixed(2)} * wh;`,
      ].join("\n");
    }

    const source = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.MeshBasicMaterial;
    const material = source.clone();
    // three 默认按 onBeforeCompile 的函数源码做程序缓存键，闭包里的常量不一样必须区分开
    material.customProgramCacheKey = () => cacheKey;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.uniforms.uWind = wind;
      shader.vertexShader = "uniform float uTime;\nuniform float uWind;\n" + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        [
          "#include <begin_vertex>",
          "vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;",
          `float g = clamp((wp.y - ${groundY.toFixed(1)}) * ${invH.toFixed(5)}, 0.0, 1.0);`,
          "float sway = sin(uTime * 0.85 + wp.y * 0.03) + 0.4 * sin(uTime * 1.9 + wp.y * 0.05);",
          `transformed.x += sway * 3.5 * g * g * uWind;`,
          extra,
        ].join("\n"),
      );
    };
    material.needsUpdate = true;
    o.material = material;
    animated++;
  });

  /* 落花瓣 */
  const COUNT = 150;
  const petals = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(3.0, 4.0),
    new THREE.MeshBasicMaterial({
      map: petalTexture(),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    COUNT,
  );
  petals.frustumCulled = false;
  petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(petals);

  const petalGround = bounds.min.y - 2;
  const topY = bounds.max.y + 70;
  const spread = Math.max(bounds.max.y - bounds.min.y, 60) * 0.9;
  const center = bounds.getCenter(new THREE.Vector3());

  type Petal = {
    p: THREE.Vector3;
    vy: number;
    swing: number;
    phase: number;
    spin: THREE.Vector3;
    scale: number;
  };
  const state: Petal[] = [];
  const respawn = (s: Petal, initial: boolean) => {
    s.p.set(
      center.x + (Math.random() * 2 - 1) * spread,
      initial ? petalGround + Math.random() * (topY - petalGround) : topY - Math.random() * 25,
      center.z + (Math.random() * 2 - 1) * spread,
    );
  };

  for (let i = 0; i < COUNT; i++) {
    const s: Petal = {
      p: new THREE.Vector3(),
      vy: 7 + Math.random() * 9,
      swing: 0.6 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      spin: new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1),
      scale: 0.7 + Math.random() * 0.8,
    };
    respawn(s, true);
    state.push(s);
  }

  const dummy = new THREE.Object3D();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();

  let enabled = true;

  return {
    get animated() {
      return animated;
    },
    setEnabled(v) {
      enabled = v;
      petals.visible = v;
      wind.value = v ? 1 : 0;
    },
    update(t, dt, strength) {
      if (!enabled) return;
      wind.value = strength;
      time.value = t;

      for (let i = 0; i < COUNT; i++) {
        const s = state[i];
        s.p.y -= s.vy * (0.65 + 0.35 * wind.value) * dt;
        s.p.x += (Math.sin(t * s.swing + s.phase) * 9 + wind.value * 4) * dt;
        s.p.z += Math.cos(t * s.swing * 0.8 + s.phase) * 7 * dt;
        if (s.p.y < petalGround) respawn(s, false);

        euler.set(
          s.spin.x * t * 1.6 + s.phase,
          s.spin.y * t * 1.2,
          s.spin.z * t * 1.9 + s.phase * 0.5,
        );
        quat.setFromEuler(euler);
        dummy.position.copy(s.p);
        dummy.quaternion.copy(quat);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}

export default function SusuScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const pctRef = useRef<HTMLParagraphElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const errRef = useRef<HTMLParagraphElement>(null);
  const fpsRef = useRef<HTMLParagraphElement>(null);
  const autoRef = useRef<HTMLInputElement>(null);
  const windRef = useRef<HTMLInputElement>(null);
  const wireRef = useRef<HTMLInputElement>(null);
  const decorRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const loading = loadingRef.current;
    const bar = barRef.current;
    const pct = pctRef.current;
    const sub = subRef.current;
    const err = errRef.current;
    const fpsEl = fpsRef.current;
    if (!host || !canvas || !loading || !bar || !pct || !sub || !err || !fpsEl) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 1, 20000);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minPolarAngle = 0.6;
    controls.maxPolarAngle = 1.5;

    const VIEW = { az: 0.5, el: 0.16 };
    let fit = { center: new THREE.Vector3(), dist: 200 };
    const startView = new THREE.Vector3();
    let meshes: THREE.Mesh[] = [];
    const props: THREE.Mesh[] = [];
    let motion: Motion | null = null;
    let cancelled = false;

    const sizeToHost = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    sizeToHost();

    const place = (az: number, el: number) => {
      const d = fit.dist;
      camera.position.set(
        fit.center.x + Math.sin(az) * Math.cos(el) * d,
        fit.center.y + Math.sin(el) * d,
        fit.center.z + Math.cos(az) * Math.cos(el) * d,
      );
      controls.target.copy(fit.center);
      controls.update();
    };

    const frame = (center: THREE.Vector3, size: THREE.Vector3) => {
      const vFov = (camera.fov * Math.PI) / 180;
      const dist = Math.max(
        (size.y * 0.58) / Math.tan(vFov / 2),
        (size.x * 0.58) / Math.tan(vFov / 2) / Math.max(0.001, camera.aspect),
      );
      fit = { center, dist };
      camera.near = Math.max(0.5, size.y / 400);
      camera.far = size.y * 400;
      camera.updateProjectionMatrix();
      controls.minDistance = dist * 0.35;
      controls.maxDistance = dist * 3.2;
      place(VIEW.az, VIEW.el);
      startView.copy(camera.position);
    };

    new GLTFLoader().load(
      encodeURI(MODEL),
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        scene.add(root);

        const box = new THREE.Box3();
        let polys = 0;
        root.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          if (o.name.startsWith("Hong")) box.expandByObject(o);
          else props.push(o);
          o.frustumCulled = false;
          meshes.push(o);
          const index = o.geometry.index;
          polys += (index ? index.count : o.geometry.attributes.position.count) / 3;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if (m instanceof THREE.MeshBasicMaterial && m.map) {
              m.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
            }
          }
        });

        const size = box.getSize(new THREE.Vector3());
        frame(box.getCenter(new THREE.Vector3()), size);

        motion = createWind(scene, root, box);
        motion.setEnabled(windRef.current?.checked ?? true);
        if (wireRef.current?.checked) {
          for (const m of meshes) {
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            for (const mat of mats) (mat as THREE.MeshBasicMaterial).wireframe = true;
          }
        }

        sub.textContent = `${Math.round(polys / 1000)}k 面 · 裙子 / 头发 / 飘带随风`;
        loading.classList.add("done");
        document.documentElement.dataset.sceneReady = "1";
        window.__view = {
          profile: "susu-paper",
          motion: "shader",
          meshes: meshes.length,
          height: +size.y.toFixed(2),
          polys: Math.round(polys),
          animated: motion.animated,
        };
      },
      (e) => {
        if (!e.total) return;
        const p = Math.min(100, Math.round((e.loaded / e.total) * 100));
        bar.style.width = p + "%";
        pct.textContent = p + "%";
      },
      (e) => {
        loading.classList.add("done");
        err.hidden = false;
        err.textContent = "模型加载失败：" + ((e as Error).message || String(e));
      },
    );

    let sway = 0;
    autoRef.current?.addEventListener("change", () => {
      sway = 0;
    });
    wireRef.current?.addEventListener("change", () => {
      const on = wireRef.current?.checked ?? false;
      for (const m of meshes) {
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) (mat as THREE.MeshBasicMaterial).wireframe = on;
      }
    });
    decorRef.current?.addEventListener("change", () => {
      const on = decorRef.current?.checked ?? true;
      for (const m of props) m.visible = on;
    });
    windRef.current?.addEventListener("change", () => {
      motion?.setEnabled(windRef.current?.checked ?? true);
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "r" || e.key === "R") {
        camera.position.copy(startView);
        controls.target.copy(fit.center);
        controls.update();
      }
    };
    window.addEventListener("keydown", onKey);
    const ro = new ResizeObserver(sizeToHost);
    ro.observe(host);

    let last = performance.now();
    let acc = 0;
    let frames = 0;
    let elapsed = 0;

    renderer.setAnimationLoop(() => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      elapsed += dt;

      acc += dt;
      frames++;
      if (acc > 0.5) {
        fpsEl.textContent = Math.round(frames / acc) + " FPS";
        acc = 0;
        frames = 0;
      }

      const strength = 0.72 + 0.28 * Math.sin(elapsed * 0.35) + 0.12 * Math.sin(elapsed * 1.7);
      motion?.update(elapsed, dt, strength);

      if (autoRef.current?.checked) {
        sway += dt;
        const a = VIEW.az + AUTO_ROTATE.amplitude * Math.sin(sway * AUTO_ROTATE.speed);
        const h = Math.hypot(
          camera.position.x - controls.target.x,
          camera.position.z - controls.target.z,
        );
        camera.position.x = controls.target.x + Math.sin(a) * h;
        camera.position.z = controls.target.z + Math.cos(a) * h;
      }

      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      renderer.setAnimationLoop(null);
      controls.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          for (const value of Object.values(m)) {
            if (value instanceof THREE.Texture) value.dispose();
          }
          m.dispose();
        }
      });
      renderer.dispose();
      delete document.documentElement.dataset.sceneReady;
    };
  }, []);

  return (
    <div className="susu" ref={hostRef}>
      <canvas ref={canvasRef} aria-label="涂山苏苏 3D 场景，拖拽旋转、滚轮缩放" />

      <div id="hud">
        <header>
          <p className="eyebrow">three.js · GLB 场景</p>
          <h2>涂山苏苏</h2>
          <p className="sub" ref={subRef}>
            加载中…
          </p>
        </header>

        <div className="toggles">
          <label>
            <input ref={autoRef} type="checkbox" defaultChecked /> 自动旋转
          </label>
          <label>
            <input ref={windRef} type="checkbox" defaultChecked /> 风吹飘动
          </label>
          <label>
            <input ref={wireRef} type="checkbox" /> 线框
          </label>
          <label>
            <input ref={decorRef} type="checkbox" defaultChecked /> 场景装饰
          </label>
        </div>

        <footer>
          <span>拖拽 旋转</span>
          <span>滚轮 缩放</span>
          <span>右键 平移</span>
          <span>R 重置视角</span>
        </footer>
      </div>

      <div id="loading" ref={loadingRef}>
        <div className="bar">
          <i ref={barRef} />
        </div>
        <p ref={pctRef}>0%</p>
      </div>

      <p id="err" ref={errRef} hidden />
      <p id="fps" ref={fpsRef} />
    </div>
  );
}
