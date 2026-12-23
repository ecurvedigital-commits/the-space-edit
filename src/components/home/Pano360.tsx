"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";

export type PanoHotspot = { yaw: number; pitch: number; to: string; label: string };

/**
 * 360° panorama viewer (equirectangular, 2:1 image).
 * Drag / swipe to look around, wheel / pinch to zoom, optional phone tilt,
 * and gold hotspots that walk to the next room.
 */
export default function Pano360({
  src,
  hotspots,
  startYaw = 0,
  onWalk,
  label,
}: {
  src: string;
  hotspots: PanoHotspot[];
  startYaw?: number;
  onWalk: (to: string, h: PanoHotspot) => void;
  label: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);
  const view = useRef({ lon: startYaw, lat: 0, fov: 75, targetFov: 75, auto: true });
  const [ready, setReady] = useState(false);
  const [gyro, setGyro] = useState(false);
  const canTilt = useSyncExternalStore(
    () => () => {},
    () => "DeviceOrientationEvent" in window && window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );
  const walkRef = useRef(onWalk);
  useEffect(() => {
    walkRef.current = onWalk;
  }, [onWalk]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const v = view.current;
    v.lon = startYaw;
    v.lat = 0;
    v.fov = v.targetFov = 75;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1100);
    const geo = new THREE.SphereGeometry(500, 72, 48);
    geo.scale(-1, 1, 1); // look at the inside
    const mat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let disposed = false;
    new THREE.TextureLoader().load(src, (tex) => {
      if (disposed) return tex.dispose();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      mat.map = tex;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
      setReady(true);
    });

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // ── input ──
    const pointers = new Map<number, { x: number; y: number }>();
    let start = { x: 0, y: 0, lon: 0, lat: 0, dist: 0, fov: 75 };
    let idleTimer = 0;
    const stopAuto = () => {
      v.auto = false;
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => (v.auto = true), 6000);
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      renderer.domElement.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = [...pointers.values()];
      start = {
        x: e.clientX,
        y: e.clientY,
        lon: v.lon,
        lat: v.lat,
        dist: p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0,
        fov: v.targetFov,
      };
      renderer.domElement.style.cursor = "grabbing";
      stopAuto();
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = [...pointers.values()];
      if (p.length === 2 && start.dist) {
        const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        v.targetFov = THREE.MathUtils.clamp(start.fov * (start.dist / d), 35, 95);
        return;
      }
      const k = (v.fov / 75) * 0.12;
      v.lon = start.lon - (e.clientX - start.x) * k;
      v.lat = THREE.MathUtils.clamp(start.lat + (e.clientY - start.y) * k, -80, 80);
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size === 0) renderer.domElement.style.cursor = "grab";
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      v.targetFov = THREE.MathUtils.clamp(v.targetFov + e.deltaY * 0.04, 35, 95);
      stopAuto();
    };
    const onKey = (e: KeyboardEvent) => {
      const step = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (!step) return;
      e.preventDefault();
      v.lon += step[0];
      v.lat = THREE.MathUtils.clamp(v.lat + step[1], -80, 80);
      stopAuto();
    };
    const c = renderer.domElement;
    c.addEventListener("pointerdown", onDown);
    c.addEventListener("pointermove", onMove);
    c.addEventListener("pointerup", onUp);
    c.addEventListener("pointercancel", onUp);
    c.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("keydown", onKey);

    // phone tilt
    let orient: { alpha: number; beta: number } | null = null;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.alpha == null || e.beta == null) return;
      if (!orient) orient = { alpha: e.alpha, beta: e.beta };
      v.lon = startYaw - (e.alpha - orient.alpha);
      v.lat = THREE.MathUtils.clamp(e.beta - 90, -80, 80);
    };
    const gyroOn = () => window.addEventListener("deviceorientation", onOrient);
    el.addEventListener("pano:gyro", gyroOn);

    // ── render loop ──
    const vec = new THREE.Vector3();
    const spot = new THREE.Vector3();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (v.auto) v.lon += 0.025;
      v.fov += (v.targetFov - v.fov) * 0.12;
      camera.fov = v.fov;
      camera.updateProjectionMatrix();
      const phi = THREE.MathUtils.degToRad(90 - v.lat);
      const theta = THREE.MathUtils.degToRad(v.lon);
      vec.setFromSphericalCoords(1, phi, theta);
      camera.lookAt(vec);
      renderer.render(scene, camera);
      // place hotspot buttons over the panorama
      const w = el.clientWidth;
      const h = el.clientHeight;
      hotspots.forEach((hs, i) => {
        const b = spots.current[i];
        if (!b) return;
        spot.setFromSphericalCoords(400, THREE.MathUtils.degToRad(90 - hs.pitch), THREE.MathUtils.degToRad(hs.yaw)).project(camera);
        const behind = spot.z > 1;
        b.style.transform = `translate(${((spot.x + 1) / 2) * w}px, ${((1 - spot.y) / 2) * h}px) translate(-50%, -50%)`;
        b.style.opacity = behind ? "0" : "1";
        b.style.pointerEvents = behind ? "none" : "auto";
      });
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(idleTimer);
      c.removeEventListener("pointerdown", onDown);
      c.removeEventListener("pointermove", onMove);
      c.removeEventListener("pointerup", onUp);
      c.removeEventListener("pointercancel", onUp);
      c.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("pano:gyro", gyroOn);
      window.removeEventListener("deviceorientation", onOrient);
      mat.map?.dispose();
      mat.dispose();
      geo.dispose();
      renderer.dispose();
      c.remove();
    };
  }, [src, hotspots, startYaw]);

  const enableGyro = async () => {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof D.requestPermission === "function" && (await D.requestPermission()) !== "granted") return;
    host.current?.dispatchEvent(new Event("pano:gyro"));
    setGyro(true);
  };

  return (
    <div ref={host} tabIndex={0} role="application" aria-label={`${label}, 360° view. Drag or use the arrow keys to look around.`} className="absolute inset-0 outline-none">
      <div className={`pointer-events-none absolute inset-0 z-[1] bg-black transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`} />
      {hotspots.map((h, i) => (
        <button
          key={h.to + i}
          ref={(b) => {
            spots.current[i] = b;
          }}
          type="button"
          onClick={() => walkRef.current(h.to, h)}
          className="group absolute left-0 top-0 z-10 transition-opacity duration-300"
          aria-label={`Walk to: ${h.label}`}
        >
          <span className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-gold/30 [animation-duration:2.4s]" />
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-ink/55 text-gold backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </span>
          <span className="eyebrow pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap bg-ink/75 px-3 py-1.5 text-[0.58rem] text-gold-soft backdrop-blur">
            {h.label}
          </span>
        </button>
      ))}
      <span className="eyebrow pointer-events-none absolute left-1/2 top-[22%] z-10 -translate-x-1/2 border border-gold/40 bg-ink/50 px-3 py-1.5 text-[0.58rem] text-gold-soft backdrop-blur">
        360° · drag to look around
      </span>
      {!gyro && canTilt && (
        <button type="button" onClick={enableGyro} className="eyebrow absolute right-5 top-40 z-10 border border-line bg-ink/50 px-3 py-2 text-[0.58rem] text-fg backdrop-blur md:hidden">
          Use phone tilt
        </button>
      )}
    </div>
  );
}
