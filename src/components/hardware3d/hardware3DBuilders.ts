import * as THREE from 'three';
import type { Hardware3DModelId } from '@/types/course';
import {
  getCmosBatteryTexture,
  getCpuIhsTexture,
  getGoldPinsTexture,
  getGpuBackplateTexture,
  getHddPlatterTexture,
  getHoneycombGrilleTexture,
  getMonitorScreenTexture,
  getMotherboardPcbTexture,
  getNvmeStickerTexture,
  getPsuLabelTexture,
  getRamSpreaderTexture,
  getSiliconDieTexture,
} from './hardwareTextures';
import {
  createBraidedCable,
  createCopperHeatpipe,
  createRealFan,
  createSmdCapacitorBank,
  makeMat,
  makeRoundedBox,
} from './hardwarePrimitives';

function addTaggedMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  partId: string,
  pos: [number, number, number],
  explodeOffset: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.userData = {
    ...mesh.userData,
    partId,
    basePos: new THREE.Vector3(...pos),
    explodeOffset: new THREE.Vector3(...explodeOffset),
  };
  parent.add(mesh);
  return mesh;
}

function addPartGroup(
  parent: THREE.Object3D,
  partId: string,
  pos: [number, number, number],
  explodeOffset: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  g.userData = {
    partId,
    basePos: new THREE.Vector3(...pos),
    explodeOffset: new THREE.Vector3(...explodeOffset),
  };
  parent.add(g);
  return g;
}

function tagDescendants(obj: THREE.Object3D, partId: string) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.partId = partId;
    }
  });
}

function buildCpuModel(): THREE.Group {
  const root = new THREE.Group();

  // Multi-layer fiberglass substrate PCB
  const pcb = addPartGroup(root, 'cpu-lga', [0, -0.26, 0], [0, -0.75, 0]);
  pcb.add(
    new THREE.Mesh(
      makeRoundedBox(2.6, 0.12, 2.6, 0.03, 2),
      makeMat({ color: 0x065f46, metalness: 0.2, roughness: 0.58 })
    )
  );
  // Side keying notches
  const notchMat = makeMat({ color: 0x0f172a, roughness: 0.7 });
  for (const nx of [-1.26, 1.26]) {
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.24), notchMat);
    notch.position.set(nx, 0, -0.55);
    pcb.add(notch);
  }
  // Tiny perimeter SMD decoupling capacitors on substrate
  const smdMat = makeMat({ color: 0xd97706, metalness: 0.6, roughness: 0.35 });
  for (let i = -0.95; i <= 0.95; i += 0.22) {
    for (const edgeZ of [-1.14, 1.14]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.05), smdMat);
      cap.position.set(i, 0.07, edgeZ);
      pcb.add(cap);
    }
  }
  // Gold LGA contact array underside
  const padMat = makeMat({ color: 0xf59e0b, metalness: 0.9, roughness: 0.22 });
  for (let x = -1.04; x <= 1.04; x += 0.26) {
    for (let z = -1.04; z <= 1.04; z += 0.26) {
      if (Math.abs(x) < 0.32 && Math.abs(z) < 0.32) continue;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.15), padMat);
      pad.position.set(x, -0.075, z);
      pcb.add(pad);
    }
  }
  tagDescendants(pcb, 'cpu-lga');

  // Compute Core + L3 Cache Silicon Die with lithography texture
  addTaggedMesh(
    root,
    makeRoundedBox(1.18, 0.1, 0.92, 0.015, 2),
    makeMat({
      color: 0x60a5fa,
      map: getSiliconDieTexture('cpu'),
      metalness: 0.85,
      roughness: 0.16,
    }),
    'cpu-die',
    [-0.26, -0.1, 0],
    [0, 0.15, 0]
  );

  // Integrated Memory Controller / I/O Chiplet Die
  addTaggedMesh(
    root,
    makeRoundedBox(0.62, 0.095, 0.92, 0.015, 2),
    makeMat({
      color: 0xa78bfa,
      map: getSiliconDieTexture('cpu'),
      metalness: 0.8,
      roughness: 0.2,
    }),
    'cpu-imc',
    [0.72, -0.1, 0],
    [0.55, 0.2, 0]
  );

  // Stepped Nickel-Plated Copper IHS Heatspreader with laser-etched markings
  const ihs = addPartGroup(root, 'cpu-ihs', [0, 0.22, 0], [0, 1.25, 0]);
  const baseLip = new THREE.Mesh(
    makeRoundedBox(2.3, 0.08, 2.3, 0.04, 3),
    makeMat({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.24 })
  );
  baseLip.position.y = -0.06;
  ihs.add(baseLip);

  const topCap = new THREE.Mesh(
    makeRoundedBox(1.96, 0.16, 1.96, 0.04, 3),
    makeMat({
      color: 0xe2e8f0,
      map: getCpuIhsTexture(),
      metalness: 0.84,
      roughness: 0.22,
    })
  );
  topCap.position.y = 0.04;
  ihs.add(topCap);
  tagDescendants(ihs, 'cpu-ihs');

  return root;
}

function buildCoolerModel(): THREE.Group {
  const root = new THREE.Group();

  // Machined Mirror Copper Coldplate + Mounting Bracket
  const coldplate = addPartGroup(root, 'cooler-coldplate', [0, -1.0, 0], [0, -0.75, 0]);
  coldplate.add(
    new THREE.Mesh(
      makeRoundedBox(1.42, 0.16, 1.42, 0.03, 3),
      makeMat({ color: 0xd97706, metalness: 0.9, roughness: 0.18 })
    )
  );
  const bracket = new THREE.Mesh(
    makeRoundedBox(2.05, 0.06, 0.36, 0.02, 2),
    makeMat({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 })
  );
  bracket.position.y = 0.08;
  coldplate.add(bracket);
  for (const sx of [-0.88, 0.88]) {
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12),
      makeMat({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 })
    );
    screw.position.set(sx, 0.1, 0);
    coldplate.add(screw);
  }
  tagDescendants(coldplate, 'cooler-coldplate');

  // 4 Real Curved U-Shaped Copper Heatpipes
  const pipes = addPartGroup(root, 'cooler-heatpipes', [0, 0, 0], [-0.45, 0.35, 0]);
  const capMat = makeMat({ color: 0xd97706, metalness: 0.92, roughness: 0.22 });
  for (const hx of [-0.48, -0.16, 0.16, 0.48]) {
    pipes.add(
      createCopperHeatpipe(
        [
          [hx - 0.15, 1.32, -0.34],
          [hx - 0.15, 0.15, -0.34],
          [hx, -0.92, 0],
          [hx + 0.15, 0.15, 0.34],
          [hx + 0.15, 1.32, 0.34],
        ],
        0.048
      )
    );
    for (const hz of [-0.34, 0.34]) {
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), capMat);
      tip.position.set(hx + (hz > 0 ? 0.15 : -0.15), 1.32, hz);
      pipes.add(tip);
    }
  }
  tagDescendants(pipes, 'cooler-heatpipes');

  // 22 Thin Stamped Brushed-Aluminum Fins + Black Top Plate
  const fins = addPartGroup(root, 'cooler-fins', [0, 0.32, 0], [0, 0.5, 0]);
  const finMat = makeMat({ color: 0xb0b9c6, metalness: 0.82, roughness: 0.28 });
  for (let y = -0.82; y <= 0.84; y += 0.08) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.022, 1.24), finMat);
    fin.position.set(0, y, 0);
    fins.add(fin);
  }
  const topAnodized = new THREE.Mesh(
    makeRoundedBox(1.96, 0.06, 1.28, 0.025, 2),
    makeMat({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 })
  );
  topAnodized.position.y = 0.92;
  fins.add(topAnodized);
  tagDescendants(fins, 'cooler-fins');

  // Live Spinning 9-Blade 120mm PWM Fan
  const fanHolder = addPartGroup(root, 'cooler-fan', [0, 0.32, 0.78], [0, 0.35, 1.05]);
  const realFan = createRealFan({
    radius: 0.88,
    depth: 0.26,
    blades: 9,
    frameColor: 0x111827,
    bladeColor: 0x334155,
    ledRingColor: 0x3b82f6,
    spinAxis: 'z',
    spinSpeed: 0.11,
  });
  fanHolder.add(realFan);
  tagDescendants(fanHolder, 'cooler-fan');

  return root;
}

