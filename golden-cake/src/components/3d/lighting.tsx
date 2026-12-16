"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Éclairage chaleureux et peu coûteux :
 * - environnement procédural (Lightformers, calculé une seule fois, sans fichier HDR externe)
 *   pour les reflets dorés ;
 * - lumière ambiante + hémisphérique + soleil doux + 3 points chauds intérieurs.
 */
export function Lighting({ lowPower }: { lowPower: boolean }) {
  return (
    <>
      <ambientLight intensity={0.45} color="#FFF5E9" />
      <hemisphereLight args={["#FFFEFA", "#E8D9C5", 0.75]} />
      <directionalLight position={[6, 11, 9]} intensity={1.6} color="#FFF3E0" />
      <pointLight position={[0, 3.9, -5.6]} intensity={9} distance={11} decay={1.6} color="#FFE2B3" />
      <pointLight position={[-5.6, 3.6, -6.2]} intensity={6} distance={9} decay={1.6} color="#FFE9CC" />
      <pointLight position={[5.6, 3.6, -6.2]} intensity={6} distance={9} decay={1.6} color="#FFE9CC" />

      <Environment resolution={lowPower ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#FFF5E9" position={[0, 6, -6]} rotation-x={Math.PI / 2} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#E8BFC8" position={[-9, 2, -6]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#D5B47A" position={[9, 2, -6]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#FFE2B3" position={[0, 4, 4]} scale={3} />
      </Environment>
    </>
  );
}
