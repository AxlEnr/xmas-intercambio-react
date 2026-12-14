import * as THREE from 'three';
import { CHARACTERS } from './characters';
import { createRenderer } from './createRenderer';
import { GESTURES } from './gestures';
import type { CharacterId, Puppet } from './types';

const BASE_Y = -0.25;

interface Entry {
  id: CharacterId;
  card: HTMLElement;
  stage: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  model: Puppet;
  hover: boolean;
  /** Saludo forzado desde fuera (recorrido de bienvenida). */
  greeting: boolean;
  phase: number;
  /** Último pulso (por ejemplo, una tecla pulsada) y cuántos van; elige la variante de animación. */
  pulseAt: number;
  pulseCount: number;
}

/**
 * Crea un único WebGLRenderer sobre `canvas` y dibuja cada personaje dentro del
 * rectángulo de su `[data-stage]` (viewport + scissor). Devuelve la función de limpieza.
 */
export interface SceneHandle {
  dispose: () => void;
  /** Activa o desactiva el gesto de saludo de un personaje. */
  greet: (id: CharacterId, on: boolean) => void;
  /** Animación corta de reacción (una distinta cada vez), p. ej. al escribir una tecla. */
  pulse: (id: CharacterId) => void;
}

export function initPuppetScene(gallery: HTMLElement, canvas: HTMLCanvasElement): SceneHandle {
  const renderer = createRenderer(canvas);

  const ambient = new THREE.AmbientLight(0xffffff, 2.0);
  const key = new THREE.DirectionalLight(0xffe7c4, 3.1);
  key.position.set(-3, 5, 7);
  const rim = new THREE.DirectionalLight(0x8ac9d8, 1.6);
  rim.position.set(4, 2, -4);

  const entries: Entry[] = [];
  const cleanups: Array<() => void> = [];

  gallery.querySelectorAll<HTMLElement>('[data-character]').forEach((card) => {
    const id = card.dataset.character as CharacterId;
    const stage = card.querySelector<HTMLElement>('[data-stage]');
    const factory = CHARACTERS[id];
    if (!stage || !factory) return;

    const scene = new THREE.Scene();
    scene.add(ambient.clone(), key.clone(), rim.clone());
    const model = factory();
    model.root.scale.setScalar(0.94);
    model.root.position.y = BASE_Y;
    scene.add(model.root);

    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
    camera.position.set(0, 1.35, 7.5);
    camera.lookAt(0, 1.15, 0);

    const entry: Entry = {
      id,
      card,
      stage,
      scene,
      camera,
      model,
      hover: false,
      greeting: false,
      pulseAt: -10,
      pulseCount: 0,
      phase: Math.random() * 6.28,
    };
    entries.push(entry);

    const on = () => (entry.hover = true);
    const off = () => (entry.hover = false);
    let touchTimer: number | undefined;
    const touch = () => {
      entry.hover = true;
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(off, 1100);
    };
    card.addEventListener('pointerenter', on);
    card.addEventListener('pointerleave', off);
    card.addEventListener('touchstart', touch, { passive: true });
    cleanups.push(() => {
      window.clearTimeout(touchTimer);
      card.removeEventListener('pointerenter', on);
      card.removeEventListener('pointerleave', off);
      card.removeEventListener('touchstart', touch);
    });
  });

  // Mantiene el buffer de dibujo sincronizado con el tamaño real de la galería.
  // El canvas es fijo y ocupa todo el viewport: así escala con cualquier cantidad de tarjetas.
  const resize = () => renderer.setSize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight), false);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  window.addEventListener('resize', resize);
  resize();

  const lerp = THREE.MathUtils.lerp;
  const clock = new THREE.Clock();
  let frame = 0;

  function animatePuppet(p: Entry, t: number) {
    const m = p.model;
    const hover = p.hover || p.greeting;
    const g = GESTURES[p.id];

    m.root.position.y = BASE_Y + Math.sin(t * 2.1 + p.phase) * 0.018 + (hover ? 0.035 * Math.sin(t * 8) : 0);
    m.root.rotation.y = lerp(m.root.rotation.y, hover ? Math.sin(t * 3) * 0.13 : 0, 0.09);
    m.head.rotation.z = lerp(m.head.rotation.z, hover ? (p.id === 'nick' ? 0.12 : -0.08) : 0, 0.12);
    m.head.rotation.x = lerp(m.head.rotation.x, hover ? -0.08 : 0, 0.1);

    const pose = (hover ? g.hover : g.rest) ?? [-0.12, 0.12];
    m.arms.forEach((arm, i) => {
      const wave = hover && g.wave ? Math.sin(t * (g.speed ?? 0)) * g.wave[i] : 0;
      arm.rotation.z = lerp(arm.rotation.z, pose[i] + wave + Math.sin(t * 3 + i) * 0.025, g.lerp ?? 0.13);
    });

    if (m.jaw) m.jaw.rotation.x = lerp(m.jaw.rotation.x, hover ? 0.1 + Math.abs(Math.sin(t * 7)) * 0.32 : 0.04, 0.25);
    if (p.id === 'ginger' && hover) m.root.position.y += Math.abs(Math.sin(t * 7)) * 0.18;
    if (p.id === 'elf' && hover) m.body.rotation.z = Math.sin(t * 7) * 0.09;
    else m.body.rotation.z = lerp(m.body.rotation.z, 0, 0.1);
    if (p.id === 'reindeer') m.head.rotation.z += Math.sin(t * 4) * 0.025 * (hover ? 2 : 1);
    if (p.id === 'nick' && hover) m.head.rotation.y = Math.sin(t * 4) * 0.08;
    if (p.id === 'goku' && hover) m.root.rotation.z = Math.sin(t * 5) * 0.035;
  }

  const PULSE_S = 0.55;
  /** Aplica la reacción al pulso solo durante el render y devuelve cómo restaurar el estado. */
  function applyPulse(p: Entry, t: number): () => void {
    const u = (t - p.pulseAt) / PULSE_S;
    if (p.pulseCount === 0 || u < 0 || u >= 1) return () => {};
    const m = p.model;
    const bump = Math.sin(Math.PI * u);
    const dir = p.pulseCount % 2 === 0 ? -1 : 1;
    const saved = {
      y: m.root.position.y,
      ry: m.root.rotation.y,
      scale: m.root.scale.clone(),
      hz: m.head.rotation.z,
      hx: m.head.rotation.x,
      a0: m.arms[0].rotation.z,
      a1: m.arms[1].rotation.z,
    };
    switch (p.pulseCount % 4) {
      case 0: // salto con los brazos abiertos
        m.root.position.y += 0.24 * bump;
        m.arms[0].rotation.z -= 0.9 * bump;
        m.arms[1].rotation.z += 0.9 * bump;
        break;
      case 1: // inclina la cabeza y levanta un brazo, alternando de lado
        m.head.rotation.z += dir * 0.32 * bump;
        m.head.rotation.x += 0.15 * bump;
        m.arms[dir > 0 ? 1 : 0].rotation.z += dir * 1.7 * bump;
        break;
      case 2: // aplastar y estirar
        m.root.scale.set(
          saved.scale.x * (1 - 0.07 * bump),
          saved.scale.y * (1 + 0.13 * bump),
          saved.scale.z * (1 - 0.07 * bump),
        );
        break;
      default: // giro completo
        m.root.rotation.y += u * u * (3 - 2 * u) * Math.PI * 2;
    }
    return () => {
      m.root.position.y = saved.y;
      m.root.rotation.y = saved.ry;
      m.root.scale.copy(saved.scale);
      m.head.rotation.z = saved.hz;
      m.head.rotation.x = saved.hx;
      m.arms[0].rotation.z = saved.a0;
      m.arms[1].rotation.z = saved.a1;
    };
  }

  function animate() {
    frame = requestAnimationFrame(animate);
    try {
      draw();
    } catch (e) {
      // Un fallo de dibujo (p. ej. contexto perdido en iPhone) no debe repetirse 60 veces por segundo ni tumbar la página.
      cancelAnimationFrame(frame);
      console.error('Se detuvo la animación de los personajes:', e);
    }
  }

  function draw() {
    const t = clock.getElapsedTime();
    const canvasRect = canvas.getBoundingClientRect();

    renderer.setScissorTest(false);
    renderer.clear(true, true, true);
    renderer.setScissorTest(true);

    for (const p of entries) {
      const r = p.stage.getBoundingClientRect();
      const x = Math.round(r.left - canvasRect.left);
      const y = Math.round(canvasRect.height - (r.top - canvasRect.top + r.height));
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (w <= 0 || h <= 0) continue;
      // Fuera de pantalla no se dibuja (con muchos participantes ahorra muchísimo).
      if (r.bottom < 0 || r.top > canvasRect.height || r.right < 0 || r.left > canvasRect.width) continue;

      p.camera.aspect = r.width / r.height;
      p.camera.updateProjectionMatrix();
      renderer.setViewport(x, y, w, h);
      renderer.setScissor(x, y, w, h);
      animatePuppet(p, t);
      const restore = applyPulse(p, t);
      renderer.render(p.scene, p.camera);
      restore();
    }
    renderer.setScissorTest(false);
  }
  animate();

  const dispose = () => {
    cleanups.forEach((fn) => fn());
    window.removeEventListener('resize', resize);
    resizeObserver.disconnect();
    cancelAnimationFrame(frame);
    // renderer.dispose() no libera la geometría de las escenas: sin esto, cada cambio de lista deja memoria de GPU ocupada
    // y Safari en iPhone termina cerrando la página.
    for (const e of entries) {
      e.scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
      });
    }
    // No llamar a forceContextLoss(): React StrictMode vuelve a montar el efecto sobre
    // el mismo <canvas> y getContext() devolvería un contexto ya perdido (sin render).
    renderer.dispose();
    // Solo se libera el contexto si el canvas ya salió del DOM (si no, StrictMode lo reutiliza).
    if (!canvas.isConnected) renderer.forceContextLoss();
  };

  const greet = (id: CharacterId, on: boolean) => {
    for (const e of entries) if (e.id === id) e.greeting = on;
  };

  const pulse = (id: CharacterId) => {
    for (const e of entries) {
      if (e.id !== id) continue;
      e.pulseAt = clock.getElapsedTime();
      e.pulseCount += 1;
    }
  };

  return { dispose, greet, pulse };
}