function buildGpuModel(): THREE.Group {
  const root = new THREE.Group();

  // Matte-Black GPU PCB + Gold PCIe x16 Edge Connector + Stainless Steel Dual-Slot Rear Bracket
  const pcieGroup = addPartGroup(root, 'gpu-pcie', [0, -0.28, 0], [0, -0.6, 0]);
  pcieGroup.add(
    new THREE.Mesh(
      makeRoundedBox(4.1, 0.09, 1.65, 0.025, 2),
      makeMat({ color: 0x0f172a, map: getMotherboardPcbTexture(), metalness: 0.25, roughness: 0.6 })
    )
  );
  // Gold PCIe x16 Fingers
  const fingers = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.15, 0.06),
    makeMat({
      color: 0xfbbf24,
      map: getGoldPinsTexture(48),
      metalness: 0.88,
      roughness: 0.22,
    })
  );
  fingers.position.set(-0.65, -0.1, -0.83);
  pcieGroup.add(fingers);

  // Stainless Steel Rear I/O Bracket with HDMI / DisplayPort cutouts
  const bracket = new THREE.Mesh(
    makeRoundedBox(0.08, 0.85, 1.72, 0.02, 2),
    makeMat({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.24 })
  );
  bracket.position.set(-2.06, 0.24, 0);
  pcieGroup.add(bracket);
  const portMat = makeMat({ color: 0x090d16, roughness: 0.8 });
  for (const pz of [-0.5, -0.15, 0.2, 0.55]) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.22), portMat);
    port.position.set(-2.07, 0.18, pz);
    pcieGroup.add(port);
  }
  tagDescendants(pcieGroup, 'gpu-pcie');

  // Glossy GPU Silicon Die
  addTaggedMesh(
    root,
    makeRoundedBox(0.88, 0.09, 0.88, 0.015, 2),
    makeMat({
      color: 0x38bdf8,
      map: getSiliconDieTexture('gpu'),
      metalness: 0.88,
      roughness: 0.14,
    }),
    'gpu-die',
    [-0.35, -0.19, 0],
    [0, 0.05, 0]
  );

  // 8 GDDR6X VRAM Packages surrounding GPU Die
  const vram = addPartGroup(root, 'gpu-vram', [-0.35, -0.2, 0], [0, 0.35, 0]);
  const vramMat = makeMat({ color: 0x1e293b, metalness: 0.3, roughness: 0.48 });
  const vramCoords: [number, number][] = [
    [-0.68, -0.28],
    [-0.68, 0.28],
    [0.68, -0.28],
    [0.68, 0.28],
    [-0.24, -0.62],
    [0.24, -0.62],
    [-0.24, 0.62],
    [0.24, 0.62],
  ];
  for (const [vx, vz] of vramCoords) {
    const chip = new THREE.Mesh(makeRoundedBox(0.22, 0.07, 0.26, 0.01, 2), vramMat);
    chip.position.set(vx, 0, vz);
    vram.add(chip);
  }
  tagDescendants(vram, 'gpu-vram');

  // VRM Power Stages (Capacitors + Ferrite Chokes + 12VHPWR Connector)
  const vrm = addPartGroup(root, 'gpu-vrm', [1.15, -0.22, 0], [0.55, 0.2, 0]);
  const capBank = createSmdCapacitorBank(6, 0.2, 'z');
  vrm.add(capBank);
  const pwrPlug = new THREE.Mesh(
    makeRoundedBox(0.28, 0.16, 0.38, 0.02, 2),
    makeMat({ color: 0x090d16, roughness: 0.65 })
  );
  pwrPlug.position.set(0.15, 0.08, 0.68);
  vrm.add(pwrPlug);
  tagDescendants(vrm, 'gpu-vrm');

  // Triple-Fan Shroud, Fin Stack, Copper Heatpipes & Ventilated Backplate
  const cooler = addPartGroup(root, 'gpu-cooler', [0, 0.32, 0], [0, 1.2, 0]);
  // Internal heatsink fin stack + copper pipes
  const heatsinkMat = makeMat({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 });
  for (let fx = -1.85; fx <= 1.85; fx += 0.14) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.3, 1.48), heatsinkMat);
    fin.position.set(fx, -0.04, 0);
    cooler.add(fin);
  }
  for (const hz of [-0.38, 0.38]) {
    cooler.add(
      createCopperHeatpipe(
        [
          [-1.7, -0.1, hz],
          [-0.4, -0.14, hz * 0.6],
          [1.7, -0.1, hz],
        ],
        0.042
      )
    );
  }

  // Chamfered Top Backplate with Flow-Through Vents
  const backplate = new THREE.Mesh(
    makeRoundedBox(4.12, 0.08, 1.68, 0.03, 2),
    makeMat({
      color: 0x334155,
      map: getGpuBackplateTexture(),
      metalness: 0.72,
      roughness: 0.32,
    })
  );
  backplate.position.y = 0.24;
  cooler.add(backplate);

  // Side RGB / Model Accent Bar
  const sideBar = new THREE.Mesh(
    makeRoundedBox(1.8, 0.07, 0.06, 0.02, 2),
    makeMat({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85, roughness: 0.2 })
  );
  sideBar.position.set(-0.1, 0.08, 0.85);
  cooler.add(sideBar);

  // 3 Spinning Axial Fans on Bottom Shroud
  for (const fx of [-1.25, 0, 1.25]) {
    const fan = createRealFan({
      radius: 0.56,
      depth: 0.16,
      blades: 9,
      frameColor: 0x111827,
      bladeColor: 0x1f2937,
      spinAxis: 'z',
      spinSpeed: 0.12,
    });
    fan.rotation.x = Math.PI / 2;
    fan.position.set(fx, -0.22, 0);
    cooler.add(fan);
  }
  tagDescendants(cooler, 'gpu-cooler');

  return root;
}

