import { Box, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useTheme } from "../context/ThemeContext";

function buildBarberScene(group) {
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc4956a, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.45 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xd4d8df, metalness: 0.75, roughness: 0.25 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.5 });
  const mirrorGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.4,
    roughness: 0.12,
  });

  // Studio floor base
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.4, 0.24, 48), darkMat);
  floor.position.y = -0.12;
  floor.receiveShadow = true;
  group.add(floor);

  const woodDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.06, 48), oakMat);
  woodDeck.position.y = 0.03;
  woodDeck.receiveShadow = true;
  group.add(woodDeck);

  // Back mirror wall
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.2, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.8 })
  );
  wall.position.set(0, 1.15, -1.25);
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.55, 0.08), darkMat);
  mirrorFrame.position.set(0, 1.25, -1.16);
  group.add(mirrorFrame);

  const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.38, 0.04), mirrorGlassMat);
  mirrorGlass.position.set(0, 1.25, -1.11);
  group.add(mirrorGlass);

  // Counter shelf
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.45), oakMat);
  counter.position.set(0, 0.45, -0.98);
  counter.castShadow = true;
  group.add(counter);

  // Barber chair
  const chairGroup = new THREE.Group();
  const baseDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.08, 32), metalMat);
  baseDisk.position.y = 0.1;
  chairGroup.add(baseDisk);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.46, 20), metalMat);
  stem.position.y = 0.34;
  chairGroup.add(stem);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.72), leatherMat);
  seat.position.y = 0.6;
  seat.castShadow = true;
  chairGroup.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.15), leatherMat);
  backrest.position.set(0, 0.96, 0.3);
  backrest.rotation.x = 0.14;
  backrest.castShadow = true;
  chairGroup.add(backrest);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.12), leatherMat);
  headrest.position.set(0, 1.4, 0.35);
  chairGroup.add(headrest);

  [-0.42, 0.42].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.62), metalMat);
    arm.position.set(x, 0.82, 0.03);
    chairGroup.add(arm);
  });

  chairGroup.position.set(0, 0, 0.15);
  chairGroup.rotation.y = Math.PI;
  group.add(chairGroup);

  // Classic spinning barber pole
  const poleGroup = new THREE.Group();
  poleGroup.position.set(1.22, 1.15, -0.95);

  const capMat = metalMat;
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), capMat);
  topCap.position.y = 0.48;
  poleGroup.add(topCap);

  const botCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), capMat);
  botCap.position.y = -0.48;
  poleGroup.add(botCap);

  const stripeCanvas = document.createElement("canvas");
  stripeCanvas.width = 128;
  stripeCanvas.height = 128;
  const ctx = stripeCanvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 128, 128);
  const colors = ["#b91c1c", "#ffffff", "#1d4ed8", "#ffffff"];
  ctx.lineWidth = 22;
  for (let i = -4; i < 8; i++) {
    ctx.strokeStyle = colors[((i % 4) + 4) % 4];
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32 + 128, 128);
    ctx.stroke();
  }
  const stripeTex = new THREE.CanvasTexture(stripeCanvas);
  stripeTex.wrapS = THREE.RepeatWrapping;
  stripeTex.wrapT = THREE.RepeatWrapping;

  const poleCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.9, 28),
    new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.25 })
  );
  poleCylinder.castShadow = true;
  poleGroup.add(poleCylinder);
  group.add(poleGroup);

  return (elapsed) => {
    poleCylinder.rotation.y = elapsed * 2.1;
  };
}

