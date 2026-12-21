"use client";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type * as ThreeModule from "three";
import type { Mesh, Object3D, Vector3, WebGLRenderer } from "three";
import type { OutlineEffect } from "three/examples/jsm/effects/OutlineEffect.js";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { cn } from "@hacknerd/ui/cn";

type View = "front" | "back";
type Three = typeof ThreeModule;
type GltfLoaderType = typeof GLTFLoader;
type MeshoptDecoderType = typeof MeshoptDecoder;
type OutlineEffectType = typeof OutlineEffect;

import { PART_BY_STRUCTURE } from "@/features/exercises/body-parts";

const SYSTEMS = new Set(["skin", "skeleton", "muscles", "organs", "vessels", "nerves"]);
// Deep/accessory muscles are hidden so the figure reads as a simplified chart.
const HIDDEN_MUSCLES = new Set([
  "diaphragm",
  "pelvic_floor",
  "intercostals_l",
  "intercostals_r",
  "iliopsoas_l",
  "iliopsoas_r",
  "rotator_cuff_l",
  "rotator_cuff_r",
  "shoulder_muscles_l",
  "shoulder_muscles_r",
]);
// Split the skin mesh: the head keeps an opaque cap, the rest becomes a
// translucent veil (flattened at the genital protrusion so nothing shows).
const HEAD_CUTOFF = 1.47;
const MODEL_URL = "/models/anatomy-male.glb";

type BodyMapProps = {
  selected: string[];
  labels: Record<string, string>;
  onToggle: (part: string) => void;
  front: string;
  back: string;
  title: string;
  unavailable: string;
  /** Fill the parent box instead of the compact bordered filter panel. */
  fill?: boolean;
};

/**
 * 3D body map for the body-part filter. It reuses the CC BY 4.0 open-anatomy
 * model from the design-kit showcase in a white clay diagram style: white
 * muscles with thin dark outlines, a 25% translucent skin veil over the body
 * (genital protrusion flattened away) and an opaque head cap; selected or
 * hovered part muscles turn the theme accent.
 */