function buildRamModel(): THREE.Group {
  const root = new THREE.Group();

  // Dark Green/Black PCB + 288-Pin Gold Edge Connector
  const pinsGroup = addPartGroup(root, 'ram-pins', [0, 0, 0], [0, -0.35, 0]);
  pinsGroup.add(
    new THREE.Mesh(
      makeRoundedBox(3.85, 0.82, 0.06, 0.015, 2),
      makeMat({ color: 0x064e3b, metalness: 0.2, roughness: 0.58 })
    )
  );
  const goldEdge = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.15, 0.07),
    makeMat({ color: 0xfbbf24, map: getGoldPinsTexture(72), metalness: 0.88, roughness: 0.2 })
  );
  goldEdge.position.set(0, -0.42, 0);
  pinsGroup.add(goldEdge);
  tagDescendants(pinsGroup, 'ram-pins');

  // 8 Matte-Black BGA DRAM Packages
  const ics = addPartGroup(root, 'ram-ics', [0, 0.02, 0.06], [0, 0, 0.5]);
  const icMat = makeMat({ color: 0x111827, metalness: 0.35, roughness: 0.45 });
  for (let i = -1.45; i <= 1.45; i += 0.41) {
    if (Math.abs(i) < 0.2) continue;
    const chip = new THREE.Mesh(makeRoundedBox(0.28, 0.42, 0.05, 0.01, 2), icMat);
    chip.position.set(i, 0, 0);
    ics.add(chip);
  }
  tagDescendants(ics, 'ram-ics');

  // DDR5 On-DIMM PMIC + Inductor
  const pmic = addPartGroup(root, 'ram-pmic', [0, 0.06, 0.07], [0, 0.35, 0.7]);
  pmic.add(
    new THREE.Mesh(
      makeRoundedBox(0.24, 0.26, 0.06, 0.01, 2),
      makeMat({ color: 0x7c3aed, metalness: 0.55, roughness: 0.32 })
    )
  );
  tagDescendants(pmic, 'ram-pmic');

  // SPD Hub EEPROM
  addTaggedMesh(
    root,
    makeRoundedBox(0.18, 0.16, 0.05, 0.01, 2),
    makeMat({ color: 0x0891b2, metalness: 0.5, roughness: 0.38 }),
    'ram-spd',
    [0, -0.22, 0.07],
    [0, -0.25, 0.7]
  );

  // Chamfered Anodized Aluminum Heatspreader + Frosted Top Lightbar
  const spreader = addPartGroup(root, 'ram-spreader', [0, 0.14, -0.14], [0, 0.7, -0.85]);
  spreader.add(
    new THREE.Mesh(
      makeRoundedBox(3.92, 0.88, 0.1, 0.025, 3),
      makeMat({
        color: 0x475569,
        map: getRamSpreaderTexture(),
        metalness: 0.78,
        roughness: 0.26,
      })
    )
  );
  const lightbar = new THREE.Mesh(
    makeRoundedBox(3.86, 0.14, 0.16, 0.03, 2),
    makeMat({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    })
  );
  lightbar.position.set(0, 0.48, 0.06);
  spreader.add(lightbar);
  tagDescendants(spreader, 'ram-spreader');

  return root;
}

function buildNvmeModel(): THREE.Group {
  const root = new THREE.Group();

  // M.2 2280 PCB + Key-M Gold Fingers + Brass Mounting Screw
  const m2Group = addPartGroup(root, 'nvme-m2', [0, 0, 0], [0, -0.4, 0]);
  m2Group.add(
    new THREE.Mesh(
      makeRoundedBox(3.6, 0.07, 1.05, 0.02, 2),
      makeMat({ color: 0x0f172a, metalness: 0.25, roughness: 0.55 })
    )
  );
  const keyM = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.08, 0.9),
    makeMat({ color: 0xfbbf24, map: getGoldPinsTexture(24), metalness: 0.88, roughness: 0.22 })
  );
  keyM.position.set(-1.82, 0, 0);
  m2Group.add(keyM);
  const standoffScrew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.14, 16),
    makeMat({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
  );
  standoffScrew.position.set(1.74, 0.04, 0);
  m2Group.add(standoffScrew);
  tagDescendants(m2Group, 'nvme-m2');

  // Metallic Nickel-Capped Controller ASIC
  addTaggedMesh(
    root,
    makeRoundedBox(0.68, 0.1, 0.68, 0.02, 2),
    makeMat({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 }),
    'nvme-controller',
    [-1.08, 0.08, 0],
    [0, 0.75, 0]
  );

  // LPDDR4 DRAM Cache Chip
  addTaggedMesh(
    root,
    makeRoundedBox(0.46, 0.08, 0.56, 0.015, 2),
    makeMat({ color: 0x059669, metalness: 0.45, roughness: 0.4 }),
    'nvme-dram',
    [-0.28, 0.07, 0],
    [0, 0.75, 0]
  );

  // Dual 3D TLC NAND Packages + Copper-Graphene Label Plate
  const nand = addPartGroup(root, 'nvme-nand', [0.85, 0.08, 0], [0.25, 0.85, 0]);
  const pkgMat = makeMat({ color: 0x1e293b, metalness: 0.35, roughness: 0.45 });
  for (const nx of [-0.42, 0.42]) {
    const pkg = new THREE.Mesh(makeRoundedBox(0.7, 0.09, 0.86, 0.015, 2), pkgMat);
    pkg.position.set(nx, 0, 0);
    nand.add(pkg);
  }
  const label = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.015, 0.82),
    makeMat({ color: 0xffffff, map: getNvmeStickerTexture(), roughness: 0.35 })
  );
  label.position.set(0, 0.055, 0);
  nand.add(label);
  tagDescendants(nand, 'nvme-nand');

  return root;
}

function buildHddModel(): THREE.Group {
  const root = new THREE.Group();

  // Die-Cast Aluminum 3.5" Enclosure + Underside Controller PCB
  const pcb = addPartGroup(root, 'hdd-pcb', [0, -0.35, 0], [0, -0.6, 0]);
  pcb.add(
    new THREE.Mesh(
      makeRoundedBox(2.85, 0.42, 3.85, 0.06, 3),
      makeMat({ color: 0x1e293b, metalness: 0.65, roughness: 0.38 })
    )
  );
  // Corner machined silver Torx screw heads
  const screwMat = makeMat({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  for (const sx of [-1.22, 1.22]) {
    for (const sz of [-1.72, 1.72]) {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.46, 12), screwMat);
      sc.position.set(sx, 0.02, sz);
      pcb.add(sc);
    }
  }
  // Rear SATA Data + Power L-connectors
  const sataMat = makeMat({ color: 0x090d16, roughness: 0.65 });
  const sataConn = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.22), sataMat);
  sataConn.position.set(-0.35, -0.05, 1.96);
  pcb.add(sataConn);
  tagDescendants(pcb, 'hdd-pcb');

  // Spinning Mirror Magnetic Platters
  const platters = addPartGroup(root, 'hdd-platter', [0, 0.04, -0.45], [0, 0.65, 0]);
  const platterMat = makeMat({
    color: 0xf8fafc,
    map: getHddPlatterTexture(),
    metalness: 0.95,
    roughness: 0.08,
  });
  for (const py of [-0.08, 0.08]) {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.035, 40), platterMat);
    disk.position.y = py;
    disk.userData.spinAxis = 'y';
    disk.userData.spinSpeed = 0.08;
    platters.add(disk);
  }
  tagDescendants(platters, 'hdd-platter');

  // Spindle Motor Clamp Hub
  const spindle = addPartGroup(root, 'hdd-spindle', [0, 0.05, -0.45], [0, 1.0, 0]);
  spindle.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.34, 24),
      makeMat({ color: 0xd1d5db, metalness: 0.9, roughness: 0.18 })
    )
  );
  spindle.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.38, 16),
      makeMat({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 })
    )
  );
  tagDescendants(spindle, 'hdd-spindle');

  // Voice-Coil Actuator Magnet Assembly & Tapered Read/Write Arm
  const armGroup = addPartGroup(root, 'hdd-actuator', [0.78, 0.14, 1.05], [0.55, 0.7, 0.3]);
  armGroup.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.24, 20),
      makeMat({ color: 0x475569, metalness: 0.85, roughness: 0.25 })
    )
  );
  // Copper voice coil wedge behind pivot
  const coil = new THREE.Mesh(
    makeRoundedBox(0.45, 0.12, 0.38, 0.02, 2),
    makeMat({ color: 0xd97706, metalness: 0.88, roughness: 0.25 })
  );
  coil.position.set(0.18, 0, 0.26);
  armGroup.add(coil);

  // Tapered Arm extending over platter
  const arm = new THREE.Mesh(
    makeRoundedBox(0.16, 0.05, 1.48, 0.015, 2),
    makeMat({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
  );
  arm.position.set(-0.42, 0.06, -0.66);
  arm.rotation.y = 0.52;
  armGroup.add(arm);

  const sliderHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.03, 0.12),
    makeMat({ color: 0x3b82f6, metalness: 0.6, roughness: 0.3 })
  );
  sliderHead.position.set(-0.78, 0.05, -1.28);
  armGroup.add(sliderHead);
  tagDescendants(armGroup, 'hdd-actuator');

  return root;
}

