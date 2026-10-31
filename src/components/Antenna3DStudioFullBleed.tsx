import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Compass,
  RotateCw,
  Eye,
  Radio,
  Sliders,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Layers,
  Info,
  Ruler
} from 'lucide-react';
import {
  designYagiUda,
  designRhombic,
  designVee,
  designLPDA,
  YagiDesign,
  RhombicDesign,
  VeeDesign,
  LPDADesign
} from '../core/antennaEngine';

// Scratch math objects allocated once to avoid garbage collection in 60fps loop
const _vec3 = new THREE.Vector3();
const _vec3b = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetTarget = new THREE.Vector3();

// Procedural Contact Shadow Texture
function generateContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createRadialGradient(
    size / 2, size / 2, 10,
    size / 2, size / 2, size / 2
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
  gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.45)');
  gradient.addColorStop(0.65, 'rgba(0, 0, 0, 0.15)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Procedural Brushed Metal Bump Map
function generateBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const y = Math.random() * size;
    const opacity = 0.04 + Math.random() * 0.08;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${opacity})` : `rgba(0,0,0,${opacity})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 8);
  return texture;
}

export type AntennaType = 'yagi' | 'rhombic' | 'vee' | 'lpda' | 'dish';
export type MaterialFinish = 'aerospace-aluminum' | 'gold-plated' | 'anodized-titanium' | 'tactical-dark';

