import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function BMWShowroomScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let disposed = false;
    let animation = 0;
    let model: THREE.Group | null = null;
    let frame = 0;
    const clock = new THREE.Clock();

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      logarithmicDepthBuffer: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setClearColor(0x050812, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      32,
      Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight),
      0.1,
      100,
    );
    camera.position.set(0, 3.35, -15.4);
    camera.lookAt(0.2, 1.05, 0);

    scene.add(new THREE.HemisphereLight(0xdce9ff, 0x171d2a, 2.0));
    const key = new THREE.DirectionalLight(0xf4f7ff, 4.2);
    key.position.set(3, 8, -1);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9bbce9, 4.8);
    rim.position.set(-7, 4.5, 5);
    scene.add(rim);
    const softbox = new THREE.DirectionalLight(0xffe6ce, 2.0);
    softbox.position.set(7, 3, 8);
    scene.add(softbox);
    const topStrip = new THREE.RectAreaLight(0xc6d9f6, 5.0, 9, 1.5);
    topStrip.position.set(4, 7, 1);
    topStrip.lookAt(4, 0, 0);
    scene.add(topStrip);

    // A dark satin floor and concentric showroom rings ground the car in space.
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0x080d18, metalness: 0.42, roughness: 0.34 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.035;
    floor.visible = false;
    scene.add(floor);

    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(5.3, 96),
      new THREE.MeshBasicMaterial({ color: 0x9dbbe5, transparent: true, opacity: 0.055, depthWrite: false }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(4.4, 0.008, 0);
    halo.scale.set(1.55, 0.58, 1);
    halo.visible = false;
    scene.add(halo);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x9dbbe5,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.55, 4.57, 128), ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(4.4, 0.012, 0);
    ring.scale.set(1.55, 0.58, 1);
    ring.visible = false;
    scene.add(ring);

    // Sparse floating glints add depth without turning the showroom into a particle demo.
    const moteCount = 52;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = 1.2 + Math.random() * 7.2;
      motePositions[i * 3 + 1] = 0.4 + Math.random() * 5.8;
      motePositions[i * 3 + 2] = -3.5 + Math.random() * 7;
    }
    const moteGeometry = new THREE.BufferGeometry();
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const motes = new THREE.Points(
      moteGeometry,
      new THREE.PointsMaterial({ color: 0xd6e5ff, size: 0.025, transparent: true, opacity: 0.48, sizeAttenuation: true }),
    );
    scene.add(motes);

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
        if (disposed) {
          car.traverse((node) => {
            if (node instanceof THREE.Mesh) {
              node.geometry.dispose();
              const materials = Array.isArray(node.material) ? node.material : [node.material];
              materials.forEach((material) => material.dispose());
            }
          });
          return;
        }
        car.rotation.y = Math.PI;
        car.updateMatrixWorld(true);
        const initialBounds = new THREE.Box3().setFromObject(car);
        const initialSize = initialBounds.getSize(new THREE.Vector3());
        car.scale.setScalar(6.35 / Math.max(initialSize.z, 0.001));
        car.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(car);
        const center = bounds.getCenter(new THREE.Vector3());
        car.position.set(-center.x + 4.35, -bounds.min.y, -center.z);

        car.traverse((node) => {
          if (!(node instanceof THREE.Mesh)) return;
          node.castShadow = true;
          node.receiveShadow = true;
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          const corrected = materials.map((source) => {
            const material = source.clone();
            const identity = `${node.name} ${material.name || ''}`.toLowerCase();
            const protectedFinish = /glass|window|windscreen|windshield|tire|tyre|rubber|wheel|rim|chrome|light|lamp|led|interior|seat|leather|carbon|grille|grill|brake|engine|exhaust|badge|logo|plate|plastic|trim|shadow|emblem|mirror|indicator/i.test(identity);
            if (!protectedFinish && (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial)) {
              // Preserve the model's detailed geometry while giving the body a deep satin-black finish.
              material.color.set(0x11151c);
              material.metalness = 0.52;
              material.roughness = 0.38;
              if (material instanceof THREE.MeshPhysicalMaterial) {
                material.clearcoat = 0.42;
                material.clearcoatRoughness = 0.3;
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

    const resizeObserver = new ResizeObserver(() => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    resizeObserver.observe(host);

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.04);
      const elapsed = clock.elapsedTime;
      smoothX += (pointerX - smoothX) * Math.min(1, delta * 2.1);
      smoothY += (pointerY - smoothY) * Math.min(1, delta * 2.1);
      if (model) {
        model.rotation.y = Math.PI + Math.sin(elapsed * 0.22) * 0.035 + smoothX * 0.055;
        model.position.y = Math.sin(elapsed * 0.72) * 0.018;
      }
      camera.position.x += (smoothX * 0.42 - camera.position.x) * Math.min(1, delta * 1.15);
      camera.position.y += (3.35 - smoothY * 0.16 - camera.position.y) * Math.min(1, delta * 1.15);
      camera.lookAt(0.25 + smoothX * 0.12, 1.05 + smoothY * 0.06, 0);
      motes.rotation.y = elapsed * 0.012;
      renderer.render(scene, camera);
      animation = window.requestAnimationFrame(tick);
    };
    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animation);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      if (model) model.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => material.dispose());
      });
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      halo.geometry.dispose();
      (halo.material as THREE.Material).dispose();
      ring.geometry.dispose();
      ringMaterial.dispose();
      moteGeometry.dispose();
      (motes.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" aria-label="Live three-dimensional matte black BMW G90 M5 showroom" />;
}