function buildMotherboardModel(): THREE.Group {
  const root = new THREE.Group();

  // ATX PCB with Copper Trace & Silkscreen Texture + Rear I/O Tower + PCH Heatsink
  const pchGroup = addPartGroup(root, 'mobo-pch', [0, -0.25, 0], [0, -0.35, 0]);
  pchGroup.add(
    new THREE.Mesh(
      makeRoundedBox(3.8, 0.1, 4.4, 0.03, 2),
      makeMat({
        color: 0xffffff,
        map: getMotherboardPcbTexture(),
        metalness: 0.25,
        roughness: 0.6,
      })
    )
  );
  // Rear I/O Shield Stack (USB, Audio, RJ45)
  const rearIo = new THREE.Mesh(
    makeRoundedBox(0.55, 0.65, 1.6, 0.03, 2),
    makeMat({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.28 })
  );
  rearIo.position.set(-1.55, 0.36, -1.3);
  pchGroup.add(rearIo);

  // Finned PCH Chipset Heatsink
  const pchSink = new THREE.Mesh(
    makeRoundedBox(1.05, 0.22, 1.05, 0.03, 2),
    makeMat({ color: 0x059669, metalness: 0.72, roughness: 0.3 })
  );
  pchSink.position.set(1.05, 0.16, 1.15);
  pchGroup.add(pchSink);
  tagDescendants(pchGroup, 'mobo-pch');

  // Hinged LGA Socket + Metal Retention Frame
  const sock = addPartGroup(root, 'mobo-socket', [-0.35, -0.13, -0.9], [0, 0.55, 0]);
  sock.add(
    new THREE.Mesh(
      makeRoundedBox(1.12, 0.12, 1.12, 0.025, 2),
      makeMat({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
    )
  );
  sock.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.14, 0.86),
      makeMat({ color: 0xf59e0b, map: getGoldPinsTexture(24), metalness: 0.85, roughness: 0.25 })
    )
  );
  tagDescendants(sock, 'mobo-socket');

  // VRM Finned Heatsinks + Solid Capacitor & Choke Array
  const vrm = addPartGroup(root, 'mobo-vrm', [-1.25, 0.02, -0.9], [-0.5, 0.65, 0]);
  vrm.add(
    new THREE.Mesh(
      makeRoundedBox(0.44, 0.36, 1.48, 0.03, 2),
      makeMat({ color: 0x334155, metalness: 0.78, roughness: 0.28 })
    )
  );
  const capBank = createSmdCapacitorBank(6, 0.22, 'z');
  capBank.position.set(0.32, -0.18, 0);
  vrm.add(capBank);
  tagDescendants(vrm, 'mobo-vrm');

  // 4 Latched DDR5 DIMM Slots
  const dimm = addPartGroup(root, 'mobo-dimm', [0.85, -0.05, -0.9], [0.4, 0.65, 0]);
  for (let i = -0.3; i <= 0.31; i += 0.2) {
    const slot = new THREE.Mesh(
      makeRoundedBox(0.09, 0.24, 1.56, 0.015, 2),
      makeMat({ color: i === -0.3 || i === 0.1 ? 0x2563eb : 0x1e293b, roughness: 0.45 })
    );
    slot.position.set(i, 0, 0);
    dimm.add(slot);
  }
  tagDescendants(dimm, 'mobo-dimm');

  // Steel-Armored PCIe x16 Slot + Lower PCIe Slots
  const pcie = addPartGroup(root, 'mobo-pcie', [-0.35, -0.1, 0.85], [0, 0.55, 0.4]);
  for (const pz of [-0.35, 0.35, 0.95]) {
    const slot = new THREE.Mesh(
      makeRoundedBox(1.88, 0.16, 0.15, 0.015, 2),
      makeMat({
        color: pz === -0.35 ? 0xd1d5db : 0x334155,
        metalness: pz === -0.35 ? 0.88 : 0.35,
        roughness: 0.3,
      })
    );
    slot.position.set(0, 0, pz);
    pcie.add(slot);
  }
  tagDescendants(pcie, 'mobo-pcie');

  // 24-Pin ATX Power Header
  addTaggedMesh(
    root,
    makeRoundedBox(0.24, 0.24, 1.12, 0.02, 2),
    makeMat({ color: 0x090d16, roughness: 0.6 }),
    'mobo-atx',
    [1.65, -0.06, -0.7],
    [0.6, 0.5, 0]
  );

  return root;
}

function buildBiosChipsetModel(): THREE.Group {
  const root = new THREE.Group();

  // Trace-etched PCB corner + Finned PCH Chipset
  const pch = addPartGroup(root, 'bios-pch', [0, -0.25, 0], [0, -0.4, 0]);
  pch.add(
    new THREE.Mesh(
      makeRoundedBox(3.2, 0.12, 2.6, 0.03, 2),
      makeMat({ color: 0xffffff, map: getMotherboardPcbTexture(), roughness: 0.6 })
    )
  );
  const sink = new THREE.Mesh(
    makeRoundedBox(1.08, 0.22, 1.08, 0.03, 2),
    makeMat({ color: 0x059669, metalness: 0.72, roughness: 0.3 })
  );
  sink.position.set(0, 0.16, 0.55);
  pch.add(sink);
  tagDescendants(pch, 'bios-pch');

  // 8-Pin SOIC SPI NOR Flash Chip with Gull-Wing Legs
  const spi = addPartGroup(root, 'bios-spi', [-0.9, -0.08, -0.4], [-0.4, 0.75, 0]);
  spi.add(
    new THREE.Mesh(
      makeRoundedBox(0.56, 0.14, 0.56, 0.02, 2),
      makeMat({ color: 0x1e293b, roughness: 0.48 })
    )
  );
  const legMat = makeMat({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  for (let lz = -0.18; lz <= 0.18; lz += 0.12) {
    for (const lx of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.05), legMat);
      leg.position.set(lx, -0.04, lz);
      spi.add(leg);
    }
  }
  tagDescendants(spi, 'bios-spi');

  // CR2032 Silver Lithium CMOS Battery in Black Retention Holder
  const cmos = addPartGroup(root, 'bios-cmos', [0.85, -0.08, -0.45], [0.45, 0.85, 0]);
  cmos.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 0.1, 28),
      makeMat({ color: 0x090d16, roughness: 0.7 })
    )
  );
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.12, 28),
    makeMat({ color: 0xf8fafc, map: getCmosBatteryTexture(), metalness: 0.92, roughness: 0.14 })
  );
  coin.position.y = 0.04;
  cmos.add(coin);
  tagDescendants(cmos, 'bios-cmos');

  // Metallic 24 MHz Quartz Crystal Oscillator
  addTaggedMesh(
    root,
    makeRoundedBox(0.44, 0.14, 0.22, 0.04, 3),
    makeMat({ color: 0xd1d5db, metalness: 0.9, roughness: 0.18 }),
    'bios-clock',
    [-0.9, -0.09, 0.6],
    [-0.45, 0.65, 0.4]
  );

  return root;
}

