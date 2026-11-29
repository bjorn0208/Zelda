// ============================================================
// 3D REAL (aditivo): Three.js renderer. NÃO substitui Canvas2D ainda.
// Honesto: cena básica; não reescreve engine/world/colisão.
// ============================================================
import * as THREE from 'three';
import { WorldData, HeroState, ProgressState } from './types';

export interface Render3DHandle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  heroMesh: THREE.Mesh;
  dispose(): void;
}

const TILE = 1;

export function createRender3D(canvas: HTMLCanvasElement, opts: { width?: number; height?: number } = {}): Render3DHandle {
  const width = opts.width ?? canvas.width ?? 240;
  const height = opts.height ?? canvas.height ?? 160;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(typeof window !== 'undefined' ? window.devicePixelRatio : 1);
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0d0d);
  scene.fog = new THREE.Fog(0x0d0d0d, 10, 60);

  const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
  camera.position.set(7, 10, 12);
  camera.lookAt(7, 0, 5);

  // luzes
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(5, 10, 7);
  scene.add(dir);

  // chão
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 20),
    new THREE.MeshStandardMaterial({ color: 0x2a4a2a })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(7, 0, 5);
  scene.add(ground);

  // herói simples
  const heroMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.2, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x4a8cff })
  );
  heroMesh.position.set(7, 0.6, 5);
  scene.add(heroMesh);

  return {
    renderer,
    scene,
    camera,
    heroMesh,
    dispose() {
      renderer.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    },
  };
}

// sincroniza herói + desenha um frame. NOTA: mundo 3D completo não reescrito.
export function render3DFrame(handle: Render3DHandle, world: WorldData, G: HeroState, _V: ProgressState, t: number): void {
  const { renderer, scene, camera, heroMesh } = handle;

  // herói em coordenadas de tile aproximadas. G.x/y em pixels 16 -> tiles
  const tx = (G.x + 8) / 16;
  const tz = (G.y + 8) / 16;
  heroMesh.position.set(tx, 0.6, tz);
  heroMesh.rotation.y = t * 0.01;

  // câmera segue herói
  camera.position.set(tx + 5, 8, tz + 8);
  camera.lookAt(tx, 0, tz);

  renderer.render(scene, camera);
}