export function BodyMap({ selected, labels, onToggle, front, back, title, unavailable, fill = false }: BodyMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const paintRef = useRef<() => void>(() => {});
  const [view, setView] = useState<View>("front");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [hovered, setHovered] = useState<string | null>(null);
  const live = useRef({ selected, view, onToggle, onHover: setHovered });

  useEffect(() => {
    live.current = { ...live.current, selected, view, onToggle };
    paintRef.current();
  }, [selected, view, onToggle]);

  useEffect(() => {
    const hostEl = hostRef.current;
    const canvasEl = canvasRef.current;
    if (!hostEl || !canvasEl) return undefined;
    const host: HTMLDivElement = hostEl;
    const canvas: HTMLCanvasElement = canvasEl;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    async function start() {
      let THREE: Three;
      let GLTFLoader: GltfLoaderType;
      let MeshoptDecoder: MeshoptDecoderType;
      let OutlineEffectClass: OutlineEffectType;
      try {
        const [three, loader, decoder, outline] = await Promise.all([
          import("three"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/libs/meshopt_decoder.module.js"),
          import("three/examples/jsm/effects/OutlineEffect.js"),
        ]);
        THREE = three;
        GLTFLoader = loader.GLTFLoader;
        MeshoptDecoder = decoder.MeshoptDecoder;
        OutlineEffectClass = outline.OutlineEffect;
      } catch {
        if (!disposed) setStatus("error");
        return;
      }
      if (disposed) return;
      cleanup = setup(THREE, GLTFLoader, MeshoptDecoder, OutlineEffectClass);
    }

    function setup(THREE: Three, GLTFLoader: GltfLoaderType, MeshoptDecoder: MeshoptDecoderType, OutlineEffectClass: OutlineEffectType): (() => void) | undefined {
      let renderer: WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        setStatus("error");
        return undefined;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const outline = new OutlineEffectClass(renderer, {
        defaultThickness: 0.0015,
        defaultAlpha: 1,
      });

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x999999, 1.35));
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(2.2, 3.4, 3.2);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xffffff, 0.9);
      rim.position.set(-3, 2.2, -2.4);
      scene.add(rim);
      const fill = new THREE.DirectionalLight(0xffffff, 0.65);
      fill.position.set(0, 1.4, 4);
      scene.add(fill);

      const pivot = new THREE.Group();
      scene.add(pivot);
      const model = new THREE.Group();
      pivot.add(model);

      const tokenColor = (name: string, fallback: string) => {
        const value = getComputedStyle(host).getPropertyValue(name).trim();
        return new THREE.Color(/^(#|rgb|hsl)/i.test(value) ? value : fallback);
      };
      const readTone = () => {
        const dark = document.documentElement.dataset.theme === "exercises-session";
        return tokenColor(dark ? "--foreground" : "--raised", dark ? "#f2efe9" : "#f1efeb");
      };
      let accentColor = tokenColor("--chart-1", "#ff5a1f");
      let toneColor = readTone();
      const outlineColor = () => tokenColor("--muted-foreground", "#5f5c57");
      const baseMaterial = new THREE.MeshStandardMaterial({
        color: toneColor,
        roughness: 0.95,
        metalness: 0,
      });
      const hoverMaterial = new THREE.MeshStandardMaterial({
        color: toneColor.clone().lerp(accentColor, 0.45),
        roughness: 0.9,
        metalness: 0,
      });
      const accentMaterial = new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.85,
        metalness: 0,
      });
      const veilMaterial = new THREE.MeshStandardMaterial({
        color: toneColor,
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      });
      const paintOutline = () => {
        const color = outlineColor().toArray();
        for (const material of [baseMaterial, hoverMaterial, accentMaterial]) {
          material.userData.outlineParameters = { color, alpha: 1 };
        }
        veilMaterial.userData.outlineParameters = { color, alpha: 1, visible: false };
      };
      paintOutline();
      const muscles: { mesh: Mesh; part: string | null }[] = [];

      let hoveredPart: string | null = null;
      const paint = () => {
        const selectedParts = new Set(live.current.selected);
        for (const muscle of muscles) {
          const active = muscle.part !== null && selectedParts.has(muscle.part);
          const hot = muscle.part !== null && muscle.part === hoveredPart;
          if (active) muscle.mesh.material = accentMaterial;
          else if (hot) muscle.mesh.material = hoverMaterial;
          else muscle.mesh.material = baseMaterial;
        }
      };
      paintRef.current = paint;

      const refreshTokens = () => {
        accentColor = tokenColor("--chart-1", "#ff5a1f");
        toneColor = readTone();
        baseMaterial.color.copy(toneColor);
        veilMaterial.color.copy(toneColor);
        accentMaterial.color.copy(accentColor);
        hoverMaterial.color.copy(toneColor).lerp(accentColor, 0.45);
        paintOutline();
      };
      const themeObserver = new MutationObserver(refreshTokens);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      // Split the single skin mesh into an opaque head cap and a translucent
      // body veil; the veil's genital protrusion is flattened away.
      const splitSkin = (mesh: Mesh) => {
        const geometry = mesh.geometry;
        const position = geometry.getAttribute("position");
        const normal = geometry.getAttribute("normal");
        const index = geometry.getIndex();
        const vertex = new THREE.Vector3();
        const world = new Float32Array(position.count * 3);
        const above = new Uint8Array(position.count);
        for (let i = 0; i < position.count; i++) {
          vertex.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
          world[i * 3] = vertex.x;
          world[i * 3 + 1] = vertex.y;
          world[i * 3 + 2] = vertex.z;
          above[i] = vertex.y >= HEAD_CUTOFF ? 1 : 0;
        }
        const worldToLocal = mesh.matrixWorld.clone().invert();
        const build = (head: boolean, flatten: boolean) => {
          const kept: number[] = [];
          const triangleCount = index ? index.count / 3 : position.count / 3;
          for (let t = 0; t < triangleCount; t++) {
            const a = index ? index.getX(t * 3) : t * 3;
            const b = index ? index.getX(t * 3 + 1) : t * 3 + 1;
            const c = index ? index.getX(t * 3 + 2) : t * 3 + 2;
            if (Boolean(above[a] && above[b] && above[c]) !== head) continue;
            kept.push(a, b, c);
          }
          if (kept.length === 0) return null;
          const positions = new Float32Array(kept.length * 3);
          const normals = new Float32Array(kept.length * 3);
          kept.forEach((vi, k) => {
            const x = world[vi * 3];
            const y = world[vi * 3 + 1];
            const z = world[vi * 3 + 2];
            if (flatten && Math.abs(x) < 0.055 && y > 0.74 && y < 0.88 && z > 0.055) {
              vertex.set(x, y, 0.055).applyMatrix4(worldToLocal);
              positions[k * 3] = vertex.x;
              positions[k * 3 + 1] = vertex.y;
              positions[k * 3 + 2] = vertex.z;
            } else {
              positions[k * 3] = position.getX(vi);
              positions[k * 3 + 1] = position.getY(vi);
              positions[k * 3 + 2] = position.getZ(vi);
            }
            normals[k * 3] = normal.getX(vi);
            normals[k * 3 + 1] = normal.getY(vi);
            normals[k * 3 + 2] = normal.getZ(vi);
          });
          const out = new THREE.BufferGeometry();
          out.setAttribute("position", new THREE.BufferAttribute(positions, 3));
          out.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
          if (flatten) out.computeVertexNormals();
          return out;
        };
        const parts = { head: build(true, false), body: build(false, true) };
        geometry.dispose();
        return parts;
      };

      const systemOf = (object: Object3D) => {
        let node: Object3D | null = object;
        while (node) {
          if (SYSTEMS.has(node.name)) return node.name;
          node = node.parent;
        }
        return "";
      };
      const partOf = (object: Object3D) => {
        let node: Object3D | null = object;
        while (node) {
          const part = PART_BY_STRUCTURE[node.name];
          if (part) return part;
          node = node.parent;
        }
        return null;
      };
      const vec = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

      const capsule = (from: Vector3, to: Vector3, radius: number) => {
        const direction = to.clone().sub(from);
        const length = Math.max(0.02, direction.length() - radius * 2);
        const mesh = new THREE.Mesh(
          new THREE.CapsuleGeometry(radius, length, 4, 12),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        mesh.position.copy(from).add(to).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction.normalize(),
        );
        return mesh;
      };
      const sphere = (center: Vector3, radius: number) => {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(radius, 12, 10),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        mesh.position.copy(center);
        return mesh;
      };

      // Low-poly invisible proxies for picking, built from the catalog's joint
      // anchors once the model bounds are known.
      const proxies: Mesh[] = [];
      const buildProxies = (offsetX: number, offsetZ: number) => {
        const at = (x: number, y: number, z: number) => vec(x + offsetX, y, z + offsetZ);
        const anchors = {
          shoulderL: at(0.1669, 1.3958, -0.0212),
          shoulderR: at(-0.1648, 1.394, -0.0181),
          elbowL: at(0.2106, 1.1238, -0.0315),
          elbowR: at(-0.2098, 1.1239, -0.0319),
          wristL: at(0.2519, 0.8912, 0.0137),
          wristR: at(-0.2533, 0.8911, 0.014),
          hipL: at(0.0966, 0.8944, -0.024),
          hipR: at(-0.0948, 0.8943, -0.0244),
          kneeL: at(0.0765, 0.4495, -0.025),
          kneeR: at(-0.074, 0.4496, -0.025),
          ankleL: at(0.0877, 0.0658, -0.0368),
          ankleR: at(-0.0867, 0.0658, -0.0374),
        };
        const add = (mesh: Mesh, key: string, region?: string) => {
          mesh.userData.part = key;
          if (region) mesh.userData.region = region;
          model.add(mesh);
          proxies.push(mesh);
        };
        add(sphere(anchors.shoulderL, 0.075), "shoulders");
        add(sphere(anchors.shoulderR, 0.075), "shoulders");
        add(capsule(anchors.shoulderL, anchors.elbowL, 0.055), "upper arms");
        add(capsule(anchors.shoulderR, anchors.elbowR, 0.055), "upper arms");
        add(capsule(anchors.elbowL, anchors.wristL, 0.045), "lower arms");
        add(capsule(anchors.elbowR, anchors.wristR, 0.045), "lower arms");
        add(capsule(anchors.hipL, anchors.kneeL, 0.08), "upper legs");
        add(capsule(anchors.hipR, anchors.kneeR, 0.08), "upper legs");
        add(capsule(anchors.kneeL, anchors.ankleL, 0.055), "lower legs");
        add(capsule(anchors.kneeR, anchors.ankleR, 0.055), "lower legs");
        add(capsule(at(0, 1.42, 0), at(0, 1.53, 0), 0.05), "neck");
        add(capsule(at(0, 0.94, 0), at(0, 1.3, 0), 0.14), "torso", "torso");
      };

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const pick = (event: PointerEvent) => {
        if (proxies.length === 0) return null;
        const rect = canvas.getBoundingClientRect();
        pointer.set(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          -((event.clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(proxies, false)[0];
        if (!hit) return null;
        if (hit.object.userData.region === "torso") {
          const local = model.worldToLocal(hit.point.clone());
          if (local.y > 1.17) return local.z >= 0 ? "chest" : "back";
          return "waist";
        }
        return (hit.object.userData.part as string | undefined) ?? null;
      };

      const setHover = (next: string | null) => {
        if (next === hoveredPart) return;
        hoveredPart = next;
        host.style.cursor = next ? "pointer" : "";
        live.current.onHover?.(next);
        paint();
      };

      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastY = 0;

      const onPointerDown = (event: PointerEvent) => {
        if (event.button !== 0) return;
        setHover(null);
        dragging = true;
        moved = false;
        startX = lastX = event.clientX;
        startY = lastY = event.clientY;
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch {
          // The pointer can disappear between down and capture.
        }
        host.style.cursor = "grabbing";
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!dragging) {
          if (event.pointerType !== "touch") setHover(pick(event));
          return;
        }
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        if (Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY) > 4) moved = true;
        if (!moved) return;
        yaw += dx * 0.009;
        // Touch drags stay horizontal so vertical swipes scroll the page.
        if (event.pointerType !== "touch") pitch = THREE.MathUtils.clamp(pitch + dy * 0.0045, -0.28, 0.28);
        targetYaw = yaw;
      };
      const onPointerUp = (event: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
        host.style.cursor = hoveredPart ? "pointer" : "";
        if (!moved) {
          const hit = pick(event);
          if (hit) live.current.onToggle(hit);
        }
      };
      const onPointerLeave = () => {
        if (!dragging) setHover(null);
      };

      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointercancel", onPointerUp);
      canvas.addEventListener("pointerleave", onPointerLeave);

      let visible = true;
      const visibilityObserver = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "120px" },
      );
      visibilityObserver.observe(host);

      let centerY = 0.9;
      let sizeY = 1.75;
      let sizeX = 0.5;
      let sizeZ = 0.3;
      const fit = () => {
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const distH = (sizeY * 1.04) / (2 * Math.tan(vFov / 2));
        const distW = (Math.max(sizeX, sizeZ) * 1.18) / (2 * Math.tan(vFov / 2) * camera.aspect);
        camera.position.set(0, centerY, Math.max(distH, distW) + sizeZ / 2);
        camera.lookAt(0, centerY, 0);
      };

      const resize = () => {
        const width = host.clientWidth;
        const height = host.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        fit();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      let lastView = live.current.view;
      let yaw = lastView === "back" ? Math.PI : 0;
      let targetYaw = yaw;
      let pitch = 0;
      pivot.rotation.y = yaw;

      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

      let frame = 0;
      const tick = () => {
        frame = requestAnimationFrame(tick);
        const nextView = live.current.view;
        if (nextView !== lastView) {
          lastView = nextView;
          const goal = nextView === "back" ? Math.PI : 0;
          const delta = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw));
          targetYaw = yaw + delta;
        }
        if (!dragging && Math.abs(targetYaw - yaw) > 0.001) {
          yaw += (targetYaw - yaw) * (reduce ? 1 : 0.12);
        }
        pivot.rotation.y = yaw;
        pivot.rotation.x = pitch;
        if (visible) outline.render(scene, camera);
      };
      tick();

      let alive = true;
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      loader.load(
        MODEL_URL,
        (gltf) => {
          if (!alive) {
            gltf.scene.traverse((object) => {
              if (object instanceof THREE.Mesh) object.geometry.dispose();
            });
            return;
          }
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          sizeX = size.x;
          sizeY = size.y;
          sizeZ = size.z;
          centerY = center.y;
          pivot.position.y = centerY;
          model.position.y = -centerY;
          root.position.set(-center.x, 0, -center.z);
          root.updateMatrixWorld(true);

          const veils: { parent: Object3D; mesh: Mesh }[] = [];
          root.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;
            const system = systemOf(object);
            if (system === "skin") {
              const parts = splitSkin(object);
              if (parts.head) object.geometry = parts.head;
              else object.visible = false;
              object.material = baseMaterial;
              if (parts.body) {
                const veil = new THREE.Mesh(parts.body, veilMaterial);
                veil.position.copy(object.position);
                veil.quaternion.copy(object.quaternion);
                veil.scale.copy(object.scale);
                veil.renderOrder = 1;
                veils.push({ parent: object.parent ?? root, mesh: veil });
              }
              return;
            }
            if (system === "muscles") {
              if (HIDDEN_MUSCLES.has(object.name)) {
                object.visible = false;
                return;
              }
              object.material = baseMaterial;
              muscles.push({ mesh: object, part: partOf(object) });
              return;
            }
            object.visible = false;
          });

          for (const { parent, mesh } of veils) parent.add(mesh);
          model.add(root);
          buildProxies(-center.x, -center.z);
          paint();
          fit();
          setStatus("ready");
        },
        undefined,
        () => {
          if (alive) setStatus("error");
        },
      );

      return () => {
        alive = false;
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        visibilityObserver.disconnect();
        themeObserver.disconnect();
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("pointerleave", onPointerLeave);
        model.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) {
            for (const entry of material) entry.dispose();
          } else {
            material.dispose();
          }
        });
        renderer.dispose();
        host.style.cursor = "";
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void start();
      },
      { rootMargin: "200px" },
    );
    observer.observe(host);

    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
      paintRef.current = () => {};
    };
  }, []);

  function moveTip(event: ReactPointerEvent<HTMLDivElement>) {
    const tip = tipRef.current;
    const wrap = wrapRef.current;
    if (!tip || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = Math.min(Math.max(4, event.clientX - rect.left + 14), Math.max(4, rect.width - tip.offsetWidth - 4));
    const y = Math.max(4, event.clientY - rect.top - tip.offsetHeight - 10);
    tip.style.transform = `translate(${x}px, ${y}px)`;
  }

  return (
    <div
      ref={wrapRef}
      onPointerMove={moveTip}
      onPointerLeave={() => setHovered(null)}
      className={cn(
        "relative w-full overflow-hidden",
        fill ? "size-full" : `
          h-[280px] rounded-control border border-border bg-background
        `,
      )}
    >
      <div
        ref={hostRef}
        role="img"
        aria-label={title}
        className="size-full cursor-grab touch-pan-y select-none"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="
          block size-full touch-pan-y
        " />
      </div>
      {status === "loading" ? (
        <div aria-hidden="true" className="
          pointer-events-none absolute inset-0 grid place-items-center
        ">
          <span className="h-36 w-10 animate-pulse rounded-full bg-muted" />
        </div>
      ) : null}
      {status === "error" ? (
        <p
          role="status"
          className="
            pointer-events-none absolute inset-0 grid place-items-center px-4
            text-center text-xs text-muted-foreground
          "
        >
          {unavailable}
        </p>
      ) : null}
      <div className="
        absolute top-2 right-2 flex gap-0.5 rounded-full border border-border
        bg-surface/90 p-0.5 font-mono text-[10px] tracking-wide uppercase
        backdrop-blur-sm
      ">
        {(["front", "back"] as const).map((side) => (
          <button
            key={side}
            type="button"
            aria-pressed={view === side}
            onClick={() => setView(side)}
            className={cn(
              "rounded-full px-2 py-1 transition-colors",
              view === side ? "bg-accent-soft text-accent-ink" : `
                text-muted-foreground
                hover:text-foreground
              `,
            )}
          >
            {side === "front" ? front : back}
          </button>
        ))}
      </div>
      <div
        ref={tipRef}
        aria-hidden="true"
        className={cn(
          `
            pointer-events-none absolute top-0 left-0 z-10 rounded-full border
            border-border bg-surface px-2.5 py-1 text-[11px] font-medium
            whitespace-nowrap text-foreground shadow-sm
          `,
          hovered ? "visible" : "invisible",
        )}
      >
        {hovered ? labels[hovered] ?? hovered : ""}
      </div>
    </div>
  );
}
