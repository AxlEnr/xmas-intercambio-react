import * as THREE from 'three';
import { CHARACTERS } from './characters';
import { createRenderer } from './createRenderer';
import type { CharacterId, Puppet } from './types';

/** Distancia entre personajes vecinos: sus manos se tocan justo en medio. */
const SPACING = 2.3;
const ARM_ANGLE = 1.35;
const FLOOR_Y = -0.56;

/**
 * Todos los personajes agarrados de la mano formando una rueda que gira (la "ronda").
 * Devuelve la función de limpieza.
 */
export function initRingScene(canvas: HTMLCanvasElement, ids: CharacterId[]): () => void {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 2.0));
  const key = new THREE.DirectionalLight(0xffe7c4, 3.1);
  key.position.set(-3, 8, 7);
  const rim = new THREE.DirectionalLight(0x8ac9d8, 1.6);
  rim.position.set(4, 3, -4);
  scene.add(key, rim);

  const n = Math.max(1, ids.length);
  const R = n === 1 ? 0 : Math.max(1.5, SPACING / (2 * Math.sin(Math.PI / n)));

  // colina de nieve bajo la rueda
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(R + 2.4, 64),
    new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y;
  scene.add(floor);

  const ring = new THREE.Group();
  scene.add(ring);
  const models: Puppet[] = ids.map((id, i) => {
    const m = CHARACTERS[id]();
    const th = (i / n) * Math.PI * 2;
    m.root.position.set(Math.sin(th) * R, 0, Math.cos(th) * R);
    m.root.rotation.y = th + Math.PI; // mirando al centro
    m.arms[0].rotation.z = -ARM_ANGLE;
    m.arms[1].rotation.z = ARM_ANGLE;
    ring.add(m.root);
    return m;
  });

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  const fit = () => {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Que la rueda entera quepa a lo ancho (en un celular vertical la rueda queda más pequeña).
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max((R + 2.2) / (t * camera.aspect), (R * 0.6 + 4.5) / t);
    camera.position.set(0, dist * 0.42, dist * 0.9);
    camera.lookAt(0, 0.6, 0);
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(fit);
  resizeObserver.observe(canvas);
  fit();

  const clock = new THREE.Clock();
  let angle = 0;
  let frame = 0;
  const animate = () => {
    frame = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    angle += THREE.MathUtils.lerp(0.35, 1.1, Math.min(1, t / 6)) * dt; // la ronda se va acelerando
    ring.rotation.y = angle;
    models.forEach((m, i) => {
      m.root.position.y = Math.abs(Math.sin(t * 5 + i * 0.7)) * 0.1;
      m.head.rotation.z = Math.sin(t * 3 + i) * 0.08;
      m.arms[0].rotation.z = -ARM_ANGLE + Math.sin(t * 5 + i * 0.7) * 0.06;
      m.arms[1].rotation.z = ARM_ANGLE - Math.sin(t * 5 + i * 0.7) * 0.06;
    });
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    renderer.dispose();
    if (!canvas.isConnected) renderer.forceContextLoss();
  };
}