function buildHotelScene(group) {
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.8 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.7 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a6b44, roughness: 0.6 });
  const linenMat = new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.85 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.55 });
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.8,
  });

  // Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 3.2), stoneMat);
  plinth.position.y = -0.12;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Suite back & side walls (architectural cutaway)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.85, 0.16), wallMat);
  backWall.position.set(0, 0.92, -1.32);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 2.7), wallMat);
  leftWall.position.set(-1.62, 0.92, -0.05);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Wooden floor inside suite
  const suiteFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 2.1), woodMat);
  suiteFloor.position.set(0, 0.03, -0.25);
  suiteFloor.receiveShadow = true;
  group.add(suiteFloor);

  // King Bed
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.85, 0.1), woodMat);
  headboard.position.set(-0.4, 0.5, -1.16);
  headboard.castShadow = true;
  group.add(headboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 1.55), linenMat);
  mattress.position.set(-0.4, 0.22, -0.35);
  mattress.castShadow = true;
  group.add(mattress);

  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.47, 0.14, 0.92), accentMat);
  blanket.position.set(-0.4, 0.34, -0.02);
  group.add(blanket);

  [-0.75, -0.05].forEach((px) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.32), linenMat);
    pillow.position.set(px, 0.44, -0.92);
    group.add(pillow);
  });

  // Bedside tables + glowing lamps
  [-1.32, 0.52].forEach((tx) => {
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), woodMat);
    table.position.set(tx, 0.2, -1.04);
    table.castShadow = true;
    group.add(table);

    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.18, 16), warmGlowMat);
    shade.position.set(tx, 0.52, -1.04);
    group.add(shade);
  });

  // Terrace plunge pool at front
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.85), stoneMat);
  deck.position.set(0, 0.04, 1.05);
  group.add(deck);

  const pool = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.58), poolMat);
  pool.position.set(0, 0.07, 1.05);
  group.add(pool);

  // Glass railing
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(3.35, 0.32, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 })
  );
  rail.position.set(0, 0.22, 1.46);
  group.add(rail);

  return (elapsed) => {
    pool.position.y = 0.07 + Math.sin(elapsed * 2) * 0.008;
  };
}

function buildHallScene(group) {
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.35 });
  const columnMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.55 });
  const stageMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.3,
  });

  // Grand floor plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.24, 3.6), marbleMat);
  plinth.position.y = -0.12;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Raised Stage at back
  const stage = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.95), stageMat);
  stage.position.set(0, 0.11, -1.12);
  stage.castShadow = true;
  stage.receiveShadow = true;
  group.add(stage);

  // Stage arch backdrop
  const archLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 16), columnMat);
  archLeft.position.set(-1.1, 0.95, -1.42);
  group.add(archLeft);
  const archRight = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 16), columnMat);
  archRight.position.set(1.1, 0.95, -1.42);
  group.add(archRight);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.16, 0.2), columnMat);
  archTop.position.set(0, 1.75, -1.42);
  group.add(archTop);

  // 4 perimeter pavilion pillars
  [
    [-1.7, -1.35],
    [1.7, -1.35],
    [-1.7, 1.35],
    [1.7, 1.35],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.0, 20), columnMat);
    col.position.set(cx, 1.0, cz);
    col.castShadow = true;
    group.add(col);
  });

  // Open cornice frame
  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.14, 0.18), columnMat);
  frontBeam.position.set(0, 2.05, 1.35);
  group.add(frontBeam);
  const backBeam = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.14, 0.18), columnMat);
  backBeam.position.set(0, 2.05, -1.35);
  group.add(backBeam);
  [-1.7, 1.7].forEach((bx) => {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 2.9), columnMat);
    sideBeam.position.set(bx, 2.05, 0);
    group.add(sideBeam);
  });

  // Hanging Chandelier rings
  const chandelier = new THREE.Group();
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 12, 36), goldMat);
  ring1.rotation.x = Math.PI / 2;
  chandelier.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 28), goldMat);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = -0.14;
  chandelier.add(ring2);
  chandelier.position.set(0, 1.82, 0.1);
  group.add(chandelier);

  // 4 Round Banquet Tables with chairs
  [
    [-0.9, 0.05],
    [0.9, 0.05],
    [-0.9, 0.95],
    [0.9, 0.95],
  ].forEach(([tx, tz]) => {
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), clothMat);
    tableTop.position.set(tx, 0.3, tz);
    tableTop.castShadow = true;
    group.add(tableTop);

    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.28, 18), clothMat);
    tableBase.position.set(tx, 0.14, tz);
    group.add(tableBase);

    const centerpiece = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), goldMat);
    centerpiece.position.set(tx, 0.36, tz);
    group.add(centerpiece);
  });

  return (elapsed) => {
    chandelier.rotation.y = elapsed * 0.4;
  };
}