export const Antenna3DStudioFullBleed: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // UI state
  const [antennaType, setAntennaType] = useState<AntennaType>('yagi');
  const [materialFinish, setMaterialFinish] = useState<MaterialFinish>('aerospace-aluminum');
  const [explodedFactor, setExplodedFactor] = useState<number>(0.0);
  const [showRadiationLobe, setShowRadiationLobe] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(false);
  const [selectedPart, setSelectedPart] = useState<{ name: string; details: string; spec: string } | null>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string>('WiFi 2.4GHz (5-El)');

  // Parameters
  const [freqMhz, setFreqMhz] = useState<number>(2400);
  const [yagiElements, setYagiElements] = useState<number>(5);
  const [rhombicElev, setRhombicElev] = useState<number>(18.0);
  const [veeLegLambda, setVeeLegLambda] = useState<number>(3.0);
  const [lpdaMin, setLpdaMin] = useState<number>(100);
  const [lpdaMax, setLpdaMax] = useState<number>(500);

  // Sizing engines
  const yagi = designYagiUda(freqMhz, yagiElements);
  const rhombic = designRhombic(freqMhz > 100 ? 14.0 : freqMhz, rhombicElev);
  const vee = designVee(freqMhz > 100 ? 28.0 : freqMhz, veeLegLambda);
  const lpda = designLPDA(lpdaMin, lpdaMax);

  // References for Three.js instance
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const antennaGroupRef = useRef<THREE.Group | null>(null);
  const lobeMeshRef = useRef<THREE.Mesh | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Procedural Materials cache
  const materialsRef = useRef<{ [key: string]: THREE.Material }>({});

  // Exploded components list to smoothly damp in animation loop
  const explodedPartsRef = useRef<Array<{ mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }>>([]);

  // Camera transition targets for smooth exponential damping
  const cameraTargetRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; isTransitioning: boolean }>({
    pos: new THREE.Vector3(6, 3.8, 7),
    target: new THREE.Vector3(0, 0.4, 0),
    isTransitioning: false
  });

  // Switch camera view angle
  const transitionCameraTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
    cameraTargetRef.current.pos.copy(pos);
    cameraTargetRef.current.target.copy(target);
    cameraTargetRef.current.isTransitioning = true;
  };

  // Build Procedural Materials according to finish
  const updateMaterials = (finish: MaterialFinish) => {
    const bumpMap = generateBrushedMetalTexture();

    let mainColor = 0xd4d4d8; // Aerospace Aluminum
    let metalness = 0.92;
    let roughness = 0.22;

    if (finish === 'gold-plated') {
      mainColor = 0xf59e0b; // Gold
      metalness = 0.95;
      roughness = 0.16;
    } else if (finish === 'anodized-titanium') {
      mainColor = 0x6366f1; // Titanium Violet/Blue sheen
      metalness = 0.88;
      roughness = 0.26;
    } else if (finish === 'tactical-dark') {
      mainColor = 0x27272a; // Matte tactical dark
      metalness = 0.55;
      roughness = 0.45;
    }

    materialsRef.current = {
      primaryMetal: new THREE.MeshStandardMaterial({
        color: mainColor,
        metalness,
        roughness,
        bumpMap,
        bumpScale: 0.003
      }),
      feedCopper: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        metalness: 0.95,
        roughness: 0.18
      }),
      brassHardware: new THREE.MeshStandardMaterial({
        color: 0xeab308,
        metalness: 0.9,
        roughness: 0.25
      }),
      galvanizedSteel: new THREE.MeshStandardMaterial({
        color: 0x64748b,
        metalness: 0.8,
        roughness: 0.4
      }),
      dielectricPlastic: new THREE.MeshStandardMaterial({
        color: 0x18181b,
        metalness: 0.05,
        roughness: 0.7
      }),
      wireConductor: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.85,
        roughness: 0.25
      }),
      rfTermination: new THREE.MeshStandardMaterial({
        color: 0xef4444,
        metalness: 0.3,
        roughness: 0.6
      }),
      radiationLobe: new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.32,
        roughness: 0.15,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    };
  };

  // Build Composite 3-12 Part Antenna Models
  const rebuild3DScene = () => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (antennaGroupRef.current) {
      scene.remove(antennaGroupRef.current);
      antennaGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).geometry?.dispose();
        }
      });
    }

    const antennaGroup = new THREE.Group();
    antennaGroupRef.current = antennaGroup;
    explodedPartsRef.current = [];

    const mats = materialsRef.current;

    // Helper to register parts for smooth exploded-view animations
    const registerPart = (mesh: THREE.Object3D, explodeDir: THREE.Vector3, name: string, details: string, spec: string) => {
      mesh.userData = { name, details, spec };
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      explodedPartsRef.current.push({
        mesh,
        basePos: mesh.position.clone(),
        explodeDir: explodeDir.clone()
      });
      antennaGroup.add(mesh);
    };

    // 1. YAGI-UDA ANTENNA (Parasitic Linear Array)
    if (antennaType === 'yagi') {
      const boomLen = Math.max(3.8, yagi.totalBoomLengthM * 3);
      const boomRadius = 0.06;

      // Part 1: Primary Structural Boom (Aluminum square tube)
      const boomGeo = new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 16);
      boomGeo.rotateZ(Math.PI / 2);
      const boomMesh = new THREE.Mesh(boomGeo, mats.primaryMetal);
      registerPart(
        boomMesh,
        new THREE.Vector3(0, 0, 0),
        'Structural Aluminum Boom',
        'Main longitudinal square backbone supporting all array elements.',
        `Length: ${(yagi.totalBoomLengthM * 100).toFixed(1)} cm | Material: 6061-T6 Aluminum`
      );

      // Part 2: Tower Mast Clamp & Mounting Block
      const clampGeo = new THREE.BoxGeometry(0.38, 0.28, 0.32);
      const clampMesh = new THREE.Mesh(clampGeo, mats.galvanizedSteel);
      clampMesh.position.set(-boomLen * 0.15, -0.06, 0);
      registerPart(
        clampMesh,
        new THREE.Vector3(0, -0.4, 0),
        'Mast Clamp & U-Bolt Assembly',
        'Heavy-duty cast clamp mounting antenna boom to vertical tower pipe.',
        'Fits 2" O.D. tower mast with dual stainless steel serrated U-bolts'
      );

      // Part 3: Tower Section Pipe
      const pipeGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.8, 16);
      const pipeMesh = new THREE.Mesh(pipeGeo, mats.galvanizedSteel);
      pipeMesh.position.set(-boomLen * 0.15, -1.5, 0);
      registerPart(
        pipeMesh,
        new THREE.Vector3(0, -0.8, 0),
        'Vertical Tower Mast Pipe',
        'Rigid structural tower support grounded to earth busbar.',
        'High-tensile hot-dip galvanized mast'
      );

      // Part 4: Parasitic Reflector Rod (Inductive lagging element)
      const refX = -boomLen * 0.42;
      const refLen = Math.min(4.2, yagi.reflectorLengthM * 4.2);
      const refGeo = new THREE.CylinderGeometry(0.038, 0.038, refLen, 16);
      const refMesh = new THREE.Mesh(refGeo, mats.primaryMetal);
      refMesh.position.set(refX, 0, 0);
      registerPart(
        refMesh,
        new THREE.Vector3(-0.6, 0, 0),
        'Parasitic Reflector Element',
        '5% longer than driven dipole; phase-lags re-radiation to mirror wave forward.',
        `Length: ${(yagi.reflectorLengthM * 100).toFixed(1)} cm (0.495λ) | Spacing: ${(yagi.reflectorSpacingM * 100).toFixed(1)} cm`
      );

      // Part 5: Reflector Insulating Saddle Mount
      const refSaddleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
      const refSaddle = new THREE.Mesh(refSaddleGeo, mats.dielectricPlastic);
      refSaddle.position.set(refX, 0, 0);
      registerPart(
        refSaddle,
        new THREE.Vector3(-0.3, 0.2, 0),
        'Reflector Mounting Saddle',
        'UV-stabilized Delrin clamp isolating element from electrical noise.',
        'High dielectric withstand clamp'
      );

      // Part 6: Driven Element (Active Folded Dipole)
      const drvX = refX + Math.max(0.7, yagi.reflectorSpacingM * 3);
      const drvLen = Math.min(3.9, yagi.drivenElementLengthM * 4.2);
      const drvGeo = new THREE.CylinderGeometry(0.036, 0.036, drvLen, 16);
      const drvMesh = new THREE.Mesh(drvGeo, mats.primaryMetal);
      drvMesh.position.set(drvX, 0, 0);
      registerPart(
        drvMesh,
        new THREE.Vector3(0, 0.5, 0),
        'Driven Resonant Dipole (Feed Element)',
        'Directly connected to RF transmitter feedline; converts RF voltages to propagating waves.',
        `Length: ${(yagi.drivenElementLengthM * 100).toFixed(1)} cm (0.473λ) | Impedance: 50Ω balanced`
      );

      // Part 7: Weatherproof Balun Box & Coaxial Connector
      const balunGeo = new THREE.BoxGeometry(0.24, 0.18, 0.2);
      const balunMesh = new THREE.Mesh(balunGeo, mats.dielectricPlastic);
      balunMesh.position.set(drvX, -0.06, 0);
      registerPart(
        balunMesh,
        new THREE.Vector3(0, -0.4, 0.3),
        '1:1 Coaxial Balun Enclosure',
        'Balances current between unbalanced coax cable and balanced dipole arms.',
        'Sealed IP67 aluminum housing with N-type female gold-plated jack'
      );

      // Part 8: Brass Feed Terminals & Screws
      const brassGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10);
      const brass1 = new THREE.Mesh(brassGeo, mats.brassHardware);
      brass1.position.set(drvX, 0.1, 0.1);
      registerPart(
        brass1,
        new THREE.Vector3(0, 0.3, 0.3),
        'Feedline Terminals & Lugs',
        'Direct connection point for antenna coaxial center conductor and braid.',
        'Gold-plated high-Q terminal studs'
      );

      // Parts 9+: Directors (1 to 6 elements)
      let curX = drvX;
      yagi.directors.forEach((d, idx) => {
        curX += Math.max(0.65, d.spacingM * 3);
        const dLen = Math.min(3.6, d.lengthM * 4.2);
        const dGeo = new THREE.CylinderGeometry(0.032, 0.032, dLen, 16);
        const dMesh = new THREE.Mesh(dGeo, mats.primaryMetal);
        dMesh.position.set(curX, 0, 0);
        registerPart(
          dMesh,
          new THREE.Vector3(0.3 * (idx + 1), 0, 0),
          `Parasitic Director #${d.directorNumber}`,
          'Capacitive element shorter than resonant length; pulls and focuses wave forward along boom.',
          `Length: ${(d.lengthM * 100).toFixed(1)} cm (~0.44λ) | Gain Contribution: +${(1.2 - idx * 0.15).toFixed(2)} dB`
        );
      });

      // Part 10: High-Gain Forward Radiation Indicator Arrow
      const arrowGeo = new THREE.ConeGeometry(0.14, 0.4, 16);
      arrowGeo.rotateZ(-Math.PI / 2);
      const arrowMesh = new THREE.Mesh(arrowGeo, mats.feedCopper);
      arrowMesh.position.set(curX + 0.65, 0, 0);
      registerPart(
        arrowMesh,
        new THREE.Vector3(0.8, 0, 0),
        'Main Beam Radiation Vector',
        'Axis of maximum forward directivity and highest signal radiation intensity.',
        `Forward Directivity: +${yagi.estimatedGainDbi} dBi | Front-to-Back Ratio: ~22 dB`
      );
    }

    // 2. TRAVELLING-WAVE RHOMBIC ANTENNA
    else if (antennaType === 'rhombic') {
      const scale = 3.0;
      const pFeed = new THREE.Vector3(-scale * 1.6, 1.0, 0);
      const pNorth = new THREE.Vector3(0, 1.0, scale * 1.1);
      const pSouth = new THREE.Vector3(0, 1.0, -scale * 1.1);
      const pTerm = new THREE.Vector3(scale * 1.6, 1.0, 0);

      // 4 Guyed Lattice Corner Towers
      [pFeed, pNorth, pSouth, pTerm].forEach((pt, idx) => {
        const mastGeo = new THREE.CylinderGeometry(0.07, 0.1, 2.0, 12);
        const mast = new THREE.Mesh(mastGeo, mats.galvanizedSteel);
        mast.position.set(pt.x, 1.0, pt.z);
        registerPart(
          mast,
          new THREE.Vector3(pt.x * 0.2, 0, pt.z * 0.2),
          `Corner Suspension Mast #${idx + 1}`,
          `Structural steel mast supporting diamond wire array at ${rhombic.heightAboveGroundM}m elevation.`,
          `Tower Height: ${rhombic.heightAboveGroundM}m AGL | Balanis optimum: h = λ / (4 sinΔ)`
        );

        // Guy wires
        [-1, 1].forEach((dir) => {
          const wirePoints = [
            new THREE.Vector3(pt.x, 1.9, pt.z),
            new THREE.Vector3(pt.x + dir * 1.0, 0, pt.z + dir * 1.0)
          ];
          const lineGeo = new THREE.BufferGeometry().setFromPoints(wirePoints);
          const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x475569 }));
          antennaGroup.add(line);
        });
      });

      // 4 Travelling-Wave Wire Legs
      const addLeg = (p1: THREE.Vector3, p2: THREE.Vector3, name: string, dir: THREE.Vector3) => {
        const curve = new THREE.LineCurve3(p1, p2);
        const tube = new THREE.TubeGeometry(curve, 24, 0.03, 8, false);
        const mesh = new THREE.Mesh(tube, mats.wireConductor);
        registerPart(
          mesh,
          dir,
          name,
          `Non-resonant wire leg carrying pure travelling wave with forward wave reinforcement.`,
          `Leg Length: ${rhombic.legLengthM} m (${rhombic.legLengthInWavelengths}λ) | Balanis eq: l = λ / (2 sin²Δ)`
        );
      };

      addLeg(pFeed, pNorth, 'Rhombic Wire Leg 1 (Feed to North Apex)', new THREE.Vector3(-0.3, 0.2, 0.3));
      addLeg(pNorth, pTerm, 'Rhombic Wire Leg 2 (North Apex to Term.)', new THREE.Vector3(0.3, 0.2, 0.3));
      addLeg(pFeed, pSouth, 'Rhombic Wire Leg 3 (Feed to South Apex)', new THREE.Vector3(-0.3, 0.2, -0.3));
      addLeg(pSouth, pTerm, 'Rhombic Wire Leg 4 (South Apex to Term.)', new THREE.Vector3(0.3, 0.2, -0.3));

      // Feed Box (600Ω Balanced Transmission Line)
      const feedBox = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), mats.brassHardware);
      feedBox.position.copy(pFeed);
      registerPart(
        feedBox,
        new THREE.Vector3(-0.5, 0, 0),
        '600Ω Balanced Line Matching Box',
        'Terminates open-wire ladder transmission line from transmitter.',
        'Characteristic Impedance: 600Ω balanced | Surge rated'
      );

      // Terminating Resistor (800Ω Non-Inductive Load)
      const resMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.45, 16), mats.rfTermination);
      resMesh.rotateZ(Math.PI / 2);
      resMesh.position.copy(pTerm);
      registerPart(
        resMesh,
        new THREE.Vector3(0.5, 0, 0),
        '800Ω Non-Inductive Absorber Resistor',
        'Absorbs backward travelling energy to eliminate standing waves and produce sharp forward beam.',
        `Resistance: ${rhombic.terminatingResistorOhms} Ω | Power Rating: 2 kW Continuous Dissipation`
      );
    }

    // 3. TRAVELLING-WAVE VEE ANTENNA
    else if (antennaType === 'vee') {
      const scale = 3.2;
      const angleRad = (vee.includedAngleDeg * Math.PI) / 360;
      const pApex = new THREE.Vector3(-scale, 1.1, 0);
      const pArm1 = new THREE.Vector3(scale, 1.1, Math.sin(angleRad) * scale * 2.2);
      const pArm2 = new THREE.Vector3(scale, 1.1, -Math.sin(angleRad) * scale * 2.2);

      // Apex Mast
      const apexMast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.4, 16), mats.galvanizedSteel);
      apexMast.position.set(pApex.x, 1.1, pApex.z);
      registerPart(
        apexMast,
        new THREE.Vector3(-0.4, 0, 0),
        'Central Apex Suspension Mast',
        'Supports balun transformer and apex suspension halyards.',
        'High-capacity guyed tower'
      );

      // 2 Outrigger Anchors
      [pArm1, pArm2].forEach((pt, i) => {
        const outMast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.0, 12), mats.galvanizedSteel);
        outMast.position.set(pt.x, 1.0, pt.z);
        registerPart(
          outMast,
          new THREE.Vector3(0.4, 0, i === 0 ? 0.4 : -0.4),
          `Vee Outrigger Anchor #${i + 1}`,
          'Maintains precise wire tension and apex spread angle ψ.',
          `Anchor Height: 20m AGL | Spread Angle: ${vee.includedAngleDeg}°`
        );
      });

      // Vee Wires
      const addVeeWire = (p1: THREE.Vector3, p2: THREE.Vector3, name: string, dir: THREE.Vector3) => {
        const curve = new THREE.LineCurve3(p1, p2);
        const tube = new THREE.TubeGeometry(curve, 20, 0.032, 8, false);
        const mesh = new THREE.Mesh(tube, mats.wireConductor);
        registerPart(
          mesh,
          dir,
          name,
          'Travelling-wave wire arm angled so internal radiation lobes constructively align along center axis.',
          `Leg Length: ${vee.legLengthM} m (${vee.legLengthWavelengths}λ) | Directivity: +${vee.estimatedGainDbi} dBi`
        );
      };

      addVeeWire(pApex, pArm1, 'Vee Arm A (North Branch)', new THREE.Vector3(0, 0.3, 0.4));
      addVeeWire(pApex, pArm2, 'Vee Arm B (South Branch)', new THREE.Vector3(0, 0.3, -0.4));

      // Apex Transformer Box
      const apexBox = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.3), mats.brassHardware);
      apexBox.position.copy(pApex);
      registerPart(
        apexBox,
        new THREE.Vector3(-0.3, 0.2, 0),
        'Apex Broadband Matching Transformer',
        'Steps 50Ω feedline to high-impedance wire apex.',
        'Broadband 9:1 ferrite toroid transformer'
      );
    }

    // 4. LOG-PERIODIC DIPOLE ARRAY (LPDA)
    else if (antennaType === 'lpda') {
      const boomLen = Math.max(3.8, lpda.boomLengthM * 1.6);
      const boomRadius = 0.045;

      // Part 1: Upper Phase Boom
      const upperBoomGeo = new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 16);
      upperBoomGeo.rotateZ(Math.PI / 2);
      const upperBoom = new THREE.Mesh(upperBoomGeo, mats.primaryMetal);
      upperBoom.position.set(0, 0.09, 0);
      registerPart(
        upperBoom,
        new THREE.Vector3(0, 0.3, 0),
        'Upper Transmission Line & Boom',
        'Serves dual role as upper structural boom and RF balanced phase transmission line.',
        'Extruded 6061-T6 seamless aluminum conductor'
      );

      // Part 2: Lower Phase Boom
      const lowerBoomGeo = new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 16);
      lowerBoomGeo.rotateZ(Math.PI / 2);
      const lowerBoom = new THREE.Mesh(lowerBoomGeo, mats.primaryMetal);
      lowerBoom.position.set(0, -0.09, 0);
      registerPart(
        lowerBoom,
        new THREE.Vector3(0, -0.3, 0),
        'Lower Transmission Line & Boom',
        'Parallel transmission line feeding alternate dipoles with 180° transposition.',
        'Impedance matched dual-boom feeder'
      );

      // Part 3: Mast Mount Bracket
      const clampMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.28), mats.galvanizedSteel);
      clampMesh.position.set(-boomLen * 0.25, 0, 0);
      registerPart(
        clampMesh,
        new THREE.Vector3(-0.4, 0, 0),
        'Rear Center-of-Gravity Mast Mount',
        'Provides mechanical balance on the tower mast.',
        'Cast aluminum alloy clamp'
      );

      // Part 4: Tapered Elements (up to 12 dipoles)
      const elementsToShow = lpda.elements.slice(0, 12);
      const maxL = elementsToShow[0]?.lengthM || 1;

      elementsToShow.forEach((el, i) => {
        const frac = i / (elementsToShow.length - 1 || 1);
        const xPos = -boomLen * 0.44 + frac * (boomLen * 0.88);
        const span = (el.lengthM / maxL) * 3.4;

        const elGeo = new THREE.CylinderGeometry(0.03 - i * 0.001, 0.03 - i * 0.001, Math.max(0.6, span), 14);
        const elMesh = new THREE.Mesh(elGeo, mats.primaryMetal);
        // Alternating boom attachment for 180° phase flip
        elMesh.position.set(xPos, i % 2 === 0 ? 0.09 : -0.09, 0);
        registerPart(
          elMesh,
          new THREE.Vector3(0, i % 2 === 0 ? 0.4 : -0.4, 0),
          `Log-Periodic Dipole #${el.index}`,
          `Active resonant zone slides automatically along the boom as operating frequency varies.`,
          `Length: ${(el.lengthM * 100).toFixed(1)} cm | Spacing τ: ${lpda.tau} | Active at: ${(
            (lpda.fMinMhz * Math.pow(lpda.fMaxMhz / lpda.fMinMhz, 1 - frac))
          ).toFixed(0)} MHz`
        );

        // Insulating standoff spacer
        const spacer = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8), mats.dielectricPlastic);
        spacer.position.set(xPos, 0, 0);
        registerPart(
          spacer,
          new THREE.Vector3(0, 0, 0.2),
          `Dielectric Standoff #${el.index}`,
          'Maintains precise transmission line spacing and electrical isolation.',
          'Virgin PTFE Teflon insulator'
        );
      });

      // Front Apex Coaxial Port
      const apexPort = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.22, 14), mats.brassHardware);
      apexPort.rotateZ(Math.PI / 2);
      apexPort.position.set(boomLen * 0.46, 0, 0);
      registerPart(
        apexPort,
        new THREE.Vector3(0.5, 0, 0),
        'Apex Coaxial Input Connector',
        'RF energy enters at high-frequency apex and travels rearward down transposed boom.',
        'Precision 50Ω N-type connector'
      );
    }

    // 5. PARABOLIC DISH (Optional 5th antenna type)
    else if (antennaType === 'dish') {
      const dishRadius = 1.8;
      const dishDepth = 0.45;

      // Parabolic surface via LatheGeometry
      const points: THREE.Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const r = (i / 24) * dishRadius;
        // Parabola equation: y = r^2 / (4 * f), f = focus
        const f = (dishRadius * dishRadius) / (4 * dishDepth);
        const y = (r * r) / (4 * f);
        points.push(new THREE.Vector2(r, y));
      }

      const dishGeo = new THREE.LatheGeometry(points, 32);
      dishGeo.rotateZ(Math.PI / 2);
      const dishMesh = new THREE.Mesh(dishGeo, mats.primaryMetal);
      dishMesh.position.set(-0.3, 0.8, 0);
      registerPart(
        dishMesh,
        new THREE.Vector3(-0.4, 0, 0),
        'High-Efficiency Parabolic Reflector Surface',
        'Focuses incoming plane waves onto feedhorn focal point.',
        `Diameter: 1.2 m | Gain: +28.5 dBi @ 5.8 GHz | F/D Ratio: 0.38`
      );

      // Feedhorn & 3 Strut Legs
      const feedHorn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 16), mats.feedCopper);
      feedHorn.rotateZ(Math.PI / 2);
      feedHorn.position.set(0.65, 0.8, 0);
      registerPart(
        feedHorn,
        new THREE.Vector3(0.5, 0, 0),
        'Pyramidal Feedhorn & Sub-Reflector',
        'Illuminates dish with spherical wavefront matched to edge taper.',
        'Broadband scalar ring horn feed'
      );

      // 3 Support Struts
      for (let a = 0; a < 3; a++) {
        const rad = (a * 120 * Math.PI) / 180;
        const strutCurve = new THREE.LineCurve3(
          new THREE.Vector3(0.65, 0.8, 0),
          new THREE.Vector3(-0.1, 0.8 + Math.cos(rad) * dishRadius * 0.9, Math.sin(rad) * dishRadius * 0.9)
        );
        const strut = new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 12, 0.02, 6, false), mats.galvanizedSteel);
        registerPart(
          strut,
          new THREE.Vector3(0, Math.cos(rad) * 0.3, Math.sin(rad) * 0.3),
          `Feed Support Strut #${a + 1}`,
          'Thin aerodynamic support arm minimizing aperture blockage.',
          'Low-drag stainless steel rod'
        );
      }
    }

    // 3D RADIATION POWER PATTERN LOBE
    if (showRadiationLobe) {
      const lobeGeo = new THREE.SphereGeometry(1, 36, 28);
      const pos = lobeGeo.attributes.position;

      // Sculpt sphere into a realistic high-gain directional beam with minor side/back lobes
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);

        const r = Math.sqrt(x * x + y * y + z * z);
        const theta = Math.acos(y / (r || 1));
        const phi = Math.atan2(z, x); // forward along +X

        // Forward main lobe
        const forward = Math.max(0, Math.cos(phi)) * Math.sin(theta);
        const mainLobe = Math.pow(forward, 2.8) * 2.6;

        // Minor rear backlobe
        const backward = Math.max(0, -Math.cos(phi)) * Math.sin(theta);
        const backLobe = Math.pow(backward, 2.0) * 0.45;

        // Side lobes
        const sideLobes = Math.abs(Math.sin(phi * 2)) * Math.sin(theta) * 0.3;

        const gainFactor = 0.35 + mainLobe + backLobe + sideLobes;
        pos.setXYZ(i, x * gainFactor, y * gainFactor * 0.85, z * gainFactor * 0.85);
      }

      lobeGeo.computeVertexNormals();

      const lobeMesh = new THREE.Mesh(lobeGeo, mats.radiationLobe);
      lobeMesh.position.set(1.5, 0.5, 0);
      lobeMesh.scale.set(1.3, 1.3, 1.3);
      lobeMesh.userData = {
        name: '3D Directional Radiation Lobe Envelope',
        details: 'Visualizes 3D beam directivity, 3dB beamwidth, and spatial energy concentration.',
        spec: 'Front-to-back ratio: ~24 dB | Azimuth HPBW: ~32°'
      };
      antennaGroup.add(lobeMesh);
      lobeMeshRef.current = lobeMesh;
    }

    scene.add(antennaGroup);
  };

  // Mount Three.js Scene Lifecycle
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Detect Software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // Scene setup with atmospheric fog matching slate-950
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const bgCol = new THREE.Color(0x090e1a);
    scene.background = bgCol;
    scene.fog = new THREE.FogExp2(0x090e1a, 0.038);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(6, 3.8, 7);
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

    // Studio Lighting Rig
    // Warm Key Light with tight shadow frustum
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.7);
    keyLight.position.set(7, 11, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    const d = 5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    // Cool Hemisphere Fill Light
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.7);
    scene.add(hemiLight);

    // Rim/Back Light
    const rimLight = new THREE.DirectionalLight(0x0284c7, 0.85);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    // Ground Plane with Soft Contact Shadow
    const shadowGeo = new THREE.PlaneGeometry(12, 12);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: generateContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.65
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.78;
    scene.add(shadowPlane);

    // Fine Technical Grid Plane
    const grid = new THREE.GridHelper(16, 32, 0x334155, 0x1e293b);
    grid.position.y = -1.79;
    scene.add(grid);

    // OrbitControls with exponential damping
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 30;
    controls.minDistance = 2;
    controls.target.set(0, 0.4, 0);
    controlsRef.current = controls;

    // Raycaster for hover & click inspection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      if (antennaGroupRef.current) {
        const hits = raycaster.intersectObjects(antennaGroupRef.current.children, true);
        const hit = hits.find(h => h.object.userData?.name);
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
        const hits = raycaster.intersectObjects(antennaGroupRef.current.children, true);
        const hit = hits.find(h => h.object.userData?.name);
        if (hit) {
          setSelectedPart({
            name: hit.object.userData.name,
            details: hit.object.userData.details || 'Parametric sub-assembly',
            spec: hit.object.userData.spec || ''
          });
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousemove', handlePointerMove);
    dom.addEventListener('click', handlePointerClick);

    // Resize
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Initialize materials and model
    updateMaterials(materialFinish);
    rebuild3DScene();

    // 60 FPS Render Loop with exponential damping and zero GC
    let lastTime = performance.now();
    const animate = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth camera transition if active
      if (cameraTargetRef.current.isTransitioning && camera && controls) {
        camera.position.lerp(cameraTargetRef.current.pos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(cameraTargetRef.current.target, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(cameraTargetRef.current.pos) < 0.05) {
          cameraTargetRef.current.isTransitioning = false;
        }
      }

      // Auto rotation
      if (autoRotate && antennaGroupRef.current) {
        antennaGroupRef.current.rotateY(0.007);
      }

      // Smooth exploded-view displacement
      if (explodedPartsRef.current.length > 0) {
        const targetFactor = explodedFactor;
        explodedPartsRef.current.forEach(({ mesh, basePos, explodeDir }) => {
          _targetPos.copy(basePos).addScaledVector(explodeDir, targetFactor * 2.2);
          mesh.position.lerp(_targetPos, 1 - Math.exp(-10 * dt));
        });
      }

      // Lobe pulse animation
      if (lobeMeshRef.current) {
        const pulse = 1.0 + Math.sin(now * 0.0025) * 0.035;
        lobeMeshRef.current.scale.set(1.3 * pulse, 1.3 * pulse, 1.3 * pulse);
      }

      controls.update();
      renderer.render(scene, camera);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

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

  // Update materials when finish changes
  useEffect(() => {
    updateMaterials(materialFinish);
    rebuild3DScene();
  }, [materialFinish]);

  // Rebuild 3D scene when parameters change
  useEffect(() => {
    rebuild3DScene();
  }, [antennaType, freqMhz, yagiElements, rhombicElev, veeLegLambda, lpdaMin, lpdaMax, showRadiationLobe]);

  // Presets selector
  const applyPreset = (preset: string) => {
    setActivePreset(preset);
    if (preset === 'WiFi 2.4GHz (5-El)') {
      setAntennaType('yagi');
      setFreqMhz(2400);
      setYagiElements(5);
    } else if (preset === 'UHF 433MHz (3-El)') {
      setAntennaType('yagi');
      setFreqMhz(433);
      setYagiElements(3);
    } else if (preset === '14MHz Rhombic DX') {
      setAntennaType('rhombic');
      setFreqMhz(14.0);
      setRhombicElev(18.0);
    } else if (preset === '28MHz Vee 10m') {
      setAntennaType('vee');
      setFreqMhz(28.0);
      setVeeLegLambda(3.0);
    } else if (preset === 'VHF/UHF Log-Periodic') {
      setAntennaType('lpda');
      setLpdaMin(100);
      setLpdaMax(500);
    } else if (preset === '5.8GHz Parabolic Dish') {
      setAntennaType('dish');
      setFreqMhz(5800);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-[640px] sm:h-[720px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950 flex flex-col select-none">
      {/* Three.js Canvas Mount */}
      <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left: Minimal Spec Badge & Live Part Inspector */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none flex flex-col gap-2 max-w-sm">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/95 border border-slate-800 text-white text-xs font-bold shadow-xl">
          <Compass className="w-4 h-4 text-sky-400" />
          <span>Three.js 3D Antenna Studio</span>
          <span className="px-2 py-0.5 rounded-md bg-sky-950 border border-sky-400/30 text-sky-300 text-[10px] font-mono uppercase">
            {antennaType}
          </span>
        </div>

        {/* Hover Readout */}
        {hoveredPart && (
          <div className="text-xs text-sky-300 font-semibold bg-slate-900/90 border border-sky-500/30 px-3 py-1.5 rounded-lg shadow-lg">
            Component: <span className="text-white">{hoveredPart}</span>
          </div>
        )}

        {/* Selected Part Spec Card */}
        {selectedPart && (
          <div className="pointer-events-auto bg-slate-900/95 border border-sky-500/50 rounded-xl p-4 shadow-2xl space-y-1.5 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Engineering Specs</span>
              <button
                onClick={() => setSelectedPart(null)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer p-0.5"
              >
                ✕
              </button>
            </div>
            <h4 className="text-sm font-bold text-white">{selectedPart.name}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{selectedPart.details}</p>
            {selectedPart.spec && (
              <div className="text-[11px] font-mono text-emerald-400 bg-slate-950 px-2 py-1 rounded border border-slate-800 mt-1">
                {selectedPart.spec}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Top Right: Camera Presets & Orbit Toolbar */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-slate-900/95 p-1.5 rounded-xl border border-slate-800 shadow-xl">
        <button
          onClick={() => transitionCameraTo(new THREE.Vector3(6, 3.8, 7), new THREE.Vector3(0, 0.4, 0))}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          Perspective
        </button>
        <button
          onClick={() => transitionCameraTo(new THREE.Vector3(0, 11, 0.01), new THREE.Vector3(0, 0, 0))}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          Top Plan
        </button>
        <button
          onClick={() => transitionCameraTo(new THREE.Vector3(0, 0.4, 10), new THREE.Vector3(0, 0.4, 0))}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          Elevation
        </button>
        <button
          onClick={() => transitionCameraTo(new THREE.Vector3(10, 0.4, 0), new THREE.Vector3(0, 0.4, 0))}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          End-Fire
        </button>

        <div className="w-[1px] h-4 bg-slate-700 mx-1" />

        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
            autoRotate
              ? 'bg-sky-500/20 border-sky-400 text-sky-300'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
          }`}
          title="Auto-Rotate Antenna"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Unified Bottom Control Dock (<= 15% Viewport Footprint, Zero Viewport Occlusion) */}
      <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[95%] max-w-4xl transition-all duration-300 ${
        isDockCollapsed ? 'translate-y-[85%]' : 'translate-y-0'
      }`}>
        {/* Collapse / Expand Tab */}
        <div className="flex justify-center -mb-px">
          <button
            onClick={() => setIsDockCollapsed(!isDockCollapsed)}
            className="px-4 py-1 rounded-t-xl bg-slate-900/95 border-t border-x border-slate-800 text-slate-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            {isDockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-sky-400" />
                <span>Show Antenna Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-sky-400" />
                <span>Hide Controls (Cinema Mode)</span>
              </>
            )}
          </button>
        </div>

        {/* Main Dock Container */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 shadow-2xl space-y-3.5 backdrop-none">
          {/* Top Row: Antenna Type Tabs & Quick Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            {/* Antenna Type Pills */}
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1 overflow-x-auto">
              {(['yagi', 'rhombic', 'vee', 'lpda', 'dish'] as AntennaType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setAntennaType(t);
                    if (t === 'yagi') applyPreset('WiFi 2.4GHz (5-El)');
                    else if (t === 'rhombic') applyPreset('14MHz Rhombic DX');
                    else if (t === 'vee') applyPreset('28MHz Vee 10m');
                    else if (t === 'lpda') applyPreset('VHF/UHF Log-Periodic');
                    else if (t === 'dish') applyPreset('5.8GHz Parabolic Dish');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    antennaType === t
                      ? 'bg-sky-500 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t === 'dish' ? 'Parabolic' : t}
                </button>
              ))}
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-slate-500 font-semibold">Preset:</span>
              {[
                'WiFi 2.4GHz (5-El)',
                'UHF 433MHz (3-El)',
                '14MHz Rhombic DX',
                '28MHz Vee 10m',
                'VHF/UHF Log-Periodic',
                '5.8GHz Parabolic Dish'
              ].map(p => (
                <button
                  key={p}
                  onClick={() => applyPreset(p)}
                  className={`px-2.5 py-1 rounded-md text-xs whitespace-nowrap border cursor-pointer ${
                    activePreset === p
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Middle Row: Exploded View Slider + Material Finishes + Radiation Lobe Switch */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 items-center text-xs">
            {/* Exploded View Slider */}
            <div>
              <label className="text-slate-300 font-semibold flex justify-between mb-1">
                <span>Exploded View</span>
                <span className="text-sky-400 font-mono">{(explodedFactor * 100).toFixed(0)}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explodedFactor}
                onChange={(e) => setExplodedFactor(parseFloat(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Material Finish Swatches */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">PBR Surface Finish</label>
              <div className="flex gap-1.5">
                {[
                  { id: 'aerospace-aluminum', label: 'Aluminum', col: '#d4d4d8' },
                  { id: 'gold-plated', label: 'Gold', col: '#f59e0b' },
                  { id: 'anodized-titanium', label: 'Titanium', col: '#6366f1' },
                  { id: 'tactical-dark', label: 'Tactical', col: '#27272a' }
                ].map(fin => (
                  <button
                    key={fin.id}
                    onClick={() => setMaterialFinish(fin.id as MaterialFinish)}
                    className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                      materialFinish === fin.id
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: fin.col }} />
                    <span>{fin.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3D Radiation Lobe Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRadiationLobe(!showRadiationLobe)}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  showRadiationLobe
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Radio className="w-3.5 h-3.5 text-sky-400" />
                <span>3D Radiation Lobe ({showRadiationLobe ? 'ON' : 'OFF'})</span>
              </button>
            </div>

            {/* Live Antenna Sizing Metric Card */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Calculated Gain</span>
                <span className="text-sm font-extrabold text-emerald-400 font-mono">
                  +{antennaType === 'yagi' ? yagi.estimatedGainDbi : antennaType === 'rhombic' ? rhombic.estimatedDirectivityDb : antennaType === 'vee' ? vee.estimatedGainDbi : antennaType === 'dish' ? '28.5' : '10.5'} dBi
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Span / Boom</span>
                <span className="text-xs font-bold text-white font-mono">
                  {antennaType === 'yagi' ? `${(yagi.totalBoomLengthM * 100).toFixed(1)} cm` : antennaType === 'rhombic' ? `${rhombic.legLengthM} m` : antennaType === 'vee' ? `${vee.legLengthM} m` : antennaType === 'dish' ? '1.2 m' : `${lpda.boomLengthM} m`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