function buildPcieNicModel(): THREE.Group {
  const root = new THREE.Group();

  // NIC PCB
  addTaggedMesh(
    root,
    makeRoundedBox(3.05, 1.4, 0.09, 0.025, 2),
    makeMat({ color: 0x065f46, map: getMotherboardPcbTexture(), metalness: 0.25, roughness: 0.55 }),
    'pcie-serdes',
    [0, 0, 0],
    [0, 0, 0]
  );

  // PCIe x8 Gold Edge Connector
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.45, 0.18, 0.1),
    makeMat({ color: 0xfbbf24, map: getGoldPinsTexture(32), metalness: 0.9, roughness: 0.2 }),
    'pcie-edge',
    [-0.35, -0.75, 0],
    [0, -0.65, 0]
  );

  // Finned PHY Heatsink
  const phy = addPartGroup(root, 'pcie-phy', [0.1, 0.05, 0.16], [0, 0.2, 0.8]);
  const finMat = makeMat({ color: 0x2563eb, metalness: 0.78, roughness: 0.26 });
  phy.add(new THREE.Mesh(makeRoundedBox(0.86, 0.86, 0.08, 0.02, 2), finMat));
  for (let fy = -0.35; fy <= 0.35; fy += 0.14) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.18), finMat);
    fin.position.set(0, fy, 0.08);
    phy.add(fin);
  }
  tagDescendants(phy, 'pcie-phy');

  // Dual RJ45 Ethernet Cage + Steel Bracket + Activity LEDs
  const portGroup = addPartGroup(root, 'pcie-port', [-1.42, 0.05, 0.12], [-0.65, 0, 0.4]);
  portGroup.add(
    new THREE.Mesh(
      makeRoundedBox(0.1, 1.85, 0.22, 0.02, 2),
      makeMat({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.24 })
    )
  );
  const cage = new THREE.Mesh(
    makeRoundedBox(0.55, 0.95, 0.44, 0.02, 2),
    makeMat({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 })
  );
  cage.position.set(0.24, 0.05, 0.14);
  portGroup.add(cage);
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.08, 0.08),
    makeMat({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.2 })
  );
  led.position.set(-0.06, 0.28, 0.18);
  portGroup.add(led);
  tagDescendants(portGroup, 'pcie-port');

  return root;
}

function buildPsuModel(): THREE.Group {
  const root = new THREE.Group();

  // Steel Base + Rear Honeycomb Vent + Side 850W Spec Plate
  const base = addPartGroup(root, 'psu-rails', [0, -0.1, 0], [0, -0.45, 0]);
  const floor = new THREE.Mesh(
    makeRoundedBox(3.05, 0.12, 2.8, 0.03, 2),
    makeMat({ color: 0x111827, metalness: 0.6, roughness: 0.42 })
  );
  floor.position.y = -0.6;
  base.add(floor);
  const sideLabel = new THREE.Mesh(
    makeRoundedBox(2.9, 1.15, 0.08, 0.02, 2),
    makeMat({ color: 0xffffff, map: getPsuLabelTexture(), roughness: 0.45 })
  );
  sideLabel.position.set(0, -0.04, 1.38);
  base.add(sideLabel);
  const rearGrille = new THREE.Mesh(
    makeRoundedBox(0.1, 1.15, 2.7, 0.02, 2),
    makeMat({ color: 0x475569, map: getHoneycombGrilleTexture(), metalness: 0.7, roughness: 0.35 })
  );
  rearGrille.position.set(-1.48, -0.04, 0);
  base.add(rearGrille);

  // DC-DC Secondary Regulator Daughterboard
  const dcdc = new THREE.Mesh(
    makeRoundedBox(0.26, 0.84, 2.1, 0.02, 2),
    makeMat({ color: 0x059669, metalness: 0.3, roughness: 0.5 })
  );
  dcdc.position.set(0.95, -0.1, 0);
  base.add(dcdc);
  tagDescendants(base, 'psu-rails');

  // Dual Tall Bulk Electrolytic Capacitors
  const caps = addPartGroup(root, 'psu-caps', [-0.82, -0.08, -0.45], [-0.45, 0.6, -0.3]);
  for (const cx of [-0.26, 0.26]) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.96, 20),
      makeMat({ color: 0x1d4ed8, metalness: 0.45, roughness: 0.32 })
    );
    cap.position.set(cx, 0, 0);
    caps.add(cap);
    const topDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.02, 20),
      makeMat({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 })
    );
    topDisk.position.set(cx, 0.49, 0);
    caps.add(topDisk);
  }
  tagDescendants(caps, 'psu-caps');

  // Copper-Wound Switching Transformer
  addTaggedMesh(
    root,
    makeRoundedBox(0.86, 0.94, 0.86, 0.04, 2),
    makeMat({ color: 0xf59e0b, metalness: 0.6, roughness: 0.34 }),
    'psu-transformer',
    [0.12, -0.08, 0],
    [0, 0.7, 0]
  );

  // Modular Output Socket Backplane
  const mod = addPartGroup(root, 'psu-modular', [1.46, -0.06, 0], [1.0, 0, 0]);
  mod.add(
    new THREE.Mesh(
      makeRoundedBox(0.16, 1.12, 2.65, 0.025, 2),
      makeMat({ color: 0x1e293b, roughness: 0.5 })
    )
  );
  const sockMat = makeMat({ color: 0x090d16, roughness: 0.7 });
  for (const sz of [-0.9, -0.35, 0.25, 0.85]) {
    const sock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.42), sockMat);
    sock.position.set(0.02, 0.18, sz);
    mod.add(sock);
  }
  tagDescendants(mod, 'psu-modular');

  return root;
}

function buildChassisModel(): THREE.Group {
  const root = new THREE.Group();

  // Architectural Open-Side ATX Frame + Motherboard Tray + Tempered Glass Side Panel
  const frame = addPartGroup(root, 'case-standoffs', [0, 0, 0], [0, 0, 0]);
  const steelMat = makeMat({ color: 0x1e293b, metalness: 0.65, roughness: 0.4 });
  const tray = new THREE.Mesh(makeRoundedBox(0.14, 3.6, 3.8, 0.02, 2), steelMat);
  tray.position.x = -0.98;
  frame.add(tray);

  const topPanel = new THREE.Mesh(
    makeRoundedBox(2.1, 0.14, 3.82, 0.02, 2),
    makeMat({ color: 0x111827, map: getHoneycombGrilleTexture(), metalness: 0.5, roughness: 0.45 })
  );
  topPanel.position.y = 1.82;
  frame.add(topPanel);

  // Tinted Tempered Glass Side Panel (slides outward on Explode)
  const glass = addTaggedMesh(
    root,
    makeRoundedBox(0.05, 3.55, 3.72, 0.02, 2),
    makeMat({
      color: 0x93c5fd,
      metalness: 0.15,
      roughness: 0.08,
      transparent: true,
      opacity: 0.22,
    }),
    'case-standoffs',
    [1.06, 0, 0],
    [1.45, 0, 0]
  );
  glass.userData.isGlassPanel = true;
  tagDescendants(frame, 'case-standoffs');

  // Front Perforated Intake Panel + 3 Spinning 120mm Fans
  const intake = addPartGroup(root, 'case-intake', [0, 0.15, 1.98], [0, 0, 1.05]);
  intake.add(
    new THREE.Mesh(
      makeRoundedBox(2.08, 3.45, 0.12, 0.025, 2),
      makeMat({ color: 0x0f172a, map: getHoneycombGrilleTexture(), metalness: 0.55, roughness: 0.45 })
    )
  );
  for (const fy of [-0.95, 0, 0.95]) {
    const f = createRealFan({
      radius: 0.46,
      depth: 0.14,
      blades: 9,
      frameColor: 0x111827,
      bladeColor: 0x334155,
      ledRingColor: 0x3b82f6,
      spinAxis: 'z',
      spinSpeed: 0.09,
    });
    f.position.set(0, fy, -0.1);
    intake.add(f);
  }
  tagDescendants(intake, 'case-intake');

  // Rear 120mm Exhaust Fan
  const exhaust = addPartGroup(root, 'case-exhaust', [0, 0.95, -1.92], [0, 0, -0.95]);
  exhaust.add(
    createRealFan({
      radius: 0.48,
      depth: 0.14,
      blades: 9,
      frameColor: 0x111827,
      bladeColor: 0x475569,
      ledRingColor: 0xef4444,
      spinAxis: 'z',
      spinSpeed: 0.1,
    })
  );
  tagDescendants(exhaust, 'case-exhaust');

  // PSU Basement Shroud
  addTaggedMesh(
    root,
    makeRoundedBox(2.12, 0.78, 3.8, 0.025, 2),
    makeMat({ color: 0x0f172a, metalness: 0.6, roughness: 0.48 }),
    'case-shroud',
    [0, -1.42, 0],
    [0, -0.85, 0]
  );

  return root;
}

