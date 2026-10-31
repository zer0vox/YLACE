import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, RotateCw, Layers, Sparkles, Compass, Radio, ZoomIn, Box } from 'lucide-react';
import { YagiDesign, RhombicDesign, VeeDesign, LPDADesign } from '../core/antennaEngine';

interface Antenna3DViewerProps {
  antennaType: 'yagi' | 'rhombic' | 'vee' | 'lpda';
  yagiData: YagiDesign;
  rhombicData: RhombicDesign;
  veeData: VeeDesign;
  lpdaData: LPDADesign;
  showRadiationLobe: boolean;
  onSelectElement?: (name: string, details: string) => void;
}

export const Antenna3DViewer: React.FC<Antenna3DViewerProps> = ({
  antennaType,
  yagiData,
  rhombicData,
  veeData,
  lpdaData,
  showRadiationLobe,
  onSelectElement
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const antennaGroupRef = useRef<THREE.Group | null>(null);
  const lobeMeshRef = useRef<THREE.Mesh | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<{ name: string; details: string } | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [viewAngle, setViewAngle] = useState<'iso' | 'top' | 'side' | 'front'>('iso');

  // Materials Cache
  const materialsRef = useRef<{
    aluminum: THREE.MeshStandardMaterial;
    brass: THREE.MeshStandardMaterial;
    steel: THREE.MeshStandardMaterial;
    plastic: THREE.MeshStandardMaterial;
    wire: THREE.MeshStandardMaterial;
    resistor: THREE.MeshStandardMaterial;
    highlight: THREE.MeshStandardMaterial;
    lobe: THREE.MeshPhysicalMaterial;
  }>({
    aluminum: new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.88,
      roughness: 0.22,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.28,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.75,
      roughness: 0.45,
    }),
    plastic: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.1,
      roughness: 0.6,
    }),
    wire: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.8,
      roughness: 0.3,
    }),
    resistor: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.2,
      roughness: 0.7,
    }),
    highlight: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
    }),
    lobe: new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.38,
      roughness: 0.1,
      metalness: 0.1,
      wireframe: false,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  });

  // Camera presets
  const setCameraPreset = (preset: 'iso' | 'top' | 'side' | 'front') => {
    setViewAngle(preset);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    if (preset === 'iso') {
      camera.position.set(6, 4, 7);
      controls.target.set(0, 0, 0);
    } else if (preset === 'top') {
      camera.position.set(0, 10, 0.01);
      controls.target.set(0, 0, 0);
    } else if (preset === 'side') {
      camera.position.set(0, 0, 9);
      controls.target.set(0, 0, 0);
    } else if (preset === 'front') {
      camera.position.set(9, 0, 0);
      controls.target.set(0, 0, 0);
    }
    controls.update();
  };

  // Build Procedural 3D Models
  const rebuild3DAntenna = () => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Remove existing antenna group
    if (antennaGroupRef.current) {
      scene.remove(antennaGroupRef.current);
      // Recursively dispose geometry
      antennaGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
        }
      });
    }

    const antennaGroup = new THREE.Group();
    antennaGroupRef.current = antennaGroup;
    const mats = materialsRef.current;

    // 1. YAGI-UDA 3D MODEL
    if (antennaType === 'yagi') {
      const boomLen = Math.max(3.5, yagiData.totalBoomLengthM * 3);
      const boomRadius = 0.055;

      // Primary Boom (Square/Cylindrical metallic tube)
      const boomGeo = new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 16);
      boomGeo.rotateZ(Math.PI / 2);
      const boomMesh = new THREE.Mesh(boomGeo, mats.aluminum);
      boomMesh.castShadow = true;
      boomMesh.receiveShadow = true;
      boomMesh.userData = { name: 'Support Boom', details: `Length: ${(yagiData.totalBoomLengthM * 100).toFixed(1)} cm | Lightweight 6061 Aluminum` };
      antennaGroup.add(boomMesh);

      // Mast Mounting Bracket & U-Bolts in middle
      const bracketGeo = new THREE.BoxGeometry(0.35, 0.25, 0.3);
      const bracketMesh = new THREE.Mesh(bracketGeo, mats.steel);
      bracketMesh.position.set(-boomLen * 0.15, -0.1, 0);
      bracketMesh.userData = { name: 'Mast Clamp & Grounding Lug', details: 'Galvanized steel hardware with dual U-bolts' };
      antennaGroup.add(bracketMesh);

      // Mast pipe section
      const mastGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 16);
      const mastMesh = new THREE.Mesh(mastGeo, mats.steel);
      mastMesh.position.set(-boomLen * 0.15, -1.35, 0);
      mastMesh.userData = { name: 'Tower Mast Section', details: '2-inch OD vertical antenna mounting mast' };
      antennaGroup.add(mastMesh);

      // Positions along boom: x-axis
      // Reflector
      const refX = -boomLen * 0.42;
      const refLen = Math.min(4.0, yagiData.reflectorLengthM * 4);
      const refGeo = new THREE.CylinderGeometry(0.035, 0.035, refLen, 16);
      const refMesh = new THREE.Mesh(refGeo, mats.aluminum);
      refMesh.position.set(refX, 0, 0);
      refMesh.castShadow = true;
      refMesh.userData = { name: 'Parasitic Reflector', details: `Length: ${(yagiData.reflectorLengthM * 100).toFixed(1)} cm (0.495λ) | Inductive re-radiator reflects energy forward` };
      antennaGroup.add(refMesh);

      // Reflector insulator clamp
      const refClampGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
      const refClamp = new THREE.Mesh(refClampGeo, mats.plastic);
      refClamp.position.set(refX, 0, 0);
      antennaGroup.add(refClamp);

      // Driven Element (Folded Dipole with feed connector)
      const drvX = refX + Math.max(0.7, yagiData.reflectorSpacingM * 3);
      const drvLen = Math.min(3.8, yagiData.drivenElementLengthM * 4);

      // Driven element top & bottom rods for folded dipole read
      const drvGeo = new THREE.CylinderGeometry(0.035, 0.035, drvLen, 16);
      const drvMesh = new THREE.Mesh(drvGeo, mats.aluminum);
      drvMesh.position.set(drvX, 0, 0);
      drvMesh.castShadow = true;
      drvMesh.userData = { name: 'Driven Element (Active Feed)', details: `Length: ${(yagiData.drivenElementLengthM * 100).toFixed(1)} cm (0.473λ) | 50Ω/300Ω impedance feedline input` };
      antennaGroup.add(drvMesh);

      // Balun feed box
      const balunGeo = new THREE.BoxGeometry(0.18, 0.16, 0.18);
      const balunMesh = new THREE.Mesh(balunGeo, mats.plastic);
      balunMesh.position.set(drvX, -0.05, 0);
      balunMesh.userData = { name: '1:1 Current Balun & Coaxial Port', details: 'Weatherproof N-Female connection with RF impedance matching' };
      antennaGroup.add(balunMesh);

      // Brass terminal bolts
      const boltGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8);
      const bolt1 = new THREE.Mesh(boltGeo, mats.brass);
      bolt1.position.set(drvX, 0.1, 0.08);
      antennaGroup.add(bolt1);

      // Directors
      const dirCount = yagiData.directors.length;
      let currX = drvX;
      yagiData.directors.forEach((d, idx) => {
        currX += Math.max(0.65, d.spacingM * 3);
        const dLen = Math.min(3.5, d.lengthM * 4);
        const dGeo = new THREE.CylinderGeometry(0.03, 0.03, dLen, 16);
        const dMesh = new THREE.Mesh(dGeo, mats.aluminum);
        dMesh.position.set(currX, 0, 0);
        dMesh.castShadow = true;
        dMesh.userData = { name: `Director #${d.directorNumber}`, details: `Length: ${(d.lengthM * 100).toFixed(1)} cm (~0.44λ) | Capacitive phase pull narrows forward beam` };
        antennaGroup.add(dMesh);

        // End caps
        const capGeo = new THREE.SphereGeometry(0.038, 8, 8);
        const cap1 = new THREE.Mesh(capGeo, mats.plastic);
        cap1.position.set(currX, dLen / 2, 0);
        const cap2 = new THREE.Mesh(capGeo, mats.plastic);
        cap2.position.set(currX, -dLen / 2, 0);
        antennaGroup.add(cap1);
        antennaGroup.add(cap2);
      });

      // Forward direction arrow
      const arrowLen = 1.0;
      const arrowGeo = new THREE.ConeGeometry(0.12, 0.35, 16);
      arrowGeo.rotateZ(-Math.PI / 2);
      const arrowMesh = new THREE.Mesh(arrowGeo, mats.brass);
      arrowMesh.position.set(currX + 0.6, 0, 0);
      arrowMesh.userData = { name: 'Main Beam Radiation Direction', details: 'Forward maximum gain fire direction' };
      antennaGroup.add(arrowMesh);
    }

    // 2. RHOMBIC 3D MODEL
    else if (antennaType === 'rhombic') {
      const scale = 2.8;
      const pFeed = new THREE.Vector3(-scale * 1.5, 0.8, 0);
      const pSide1 = new THREE.Vector3(0, 0.8, scale * 1.0);
      const pSide2 = new THREE.Vector3(0, 0.8, -scale * 1.0);
      const pTerm = new THREE.Vector3(scale * 1.5, 0.8, 0);

      // 4 Guyed Corner Masts
      [pFeed, pSide1, pSide2, pTerm].forEach((pt, idx) => {
        const mastGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.8, 12);
        const mast = new THREE.Mesh(mastGeo, mats.steel);
        mast.position.set(pt.x, 0.9, pt.z);
        mast.userData = { name: `Corner Mast #${idx + 1}`, details: `Height: ${rhombicData.heightAboveGroundM} m above ground | Galvanized steel lattice with strain insulators` };
        antennaGroup.add(mast);

        // Guy wires to ground
        [-1, 1].forEach((dir) => {
          const wireMat = new THREE.LineBasicMaterial({ color: 0x64748b });
          const points = [
            new THREE.Vector3(pt.x, 1.7, pt.z),
            new THREE.Vector3(pt.x + dir * 0.8, 0, pt.z + dir * 0.8)
          ];
          const wireGeo = new THREE.BufferGeometry().setFromPoints(points);
          const wireLine = new THREE.Line(wireGeo, wireMat);
          antennaGroup.add(wireLine);
        });
      });

      // 4 Rhombic Wire Legs
      const createWireTube = (p1: THREE.Vector3, p2: THREE.Vector3, name: string) => {
        const curve = new THREE.LineCurve3(p1, p2);
        const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.025, 8, false);
        const tubeMesh = new THREE.Mesh(tubeGeo, mats.wire);
        tubeMesh.userData = { name, details: `Leg Length: ${rhombicData.legLengthM} m (${rhombicData.legLengthInWavelengths}λ) | Copper weld hard-drawn RF wire` };
        antennaGroup.add(tubeMesh);
      };

      createWireTube(pFeed, pSide1, 'Rhombic Wire Leg 1 (Feed to Apex North)');
      createWireTube(pSide1, pTerm, 'Rhombic Wire Leg 2 (Apex North to Resistor)');
      createWireTube(pFeed, pSide2, 'Rhombic Wire Leg 3 (Feed to Apex South)');
      createWireTube(pSide2, pTerm, 'Rhombic Wire Leg 4 (Apex South to Resistor)');

      // Feed Box at input apex
      const feedBoxGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
      const feedBox = new THREE.Mesh(feedBoxGeo, mats.brass);
      feedBox.position.copy(pFeed);
      feedBox.userData = { name: '600Ω Balanced Feedline & Balun', details: 'Open-wire ladder feedline input from transmitter' };
      antennaGroup.add(feedBox);

      // Terminating Resistor at far apex
      const resGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.35, 12);
      resGeo.rotateZ(Math.PI / 2);
      const resMesh = new THREE.Mesh(resGeo, mats.resistor);
      resMesh.position.copy(pTerm);
      resMesh.userData = { name: '800Ω Non-Inductive Terminating Resistor', details: 'Absorbs backward travelling wave to guarantee unidirectional forward fire' };
      antennaGroup.add(resMesh);
    }

    // 3. VEE 3D MODEL
    else if (antennaType === 'vee') {
      const scale = 3.0;
      const angleRad = (veeData.includedAngleDeg * Math.PI) / 360; // half angle
      const pApex = new THREE.Vector3(-scale, 0.9, 0);
      const pArm1 = new THREE.Vector3(scale, 0.9, Math.sin(angleRad) * scale * 2);
      const pArm2 = new THREE.Vector3(scale, 0.9, -Math.sin(angleRad) * scale * 2);

      // Apex Center Tower
      const centerMastGeo = new THREE.CylinderGeometry(0.09, 0.12, 2.2, 12);
      const centerMast = new THREE.Mesh(centerMastGeo, mats.steel);
      centerMast.position.set(pApex.x, 1.1, pApex.z);
      centerMast.userData = { name: 'Apex Guyed Mast', details: 'Supports feedline transformer and wire suspension halyards' };
      antennaGroup.add(centerMast);

      // Arm End Masts
      [pArm1, pArm2].forEach((pt, i) => {
        const armMastGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.8, 12);
        const armMast = new THREE.Mesh(armMastGeo, mats.steel);
        armMast.position.set(pt.x, 0.9, pt.z);
        armMast.userData = { name: `Outrigger Mast #${i + 1}`, details: 'End-anchor with egg insulators and counterweights' };
        antennaGroup.add(armMast);
      });

      // Vee Wire Arms
      const createVeeTube = (p1: THREE.Vector3, p2: THREE.Vector3, label: string) => {
        const curve = new THREE.LineCurve3(p1, p2);
        const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.028, 8, false);
        const tubeMesh = new THREE.Mesh(tubeGeo, mats.wire);
        tubeMesh.userData = { name: label, details: `Length: ${veeData.legLengthM} m (${veeData.legLengthWavelengths}λ) | Included Angle: ${veeData.includedAngleDeg}°` };
        antennaGroup.add(tubeMesh);
      };

      createVeeTube(pApex, pArm1, 'Vee Antenna Wire Leg A');
      createVeeTube(pApex, pArm2, 'Vee Antenna Wire Leg B');

      // Apex Feed Balun Box
      const apexBoxGeo = new THREE.BoxGeometry(0.26, 0.22, 0.26);
      const apexBox = new THREE.Mesh(apexBoxGeo, mats.brass);
      apexBox.position.copy(pApex);
      apexBox.userData = { name: 'Apex Balanced Feed & Matching Unit', details: 'Transfers transmitter RF current with 180° phase split' };
      antennaGroup.add(apexBox);
    }

    // 4. LPDA (LOG-PERIODIC) 3D MODEL
    else if (antennaType === 'lpda') {
      const boomLen = Math.max(3.6, lpdaData.boomLengthM * 1.5);

      // Dual parallel booms (Upper & Lower transmission line)
      const boomRadius = 0.04;
      const upperBoomGeo = new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 16);
      upperBoomGeo.rotateZ(Math.PI / 2);
      const upperBoom = new THREE.Mesh(upperBoomGeo, mats.aluminum);
      upperBoom.position.set(0, 0.08, 0);
      upperBoom.userData = { name: 'Upper Boom (RF Phase Line A)', details: 'Acts as structural boom and 180° transposed transmission line' };
      antennaGroup.add(upperBoom);

      const lowerBoomGeo = new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 16);
      lowerBoomGeo.rotateZ(Math.PI / 2);
      const lowerBoom = new THREE.Mesh(lowerBoomGeo, mats.aluminum);
      lowerBoom.position.set(0, -0.08, 0);
      lowerBoom.userData = { name: 'Lower Boom (RF Phase Line B)', details: 'Parallel transmission line separated by insulating standoffs' };
      antennaGroup.add(lowerBoom);

      // Mast clamp
      const clampGeo = new THREE.BoxGeometry(0.3, 0.35, 0.25);
      const clamp = new THREE.Mesh(clampGeo, mats.steel);
      clamp.position.set(-boomLen * 0.25, 0, 0);
      clamp.userData = { name: 'Mast Mounting Bracket', details: 'Rear boom support for balance over the tower' };
      antennaGroup.add(clamp);

      // Tapered elements
      const elementsToShow = lpdaData.elements.slice(0, 12);
      const maxL = elementsToShow[0]?.lengthM || 1;

      elementsToShow.forEach((el, i) => {
        const frac = i / (elementsToShow.length - 1 || 1);
        // Position along boom from rear to front apex
        const xPos = -boomLen * 0.45 + frac * (boomLen * 0.9);
        const span = (el.lengthM / maxL) * 3.2;

        const elGeo = new THREE.CylinderGeometry(0.028 - i * 0.001, 0.028 - i * 0.001, Math.max(0.6, span), 12);
        const elMesh = new THREE.Mesh(elGeo, mats.aluminum);
        // Alternate connection between upper and lower booms for 180° phase flip
        elMesh.position.set(xPos, i % 2 === 0 ? 0.08 : -0.08, 0);
        elMesh.castShadow = true;
        elMesh.userData = {
          name: `Dipole Element #${el.index}`,
          details: `Length: ${(el.lengthM * 100).toFixed(1)} cm | Position: ${(el.positionM * 100).toFixed(1)} cm from apex | Active at ${(
            (lpdaData.fMinMhz * Math.pow(lpdaData.fMaxMhz / lpdaData.fMinMhz, 1 - frac))
          ).toFixed(0)} MHz`
        };
        antennaGroup.add(elMesh);

        // Insulating spacer between booms
        const spacerGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8);
        const spacer = new THREE.Mesh(spacerGeo, mats.plastic);
        spacer.position.set(xPos, 0, 0);
        antennaGroup.add(spacer);
      });

      // Front Apex Coaxial Connector
      const apexConnGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12);
      apexConnGeo.rotateZ(Math.PI / 2);
      const apexConn = new THREE.Mesh(apexConnGeo, mats.brass);
      apexConn.position.set(boomLen * 0.46, 0, 0);
      apexConn.userData = { name: 'Apex Coaxial Feed Port', details: 'RF power enters at the narrowest high-frequency apex' };
      antennaGroup.add(apexConn);
    }

    // 5. 3D RADIATION LOBE (Optional toggle)
    if (showRadiationLobe) {
      // Create parametric 3D directional radiation pattern lobe
      const lobeGeo = new THREE.SphereGeometry(1, 32, 24);
      // Deform sphere to create a forward high-gain main beam lobe and small rear backlobe
      const pos = lobeGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);

        // Radius from origin
        const r = Math.sqrt(x * x + y * y + z * z);
        const theta = Math.acos(y / (r || 1)); // polar angle
        const phi = Math.atan2(z, x);          // azimuth angle (x is forward)

        // Directional directivity factor: max along +x (phi = 0)
        const forwardFactor = Math.max(0, Math.cos(phi)) * Math.sin(theta);
        const lobeGain = 0.4 + 2.4 * Math.pow(forwardFactor, 2.5);

        pos.setXYZ(i, x * lobeGain, y * lobeGain * 0.75, z * lobeGain * 0.75);
      }
      lobeGeo.computeVertexNormals();

      const lobeMesh = new THREE.Mesh(lobeGeo, mats.lobe);
      // Offset slightly forward from antenna center
      lobeMesh.position.set(1.4, 0, 0);
      lobeMesh.scale.set(1.3, 1.3, 1.3);
      lobeMesh.userData = { name: '3D Radiation Power Pattern Lobe', details: 'Semi-transparent volumetric visualization of main beam directivity and side-lobe suppression' };
      antennaGroup.add(lobeMesh);
      lobeMeshRef.current = lobeMesh;
    }

    scene.add(antennaGroup);
  };

  // Three.js Mount & Animation Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x090e1a); // Slate-950 tone
    scene.fog = new THREE.FogExp2(0x090e1a, 0.035);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(6, 4, 7);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Studio Environment Reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Studio 3-Point Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.6);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(8, 12, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 30;
    const d = 5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
    rimLight.position.set(-8, -4, -6);
    scene.add(rimLight);

    // Ground Grid & Contact Shadow Plane
    const gridHelper = new THREE.GridHelper(16, 32, 0x334155, 0x1e293b);
    gridHelper.position.y = -1.8;
    scene.add(gridHelper);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxDistance = 25;
    controls.minDistance = 2;
    controls.maxPolarAngle = Math.PI / 2 + 0.1; // allow slightly below horizontal
    controlsRef.current = controls;

    // Raycasting for interactive element selection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      if (antennaGroupRef.current) {
        const intersects = raycaster.intersectObjects(antennaGroupRef.current.children, true);
        const hit = intersects.find(i => i.object.userData?.name);
        if (hit) {
          setHoveredPart(hit.object.userData.name);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          setHoveredPart(null);
          renderer.domElement.style.cursor = 'default';
        }
      }
    };

    const handlePointerClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      if (antennaGroupRef.current) {
        const intersects = raycaster.intersectObjects(antennaGroupRef.current.children, true);
        const hit = intersects.find(i => i.object.userData?.name);
        if (hit) {
          const info = {
            name: hit.object.userData.name,
            details: hit.object.userData.details || 'Parametric antenna sub-assembly'
          };
          setSelectedPart(info);
          if (onSelectElement) onSelectElement(info.name, info.details);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousemove', handlePointerMove);
    dom.addEventListener('click', handlePointerClick);

    // Responsive resize handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Initial 3D Model Build
    rebuild3DAntenna();

    // Render Loop
    let lastTime = performance.now();
    const animate = () => {
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (autoRotate && controlsRef.current) {
        antennaGroupRef.current?.rotateY(0.006);
      }

      // Gentle breathing pulse on radiation lobe
      if (lobeMeshRef.current) {
        const pulse = 1.0 + Math.sin(now * 0.002) * 0.04;
        lobeMeshRef.current.scale.set(1.3 * pulse, 1.3 * pulse, 1.3 * pulse);
      }

      controls.update();
      renderer.render(scene, camera);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    // Cleanup on unmount
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('mousemove', handlePointerMove);
      dom.removeEventListener('click', handlePointerClick);
      controls.dispose();
      renderer.dispose();
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
    };
  }, []);

  // Update 3D model whenever parameters change
  useEffect(() => {
    rebuild3DAntenna();
  }, [antennaType, yagiData, rhombicData, veeData, lpdaData, showRadiationLobe]);

  return (
    <div className="relative w-full h-[520px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left: Title & Live Part Readout */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col gap-1.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-white text-xs font-bold shadow-lg backdrop-blur-xs">
          <Compass className="w-4 h-4 text-sky-400" />
          <span>Three.js 3D Antenna CAD Studio</span>
          <span className="text-[10px] text-sky-300 font-mono bg-sky-950/80 px-2 py-0.5 rounded border border-sky-500/40 uppercase">
            {antennaType.toUpperCase()}
          </span>
        </div>

        {hoveredPart && (
          <div className="text-xs text-sky-300 font-medium bg-slate-900/90 border border-sky-500/30 px-3 py-1 rounded-md shadow-md">
            Hovered: <strong className="text-white">{hoveredPart}</strong>
          </div>
        )}
      </div>

      {/* Top Right: Camera Presets & Orbit Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 shadow-lg">
        <button
          onClick={() => setCameraPreset('iso')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            viewAngle === 'iso' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Perspective
        </button>
        <button
          onClick={() => setCameraPreset('top')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            viewAngle === 'top' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Top Plan
        </button>
        <button
          onClick={() => setCameraPreset('side')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            viewAngle === 'side' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Side Profile
        </button>
        <button
          onClick={() => setCameraPreset('front')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            viewAngle === 'front' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          End-Fire
        </button>

        <div className="w-[1px] h-4 bg-slate-700 mx-1" />

        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
            autoRotate
              ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
          }`}
          title="Toggle Auto-Rotation"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Selected Element Inspection Card (Appears when clicking any component) */}
      {selectedPart && (
        <div className="absolute top-16 left-4 z-20 max-w-sm bg-slate-900/95 border border-sky-500/50 rounded-xl p-3.5 shadow-2xl space-y-1 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Inspecting Component</span>
            <button
              onClick={() => setSelectedPart(null)}
              className="text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
          <h4 className="text-sm font-bold text-white">{selectedPart.name}</h4>
          <p className="text-xs text-slate-300 leading-relaxed">{selectedPart.details}</p>
        </div>
      )}

      {/* Unified Bottom Dock: Ergonomic Controls (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[92%] max-w-2xl bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span className="font-semibold text-white">Left Drag:</span> Orbit
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span className="font-semibold text-white">Right Drag:</span> Pan
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span className="font-semibold text-white">Scroll:</span> Zoom
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Click elements for specs</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300 font-mono">
            {showRadiationLobe ? '3D LOBE ON' : 'LOBE OFF'}
          </span>
        </div>
      </div>
    </div>
  );
};