export default function Venue3DViewer({ categorySlug = "barber-shop", height = 340, label }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const { theme } = useTheme();
  const [webglError, setWebglError] = useState(false);
  const [loadProgress, setLoadProgress] = useState(null);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(theme === "dark" ? 0x161013 : 0xf8f0e0);
    }
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let frameId;
    let controls;
    let cancelled = false;

    try {
      const width = container.clientWidth || 480;
      const scene = new THREE.Scene();
      sceneRef.current = scene;
      scene.background = new THREE.Color(theme === "dark" ? 0x161013 : 0xf8f0e0);

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(4.1, 2.9, 4.6);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.autoRotate = true;
      controls.autoRotateSpeed = categorySlug === "function-halls" ? 1.5 : 1.05;
      controls.minPolarAngle = Math.PI / 6;
      controls.maxPolarAngle = Math.PI / 2.15;
      controls.target.set(0, 0.75, 0);

      // Studio lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.65);
      scene.add(ambient);

      const hemi = new THREE.HemisphereLight(0xf8fafc, 0x351018, 1.05);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff3d6, 1.65);
      keyLight.position.set(5, 8, 6);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffe8c2, 0.7);
      fillLight.position.set(-5, 4, -4);
      scene.add(fillLight);

      const modelGroup = new THREE.Group();
      scene.add(modelGroup);

      let tickFn = null;
      if (categorySlug === "hotels") {
        setLoadProgress(null);
        tickFn = buildHotelScene(modelGroup);
      } else if (categorySlug === "function-halls") {
        setLoadProgress(0);
        const loader = new GLTFLoader();
        loader.load(
          "/models/model_event.glb",
          (gltf) => {
            if (cancelled) return;
            const root = gltf.scene;
            const fullBox = new THREE.Box3().setFromObject(root);
            const fullSize = fullBox.getSize(new THREE.Vector3());

            // Hide the wide flat stage floor slab so only the circular floral arch & pedestal render large
            root.traverse((child) => {
              if (child.isMesh) {
                const meshBox = new THREE.Box3().setFromObject(child);
                const meshSize = meshBox.getSize(new THREE.Vector3());
                const isStageSlab =
                  meshSize.y < fullSize.y * 0.18 &&
                  (meshSize.x > fullSize.x * 0.6 || meshSize.z > fullSize.z * 0.6);
                if (isStageSlab) {
                  child.visible = false;
                } else {
                  child.castShadow = true;
                  child.receiveShadow = true;
                }
              }
            });

            // Recompute bounding box from visible arch/pedestal meshes only
            const archBox = new THREE.Box3();
            root.traverse((child) => {
              if (child.isMesh && child.visible) {
                archBox.expandByObject(child);
              }
            });
            const targetBox = archBox.isEmpty() ? fullBox : archBox;
            const size = targetBox.getSize(new THREE.Vector3());
            const center = targetBox.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 3.25 / maxDim;

            root.scale.setScalar(scale);
            root.position.set(-center.x * scale, -targetBox.min.y * scale, -center.z * scale);

            modelGroup.clear();
            modelGroup.add(root);

            const scaledHeight = size.y * scale;
            controls.target.set(0, scaledHeight * 0.48, 0);
            camera.position.set(0.35, scaledHeight * 0.52, 4.15);
            camera.lookAt(0, scaledHeight * 0.48, 0);
            setLoadProgress(null);
          },
          (xhr) => {
            if (cancelled) return;
            if (xhr.total > 0) {
              setLoadProgress(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
            }
          },
          () => {
            if (cancelled) return;
            setLoadProgress(null);
            modelGroup.clear();
            tickFn = buildHallScene(modelGroup);
          }
        );
      } else {
        setLoadProgress(null);
        tickFn = buildBarberScene(modelGroup);
      }

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        if (tickFn) tickFn(elapsed);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 480;
        camera.aspect = w / height;
        camera.updateProjectionMatrix();
        renderer.setSize(w, height);
      };
      window.addEventListener("resize", handleResize);

      return () => {
        cancelled = true;
        sceneRef.current = null;
        window.removeEventListener("resize", handleResize);
        cancelAnimationFrame(frameId);
        controls?.dispose();
        renderer?.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, [categorySlug, height]);

  return (
    <div className="venue-3d-shell" style={{ height }}>
      {webglError ? (
        <div className="venue-3d-fallback">
          <Box size={28} />
          <span>Interactive 3D Space View ({label || categorySlug})</span>
        </div>
      ) : (
        <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
      )}
      {loadProgress !== null && !webglError && (
        <div className="venue-3d-loading">
          Loading 3D Event Model{loadProgress > 0 ? ` (${loadProgress}%)` : "..."}
        </div>
      )}
      <div className="venue-3d-hint">
        <RotateCw size={12} />
        Drag to rotate 3D model
      </div>
    </div>
  );
}
