"use client";

import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useShopStore } from "@/features/shop-3d/store";
import { prefersReducedMotion } from "@/features/shop-3d/webgl";
import { zoneFromView, zones, type Vec3 } from "@/features/shop-3d/zones";

const { ACTION } = CameraControlsImpl;

/** Zone dans laquelle la cible de la caméra peut se déplacer. */
const BOUNDARY = new THREE.Box3(new THREE.Vector3(-7.2, 0.3, -11.2), new THREE.Vector3(7.2, 3.4, 15));
const INTRO_START: Vec3 = [0, 4.2, 24];
const WALK_SPEED = 3.2; // m/s

const MOVE_KEYS: Record<string, [forward: number, right: number]> = {
  KeyW: [1, 0],
  KeyZ: [1, 0],
  ArrowUp: [1, 0],
  KeyS: [-1, 0],
  ArrowDown: [-1, 0],
  KeyA: [0, -1],
  KeyQ: [0, -1],
  ArrowLeft: [0, -1],
  KeyD: [0, 1],
  ArrowRight: [0, 1],
};

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

export function CameraRig() {
  const controls = useRef<CameraControlsImpl>(null);
  const pressed = useRef(new Set<string>());
  const tmpPos = useRef(new THREE.Vector3());
  const tmpTarget = useRef(new THREE.Vector3());
  const zoneTimer = useRef(0);

  const cameraRequest = useShopStore((s) => s.cameraRequest);
  const walkRequest = useShopStore((s) => s.walkRequest);
  const sceneReady = useShopStore((s) => s.sceneReady);

  // Configuration initiale : boutons souris, gestes tactiles, limites.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.mouseButtons.left = ACTION.ROTATE;
    c.mouseButtons.right = ACTION.TRUCK;
    c.mouseButtons.middle = ACTION.DOLLY;
    c.mouseButtons.wheel = ACTION.DOLLY;
    c.touches.one = ACTION.TOUCH_ROTATE;
    c.touches.two = ACTION.TOUCH_DOLLY_TRUCK;
    c.touches.three = ACTION.TOUCH_TRUCK;
    c.minDistance = 0.6;
    c.maxDistance = zones.exterieur.maxDistance;
    c.minPolarAngle = Math.PI * 0.18;
    c.maxPolarAngle = Math.PI * 0.56;
    c.smoothTime = 0.55;
    c.draggingSmoothTime = 0.12;
    c.azimuthRotateSpeed = 0.6;
    c.polarRotateSpeed = 0.6;
    c.dollySpeed = 0.6;
    c.dollyToCursor = true;
    c.setBoundary(BOUNDARY);
    c.boundaryFriction = 0.2;
    const [px, py, pz] = INTRO_START;
    const [tx, ty, tz] = zones.exterieur.target;
    void c.setLookAt(px, py, pz, tx, ty, tz, false);
  }, []);

  // Demandes de déplacement (espaces, produits). Ignorées tant que la scène n'est pas prête,
  // sauf la toute première (vol d'introduction vers l'extérieur).
  useEffect(() => {
    const c = controls.current;
    if (!c || !sceneReady) return;
    const animate = !prefersReducedMotion();
    c.maxDistance = Math.max(c.distance, cameraRequest.maxDistance, 2);
    const [px, py, pz] = cameraRequest.camera;
    const [tx, ty, tz] = cameraRequest.target;
    void c.setLookAt(px, py, pz, tx, ty, tz, animate).then(() => {
      if (controls.current) controls.current.maxDistance = cameraRequest.maxDistance;
    });
  }, [cameraRequest, sceneReady]);

  // Clic au sol : on déplace le point visé, la caméra suit en gardant son angle.
  useEffect(() => {
    const c = controls.current;
    if (!c || !walkRequest) return;
    const target = c.getTarget(tmpTarget.current);
    void c.moveTo(walkRequest.x, target.y, walkRequest.z, !prefersReducedMotion());
  }, [walkRequest]);

  // Clavier : ZQSD / WASD / flèches.
  useEffect(() => {
    const keys = pressed.current;
    const down = (e: KeyboardEvent) => {
      if (!(e.code in MOVE_KEYS) || isTyping(e.target) || useShopStore.getState().selectedSlug) return;
      e.preventDefault();
      keys.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const clear = () => keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;

    if (pressed.current.size > 0) {
      let f = 0;
      let r = 0;
      for (const code of pressed.current) {
        const [kf, kr] = MOVE_KEYS[code];
        f += kf;
        r += kr;
      }
      const step = WALK_SPEED * Math.min(delta, 0.05);
      if (f) void c.forward(f * step, false);
      if (r) void c.truck(r * step, 0, false);
      if (!useShopStore.getState().entered) useShopStore.setState({ entered: true });
    }

    // « Vous êtes ici » (mis à jour ~3 fois par seconde)
    zoneTimer.current += delta;
    if (zoneTimer.current > 0.3) {
      zoneTimer.current = 0;
      const p = c.getPosition(tmpPos.current);
      const t = c.getTarget(tmpTarget.current);
      useShopStore.getState().setCurrentZone(zoneFromView([p.x, p.y, p.z], [t.x, t.y, t.z]));
    }
  });

  return <CameraControls ref={controls} makeDefault />;
}