function buildDisplayModel(): THREE.Group {
  const root = new THREE.Group();

  // Brushed Aluminum Y-Stand + Rear I/O Port Hub
  const ports = addPartGroup(root, 'disp-ports', [0, -1.15, -0.35], [0, -0.5, 0]);
  const footBase = new THREE.Mesh(
    makeRoundedBox(1.5, 0.09, 1.05, 0.03, 2),
    makeMat({ color: 0x475569, metalness: 0.8, roughness: 0.28 })
  );
  footBase.position.y = -0.45;
  ports.add(footBase);
  const neck = new THREE.Mesh(
    makeRoundedBox(0.24, 1.15, 0.16, 0.03, 2),
    makeMat({ color: 0x475569, metalness: 0.8, roughness: 0.28 })
  );
  neck.position.set(0, 0.12, -0.15);
  ports.add(neck);
  const hub = new THREE.Mesh(
    makeRoundedBox(1.25, 0.24, 0.22, 0.02, 2),
    makeMat({ color: 0xf59e0b, metalness: 0.75, roughness: 0.28 })
  );
  hub.position.set(0.55, 0.15, 0);
  ports.add(hub);
  tagDescendants(ports, 'disp-ports');

  // Backlight + Diffuser Stack
  addTaggedMesh(
    root,
    makeRoundedBox(3.85, 2.2, 0.12, 0.03, 2),
    makeMat({ color: 0xe2e8f0, emissive: 0xf8fafc, emissiveIntensity: 0.12, roughness: 0.3 }),
    'disp-backlight',
    [0, 0, -0.25],
    [0, 0, -0.9]
  );

  // TCON Timing Controller PCB
  addTaggedMesh(
    root,
    makeRoundedBox(1.55, 0.52, 0.12, 0.02, 2),
    makeMat({ color: 0x059669, map: getMotherboardPcbTexture(), roughness: 0.48 }),
    'disp-tcon',
    [0, -0.82, -0.4],
    [0, -0.45, -1.25]
  );

  // Beveled Panel with Glowing KnowledgeBytes Telemetry Screen
  const panel = addPartGroup(root, 'disp-panel', [0, 0, 0.12], [0, 0, 0.75]);
  panel.add(
    new THREE.Mesh(
      makeRoundedBox(3.92, 2.26, 0.08, 0.03, 2),
      makeMat({ color: 0x0f172a, metalness: 0.4, roughness: 0.5 })
    )
  );
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.76, 2.1),
    makeMat({
      color: 0xffffff,
      map: getMonitorScreenTexture(),
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
      roughness: 0.18,
    })
  );
  screen.position.z = 0.045;
  panel.add(screen);
  tagDescendants(panel, 'disp-panel');

  return root;
}

/**
 * Full Desktop PC 3D Assembly — zero generic boxes!
 * Every subsystem is composed of real, accurately scaled hardware geometry with
 * procedural PBR textures, spinning fans/platters, copper heatpipes, and braided cables.
 */
