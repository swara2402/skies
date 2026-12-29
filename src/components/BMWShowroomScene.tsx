import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function BMWShowroomScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.65;
    renderer.setClearColor(0x050812, 1);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050812);
    const camera = new THREE.PerspectiveCamera(34, (host.clientWidth || window.innerWidth) / Math.max(1, host.clientHeight || window.innerHeight), 0.1, 100);
    camera.position.set(0, 3.0, -14.0);
    camera.lookAt(0, 1.05, 0);
    scene.add(new THREE.HemisphereLight(0xe4edff, 0x303744, 2.5));
    const key = new THREE.DirectionalLight(0xf4f7ff, 5.0);
    key.position.set(5, 9, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb4c9ee, 3.8);
    rim.position.set(-7, 4, -5);
    scene.add(rim);
    const warm = new THREE.DirectionalLight(0xffe5ce, 1.5);
    warm.position.set(-4, 2, 8);
    scene.add(warm);
    const frontFill = new THREE.DirectionalLight(0xd7e3ff, 3.2);
    frontFill.position.set(-3, 4, -10);
    scene.add(frontFill);

    let disposed = false;
    let model: THREE.Group | null = null;
    let animation = 0;
    const loader = new GLTFLoader();
    fetch(`${import.meta.env.BASE_URL}models/bmw_g90_m5_matte_black.glb.gz`)
      .then((response) => {
        if (!response.ok) throw new Error(`BMW model request failed: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((compressed) => {
        if (typeof DecompressionStream === 'undefined') throw new Error('Gzip decompression is unavailable.');
        return new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      })
      .then((glb) => new Promise<THREE.Group>((resolve, reject) => {
        loader.parse(glb, '', (gltf) => resolve(gltf.scene), reject);
      }))
      .then((car) => {
        if (disposed) return;
        car.rotation.y = Math.PI;
        car.updateMatrixWorld(true);
        const initial = new THREE.Box3().setFromObject(car);
        const size = initial.getSize(new THREE.Vector3());
        car.scale.setScalar(6.15 / Math.max(size.z, 0.001));
        car.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(car);
        const center = bounds.getCenter(new THREE.Vector3());
        // Keep the car entirely in the right-hand hero zone, clear of the left copy.
        car.position.set(-center.x + 4.55, -bounds.min.y, -center.z);
        car.traverse((node) => {
          if (!(node instanceof THREE.Mesh)) return;
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          const corrected = materials.map((source) => {
            const material = source.clone();
            const identity = `${node.name} ${material.name || ''}`.toLowerCase();
            const protectedFinish = /glass|window|windscreen|windshield|tire|tyre|rubber|wheel|rim|chrome|light|lamp|led|interior|seat|leather|carbon|grille|grill|brake|engine|exhaust|badge|logo|plate|plastic|trim|shadow|emblem|mirror|indicator/i.test(identity);
            const isPaintMaterial = /paint|body|exterior|bonnet|hood|door|fender|bumper|boot|trunk|shell|chassis|carpaint/i.test(identity);
            // The supplied GLB uses generic material names for its painted panels.
            // Treat every unprotected standard surface as exterior paint so its
            // original silver/grey body cannot leak through on the showroom hero.
            if (!protectedFinish && (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial)) {
              material.map = null;
              material.color.set(isPaintMaterial ? 0x08090b : 0x0b0d11);
              material.metalness = 0.12;
              material.roughness = 0.88;
              if (material instanceof THREE.MeshPhysicalMaterial) {
                material.clearcoat = 0.04;
                material.clearcoatRoughness = 0.96;
              }
              material.needsUpdate = true;
            }
            return material;
          });
          node.material = Array.isArray(node.material) ? corrected : corrected[0];
        });
        scene.add(car);
        model = car;
      })
      .catch((error) => console.warn('Could not load the BMW showroom model.', error));

    const resize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', resize);
    const tick = () => {
      if (disposed) return;
      if (model) model.rotation.y += 0.000035;
      renderer.render(scene, camera);
      animation = window.requestAnimationFrame(tick);
    };
    tick();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
      if (model) model.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => material.dispose());
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" aria-label="Matte black BMW G90 M5 studio display" />;
}