function buildFullPcAssembly(): THREE.Group {
  const root = new THREE.Group();
  const darkSteel = makeMat({ color: 0x18202c, metalness: 0.65, roughness: 0.38 });
  const meshSteel = makeMat({
    color: 0x1e293b,
    map: getHoneycombGrilleTexture(),
    metalness: 0.55,
    roughness: 0.42,
  });

  // 1. Cutaway ATX Mid-Tower Chassis + 3 Front Intake Fans + Rear Exhaust + Glass Side Panel ('chassis-airflow')
  const chassis = addPartGroup(root, 'chassis-airflow', [0, 0, 0], [-1.35, 0, 0]);
  // Motherboard tray backplate
  const backplate = new THREE.Mesh(makeRoundedBox(0.12, 4.25, 4.5, 0.03, 2), darkSteel);
  backplate.position.set(-0.98, 0, 0);
  chassis.add(backplate);
  // Top perforated panel
  const topMesh = new THREE.Mesh(makeRoundedBox(2.05, 0.12, 4.5, 0.03, 2), meshSteel);
  topMesh.position.set(0, 2.08, 0);
  chassis.add(topMesh);
  // Bottom steel floor + 4 rubberized tower feet
  const bottomPlate = new THREE.Mesh(makeRoundedBox(2.05, 0.12, 4.5, 0.03, 2), darkSteel);
  bottomPlate.position.set(0, -2.06, 0);
  chassis.add(bottomPlate);
  const footMat = makeMat({ color: 0x090d16, roughness: 0.85 });
  for (const fx of [-0.75, 0.75]) {
    for (const fz of [-1.85, 1.85]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.14, 16), footMat);
      foot.position.set(fx, -2.18, fz);
      chassis.add(foot);
    }
  }
  // PSU basement shroud divider
  const shroud = new THREE.Mesh(makeRoundedBox(1.96, 0.08, 4.3, 0.02, 2), darkSteel);
  shroud.position.set(0, -1.08, 0);
  chassis.add(shroud);
  // Rear frame & 120mm Spinning Exhaust Fan
  const rearWall = new THREE.Mesh(makeRoundedBox(2.0, 4.18, 0.12, 0.02, 2), darkSteel);
  rearWall.position.set(0, 0, -2.2);
  chassis.add(rearWall);
  const rearFan = createRealFan({
    radius: 0.44,
    depth: 0.14,
    blades: 9,
    frameColor: 0x0f172a,
    bladeColor: 0x334155,
    ledRingColor: 0xef4444,
    spinAxis: 'z',
    spinSpeed: 0.09,
  });
  rearFan.position.set(0.05, 1.15, -2.08);
  chassis.add(rearFan);

  // Front perforated bezel + 3 Spinning 120mm Intake Fans
  const frontBezel = new THREE.Mesh(makeRoundedBox(2.02, 4.18, 0.12, 0.03, 2), meshSteel);
  frontBezel.position.set(0, 0, 2.2);
  chassis.add(frontBezel);
  for (const fy of [-0.5, 0.46, 1.42]) {
    const f = createRealFan({
      radius: 0.43,
      depth: 0.12,
      blades: 9,
      frameColor: 0x0f172a,
      bladeColor: 0x334155,
      ledRingColor: 0x3b82f6,
      spinAxis: 'z',
      spinSpeed: 0.085,
    });
    f.position.set(0.05, fy, 2.06);
    chassis.add(f);
  }
  tagDescendants(chassis, 'chassis-airflow');

  // Separate Tempered Glass Panel that slides out toward viewer (+X) on Explode
  const sideGlass = addTaggedMesh(
    root,
    makeRoundedBox(0.045, 4.02, 4.28, 0.02, 2),
    makeMat({
      color: 0xbae6fd,
      metalness: 0.12,
      roughness: 0.08,
      transparent: true,
      opacity: 0.16,
    }),
    'chassis-airflow',
    [1.02, 0, 0],
    [1.95, 0, 0]
  );
  sideGlass.userData.isGlassPanel = true;

  // 2. Vertical ATX Motherboard ('motherboard-bus')
  const mobo = addPartGroup(root, 'motherboard-bus', [-0.76, 0.44, -0.35], [-0.55, 0, 0]);
  const moboPcb = new THREE.Mesh(
    makeRoundedBox(0.09, 2.95, 2.55, 0.025, 2),
    makeMat({ color: 0xffffff, map: getMotherboardPcbTexture(), metalness: 0.25, roughness: 0.58 })
  );
  mobo.add(moboPcb);
  // Metallic Rear I/O Armor Block
  const ioArmor = new THREE.Mesh(
    makeRoundedBox(0.32, 0.85, 0.42, 0.03, 2),
    makeMat({ color: 0x94a3b8, metalness: 0.82, roughness: 0.25 })
  );
  ioArmor.position.set(0.18, 0.72, -0.95);
  mobo.add(ioArmor);
  // Finned VRM Heatsinks + Cap Bank
  const vrmSink = new THREE.Mesh(
    makeRoundedBox(0.24, 0.36, 0.92, 0.02, 2),
    makeMat({ color: 0x334155, metalness: 0.78, roughness: 0.28 })
  );
  vrmSink.position.set(0.15, 1.18, -0.2);
  mobo.add(vrmSink);
  // 4 DDR5 DIMM Slots
  for (let dz = -0.1; dz <= 0.26; dz += 0.12) {
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.96, 0.05),
      makeMat({ color: 0x1e293b, roughness: 0.5 })
    );
    slot.position.set(0.08, 0.65, dz + 0.55);
    mobo.add(slot);
  }
  // Steel-Armored PCIe x16 Slot
  const pcieSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.1, 1.25),
    makeMat({ color: 0xd1d5db, metalness: 0.88, roughness: 0.24 })
  );
  pcieSlot.position.set(0.08, -0.25, -0.15);
  mobo.add(pcieSlot);
  tagDescendants(mobo, 'motherboard-bus');

  // 3. Chipset PCH Heatsink & Etched CR2032 CMOS Battery ('uefi-boot')
  const bios = addPartGroup(root, 'uefi-boot', [-0.62, -0.52, 0.42], [-0.15, -0.25, 0.4]);
  bios.add(
    new THREE.Mesh(
      makeRoundedBox(0.16, 0.62, 0.62, 0.025, 2),
      makeMat({ color: 0x059669, metalness: 0.72, roughness: 0.28 })
    )
  );
  const cmosBattery = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20),
    makeMat({ color: 0xf8fafc, map: getCmosBatteryTexture(), metalness: 0.9, roughness: 0.15 })
  );
  cmosBattery.rotation.z = Math.PI / 2;
  cmosBattery.position.set(0, -0.1, -0.58);
  bios.add(cmosBattery);
  tagDescendants(bios, 'uefi-boot');

  // 4. LGA CPU with Laser-Etched Nickel IHS ('cpu-pipeline')
  const cpu = addPartGroup(root, 'cpu-pipeline', [-0.64, 0.95, -0.25], [0.15, 0.35, 0]);
  cpu.add(
    new THREE.Mesh(
      makeRoundedBox(0.07, 0.66, 0.66, 0.02, 2),
      makeMat({ color: 0x065f46, roughness: 0.55 })
    )
  );
  const cpuIhs = new THREE.Mesh(
    makeRoundedBox(0.1, 0.56, 0.56, 0.025, 2),
    makeMat({ color: 0xe2e8f0, map: getCpuIhsTexture(), metalness: 0.85, roughness: 0.22 })
  );
  cpuIhs.position.x = 0.05;
  cpuIhs.rotation.y = Math.PI / 2;
  cpu.add(cpuIhs);
  tagDescendants(cpu, 'cpu-pipeline');

  // 5. Real 4-Heatpipe Tower CPU Cooler + Spinning PWM Fan ('thermal-cooler')
  const cooler = addPartGroup(root, 'thermal-cooler', [-0.08, 0.95, -0.25], [1.25, 0.55, 0]);
  const finMat = makeMat({ color: 0xb0b9c6, metalness: 0.82, roughness: 0.26 });
  for (let fx = -0.32; fx <= 0.32; fx += 0.065) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.88, 0.82), finMat);
    fin.position.set(fx, 0, 0);
    cooler.add(fin);
  }
  // Copper base & curved heatpipes protruding out top
  const cBase = new THREE.Mesh(
    makeRoundedBox(0.18, 0.44, 0.44, 0.02, 2),
    makeMat({ color: 0xd97706, metalness: 0.9, roughness: 0.2 })
  );
  cBase.position.x = -0.45;
  cooler.add(cBase);
  for (const pz of [-0.22, -0.07, 0.07, 0.22]) {
    cooler.add(
      createCopperHeatpipe(
        [
          [0.36, -0.35, pz],
          [-0.42, 0, pz],
          [0.36, 0.35, pz],
        ],
        0.028
      )
    );
  }
  const coolerFan = createRealFan({
    radius: 0.41,
    depth: 0.14,
    blades: 9,
    frameColor: 0x111827,
    bladeColor: 0x334155,
    ledRingColor: 0x38bdf8,
    spinAxis: 'z',
    spinSpeed: 0.12,
  });
  coolerFan.position.set(0, 0, 0.48);
  cooler.add(coolerFan);
  tagDescendants(cooler, 'thermal-cooler');

  // 6. Dual-Channel DDR5 RAM Sticks with Lightbars ('ram-channels')
  const ram = addPartGroup(root, 'ram-channels', [-0.46, 0.95, 0.45], [0.75, 0.45, 0.35]);
  for (const rz of [-0.1, 0.08]) {
    const stick = new THREE.Mesh(
      makeRoundedBox(0.36, 0.92, 0.05, 0.015, 2),
      makeMat({ color: 0x475569, map: getRamSpreaderTexture(), metalness: 0.78, roughness: 0.26 })
    );
    stick.position.set(0, 0, rz);
    ram.add(stick);
    const rgbBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.9, 0.055),
      makeMat({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.75 })
    );
    rgbBar.position.set(0.18, 0, rz);
    ram.add(rgbBar);
  }
  tagDescendants(ram, 'ram-channels');

  // 7. M.2 2280 NVMe SSD ('nvme-nand')
  const nvme = addPartGroup(root, 'nvme-nand', [-0.66, 0.22, -0.25], [0.5, 0, 0.25]);
  nvme.add(
    new THREE.Mesh(
      makeRoundedBox(0.06, 0.24, 0.88, 0.015, 2),
      makeMat({ color: 0xffffff, map: getNvmeStickerTexture(), roughness: 0.4 })
    )
  );
  tagDescendants(nvme, 'nvme-nand');

  // 8. Triple-Fan Discrete GPU ('gpu-parallel')
  const gpu = addPartGroup(root, 'gpu-parallel', [-0.08, -0.26, -0.35], [1.45, -0.15, 0.3]);
  // Backplate
  const gpuBack = new THREE.Mesh(
    makeRoundedBox(1.12, 0.05, 2.35, 0.02, 2),
    makeMat({ color: 0x475569, map: getGpuBackplateTexture(), metalness: 0.72, roughness: 0.3 })
  );
  gpuBack.position.y = 0.16;
  gpu.add(gpuBack);
  // Heatsink core + side glowing bar
  gpu.add(
    new THREE.Mesh(
      makeRoundedBox(1.08, 0.22, 2.3, 0.02, 2),
      makeMat({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 })
    )
  );
  const gpuLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.05, 1.15),
    makeMat({ color: 0x38bdf8, emissive: 0x2563eb, emissiveIntensity: 0.9 })
  );
  gpuLed.position.set(0.56, 0.05, 0);
  gpu.add(gpuLed);
  // 3 Spinning Underside Fans
  for (const gz of [-0.74, 0, 0.74]) {
    const gf = createRealFan({
      radius: 0.34,
      depth: 0.09,
      blades: 9,
      frameColor: 0x0f172a,
      bladeColor: 0x1f2937,
      spinAxis: 'z',
      spinSpeed: 0.12,
    });
    gf.rotation.x = Math.PI / 2;
    gf.position.set(0, -0.13, gz);
    gpu.add(gf);
  }
  tagDescendants(gpu, 'gpu-parallel');

  // 9. PCIe NIC Expansion Card ('pcie-lanes')
  const nic = addPartGroup(root, 'pcie-lanes', [-0.36, -0.78, -0.75], [0.9, -0.35, -0.35]);
  nic.add(
    new THREE.Mesh(
      makeRoundedBox(0.68, 0.07, 1.05, 0.015, 2),
      makeMat({ color: 0x065f46, map: getMotherboardPcbTexture(), roughness: 0.55 })
    )
  );
  const nicSink = new THREE.Mesh(
    makeRoundedBox(0.32, 0.12, 0.32, 0.015, 2),
    makeMat({ color: 0x2563eb, metalness: 0.75, roughness: 0.28 })
  );
  nicSink.position.y = 0.07;
  nic.add(nicSink);
  tagDescendants(nic, 'pcie-lanes');

  // 10. Modular 850W PSU + Curved Braided ATX & GPU Power Cables ('psu-rails')
  const psu = addPartGroup(root, 'psu-rails', [-0.08, -1.56, -1.25], [0.65, -0.95, -0.75]);
  psu.add(
    new THREE.Mesh(
      makeRoundedBox(1.38, 0.82, 1.48, 0.03, 2),
      makeMat({ color: 0x111827, metalness: 0.55, roughness: 0.42 })
    )
  );
  const psuSticker = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.72),
    makeMat({ color: 0xffffff, map: getPsuLabelTexture(), roughness: 0.45 })
  );
  psuSticker.rotation.y = Math.PI / 2;
  psuSticker.position.x = 0.7;
  psu.add(psuSticker);
  // Braided 24-pin & 12VHPWR cables routing up to motherboard & GPU
  psu.add(
    createBraidedCable(
      [
        [0.1, 0.15, 0.72],
        [-0.35, 0.48, 1.1],
        [-0.55, 1.45, 1.05],
        [-0.6, 1.8, 0.8],
      ],
      0.045,
      0x1e293b
    )
  );
  psu.add(
    createBraidedCable(
      [
        [0.25, 0.2, 0.72],
        [0.52, 0.7, 0.9],
        [0.45, 1.25, 0.55],
      ],
      0.038,
      0x334155
    )
  );
  tagDescendants(psu, 'psu-rails');

  // 11. Cutaway 3.5" Mechanical HDD with Spinning Mirror Platter ('hdd-mechanics')
  const hdd = addPartGroup(root, 'hdd-mechanics', [-0.08, -1.56, 0.85], [0.65, -0.95, 0.8]);
  hdd.add(
    new THREE.Mesh(
      makeRoundedBox(1.25, 0.34, 1.55, 0.03, 2),
      makeMat({ color: 0x1e293b, metalness: 0.65, roughness: 0.38 })
    )
  );
  const hddPlatter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.03, 28),
    makeMat({ color: 0xf8fafc, map: getHddPlatterTexture(), metalness: 0.95, roughness: 0.08 })
  );
  hddPlatter.position.set(0, 0.18, -0.15);
  hddPlatter.userData.spinAxis = 'y';
  hddPlatter.userData.spinSpeed = 0.09;
  hdd.add(hddPlatter);
  const hddArm = new THREE.Mesh(
    makeRoundedBox(0.08, 0.04, 0.68, 0.01, 2),
    makeMat({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
  );
  hddArm.position.set(0.28, 0.2, 0.25);
  hddArm.rotation.y = 0.48;
  hdd.add(hddArm);
  tagDescendants(hdd, 'hdd-mechanics');

  // 12. Frameless Widescreen External Monitor + Stand + DisplayPort Cable ('display-io')
  const disp = addPartGroup(root, 'display-io', [2.35, 0.18, -0.1], [2.4, 0.25, 0]);
  const monFrame = new THREE.Mesh(
    makeRoundedBox(0.1, 1.95, 3.05, 0.03, 2),
    makeMat({ color: 0x0f172a, metalness: 0.4, roughness: 0.45 })
  );
  disp.add(monFrame);
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 1.8),
    makeMat({
      color: 0xffffff,
      map: getMonitorScreenTexture(),
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
      roughness: 0.18,
    })
  );
  monScreen.rotation.y = Math.PI / 2;
  monScreen.position.x = 0.056;
  disp.add(monScreen);
  // Stand column + foot
  const standNeck = new THREE.Mesh(
    makeRoundedBox(0.12, 1.45, 0.18, 0.02, 2),
    makeMat({ color: 0x475569, metalness: 0.8, roughness: 0.28 })
  );
  standNeck.position.set(-0.22, -0.75, 0);
  disp.add(standNeck);
  const standBase = new THREE.Mesh(
    makeRoundedBox(0.85, 0.07, 1.15, 0.02, 2),
    makeMat({ color: 0x475569, metalness: 0.8, roughness: 0.28 })
  );
  standBase.position.set(-0.08, -1.48, 0);
  disp.add(standBase);
  // DisplayPort cable connecting monitor back toward GPU
  disp.add(
    createBraidedCable(
      [
        [-0.1, -0.35, 0],
        [-0.95, -0.85, -0.65],
        [-1.85, -0.45, -1.35],
      ],
      0.028,
      0x334155
    )
  );
  tagDescendants(disp, 'display-io');

  return root;
}

export function buildHardware3DModel(modelId: Hardware3DModelId): THREE.Group {
  switch (modelId) {
    case 'cpu':
      return buildCpuModel();
    case 'cooler':
      return buildCoolerModel();
    case 'gpu':
      return buildGpuModel();
    case 'ram':
      return buildRamModel();
    case 'nvme':
      return buildNvmeModel();
    case 'hdd':
      return buildHddModel();
    case 'motherboard':
      return buildMotherboardModel();
    case 'bios-chipset':
      return buildBiosChipsetModel();
    case 'pcie-nic':
      return buildPcieNicModel();
    case 'psu':
      return buildPsuModel();
    case 'chassis':
      return buildChassisModel();
    case 'display-io':
      return buildDisplayModel();
    case 'full-pc':
    default:
      return buildFullPcAssembly();
  }
}
