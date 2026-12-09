import * as THREE from 'three';
import type { Hardware3DModelId } from '@/types/course';

function makeMat(color: number, metalness = 0.35, roughness = 0.45): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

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
  explodeOffset: [number, number, number] = [0, 0, 0]
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...pos);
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
  // Substrate PCB
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(2.6, 0.14, 2.6),
    makeMat(0x0f766e, 0.2, 0.6),
    'cpu-lga',
    [0, -0.25, 0],
    [0, -0.7, 0]
  );
  // Gold LGA contact array underside
  const lgaGroup = addPartGroup(root, 'cpu-lga', [0, -0.35, 0], [0, -0.95, 0]);
  for (let x = -1.0; x <= 1.0; x += 0.33) {
    for (let z = -1.0; z <= 1.0; z += 0.33) {
      if (Math.abs(x) < 0.3 && Math.abs(z) < 0.3) continue;
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.04, 0.18),
        makeMat(0xf59e0b, 0.85, 0.25)
      );
      pad.position.set(x, 0, z);
      lgaGroup.add(pad);
    }
  }
  tagDescendants(lgaGroup, 'cpu-lga');

  // Silicon Die (Cores + L3 Cache)
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.15, 0.12, 0.9),
    makeMat(0x1d4ed8, 0.75, 0.2),
    'cpu-die',
    [-0.25, -0.08, 0],
    [0, 0.1, 0]
  );
  // Integrated Memory Controller / I/O Die
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.6, 0.11, 0.9),
    makeMat(0x7c3aed, 0.65, 0.3),
    'cpu-imc',
    [0.72, -0.08, 0],
    [0.5, 0.15, 0]
  );
  // Nickel-Plated Copper IHS Heatspreader
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(2.2, 0.22, 2.2),
    makeMat(0xd1d5db, 0.85, 0.22),
    'cpu-ihs',
    [0, 0.24, 0],
    [0, 1.15, 0]
  );
  return root;
}

function buildCoolerModel(): THREE.Group {
  const root = new THREE.Group();
  // Copper Coldplate
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.4, 0.18, 1.4),
    makeMat(0xd97706, 0.85, 0.25),
    'cooler-coldplate',
    [0, -1.0, 0],
    [0, -0.75, 0]
  );
  // Heatpipes (4 copper U-pipes)
  const pipes = addPartGroup(root, 'cooler-heatpipes', [0, 0, 0], [-0.4, 0.3, 0]);
  for (let i = -0.45; i <= 0.45; i += 0.3) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 2.3, 12),
      makeMat(0xb45309, 0.85, 0.25)
    );
    pipe.position.set(i, 0.1, 0);
    pipes.add(pipe);
  }
  tagDescendants(pipes, 'cooler-heatpipes');

  // Aluminum Fin Stack
  const fins = addPartGroup(root, 'cooler-fins', [0, 0.3, 0], [0, 0.4, 0]);
  for (let y = -0.8; y <= 0.85; y += 0.16) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.03, 1.3),
      makeMat(0x9ca3af, 0.75, 0.35)
    );
    fin.position.set(0, y, 0);
    fins.add(fin);
  }
  tagDescendants(fins, 'cooler-fins');

  // PWM Fan
  const fanGroup = addPartGroup(root, 'cooler-fan', [0, 0.3, 0.82], [0, 0.3, 1.0]);
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.9, 0.28),
    makeMat(0x1f2937, 0.2, 0.7)
  );
  fanGroup.add(frame);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.3, 16),
    makeMat(0x2563eb, 0.4, 0.4)
  );
  hub.rotation.x = Math.PI / 2;
  fanGroup.add(hub);
  for (let a = 0; a < 7; a++) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.72, 0.05),
      makeMat(0x4b5563, 0.3, 0.5)
    );
    const angle = (a / 7) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * 0.52, Math.sin(angle) * 0.52, 0.02);
    blade.rotation.z = angle + 0.4;
    fanGroup.add(blade);
  }
  tagDescendants(fanGroup, 'cooler-fan');

  return root;
}

function buildGpuModel(): THREE.Group {
  const root = new THREE.Group();
  // Main PCB
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(4.0, 0.12, 1.65),
    makeMat(0x111827, 0.2, 0.65),
    'gpu-pcie',
    [0, -0.3, 0],
    [0, -0.5, 0]
  );
  // PCIe x16 Gold Fingers
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.8, 0.14, 0.16),
    makeMat(0xf59e0b, 0.9, 0.2),
    'gpu-pcie',
    [-0.6, -0.38, -0.84],
    [0, -0.85, -0.3]
  );
  // GPU Silicon Die
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.85, 0.12, 0.85),
    makeMat(0x2563eb, 0.8, 0.18),
    'gpu-die',
    [-0.25, -0.18, 0],
    [0, 0.1, 0]
  );
  // VRAM Chips surrounding Die
  const vram = addPartGroup(root, 'gpu-vram', [-0.25, -0.19, 0], [0, 0.35, 0]);
  const vramOffsets: [number, number][] = [
    [-0.65, -0.3],
    [-0.65, 0.3],
    [0.65, -0.3],
    [0.65, 0.3],
    [-0.2, -0.62],
    [0.2, -0.62],
  ];
  for (const [vx, vz] of vramOffsets) {
    const chip = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.08, 0.28),
      makeMat(0x374151, 0.35, 0.5)
    );
    chip.position.set(vx, 0, vz);
    vram.add(chip);
  }
  tagDescendants(vram, 'gpu-vram');

  // VRM Power Stages
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.45, 0.18, 1.35),
    makeMat(0x059669, 0.5, 0.4),
    'gpu-vrm',
    [1.15, -0.15, 0],
    [0.5, 0.25, 0]
  );

  // Shroud & Dual Fans
  const coolerGroup = addPartGroup(root, 'gpu-cooler', [0, 0.35, 0], [0, 1.15, 0]);
  const shroud = new THREE.Mesh(
    new THREE.BoxGeometry(4.05, 0.48, 1.7),
    makeMat(0x1f2937, 0.45, 0.4)
  );
  coolerGroup.add(shroud);
  for (const fx of [-1.05, 0.95]) {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.5, 20),
      makeMat(0x3b82f6, 0.4, 0.35)
    );
    ring.position.set(fx, 0.02, 0);
    coolerGroup.add(ring);
  }
  tagDescendants(coolerGroup, 'gpu-cooler');

  return root;
}

function buildRamModel(): THREE.Group {
  const root = new THREE.Group();
  // PCB
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.8, 0.85, 0.08),
    makeMat(0x065f46, 0.2, 0.6),
    'ram-pins',
    [0, 0, 0],
    [0, 0, 0]
  );
  // 288-pin Gold Edge
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.6, 0.14, 0.1),
    makeMat(0xf59e0b, 0.9, 0.2),
    'ram-pins',
    [0, -0.45, 0],
    [0, -0.4, 0]
  );
  // 8 DRAM ICs
  const ics = addPartGroup(root, 'ram-ics', [0, 0.02, 0.08], [0, 0, 0.45]);
  for (let i = -1.45; i <= 1.45; i += 0.41) {
    if (Math.abs(i) < 0.15) continue;
    const chip = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.42, 0.06),
      makeMat(0x1f2937, 0.3, 0.5)
    );
    chip.position.set(i, 0, 0);
    ics.add(chip);
  }
  tagDescendants(ics, 'ram-ics');

  // DDR5 PMIC Power IC in Center
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.26, 0.32, 0.08),
    makeMat(0x7c3aed, 0.6, 0.3),
    'ram-pmic',
    [0, 0.05, 0.09],
    [0, 0.35, 0.65]
  );
  // SPD EEPROM
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.18, 0.18, 0.08),
    makeMat(0x0891b2, 0.5, 0.4),
    'ram-spd',
    [0, -0.22, 0.09],
    [0, -0.25, 0.65]
  );
  // Aluminum Heatspreader
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.85, 0.92, 0.12),
    makeMat(0x374151, 0.75, 0.3),
    'ram-spreader',
    [0, 0.14, -0.14],
    [0, 0.65, -0.8]
  );
  return root;
}

function buildNvmeModel(): THREE.Group {
  const root = new THREE.Group();
  // M.2 2280 PCB
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.6, 0.08, 1.05),
    makeMat(0x111827, 0.25, 0.6),
    'nvme-m2',
    [0, 0, 0],
    [0, -0.35, 0]
  );
  // M.2 Key-M Connector
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.28, 0.1, 0.92),
    makeMat(0xf59e0b, 0.9, 0.2),
    'nvme-m2',
    [-1.85, 0, 0],
    [-0.5, -0.35, 0]
  );
  // Controller ASIC
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.65, 0.12, 0.65),
    makeMat(0x2563eb, 0.75, 0.25),
    'nvme-controller',
    [-1.05, 0.1, 0],
    [0, 0.7, 0]
  );
  // DRAM Buffer Chip
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.45, 0.1, 0.55),
    makeMat(0x059669, 0.5, 0.4),
    'nvme-dram',
    [-0.25, 0.09, 0],
    [0, 0.7, 0]
  );
  // 3D NAND Flash Packages
  const nand = addPartGroup(root, 'nvme-nand', [0.85, 0.1, 0], [0.3, 0.75, 0]);
  for (const nx of [-0.42, 0.42]) {
    const pkg = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.11, 0.85),
      makeMat(0x374151, 0.35, 0.5)
    );
    pkg.position.set(nx, 0, 0);
    nand.add(pkg);
  }
  tagDescendants(nand, 'nvme-nand');
  return root;
}

function buildHddModel(): THREE.Group {
  const root = new THREE.Group();
  // Chassis Enclosure Base
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(2.8, 0.45, 3.8),
    makeMat(0x1f2937, 0.6, 0.45),
    'hdd-pcb',
    [0, -0.35, 0],
    [0, -0.6, 0]
  );
  // Magnetic Platters
  const platters = addPartGroup(root, 'hdd-platter', [0, 0.05, -0.45], [0, 0.55, 0]);
  for (const py of [-0.08, 0.08]) {
    const disk = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.04, 32),
      makeMat(0xe5e7eb, 0.95, 0.1)
    );
    disk.position.set(0, py, 0);
    platters.add(disk);
  }
  tagDescendants(platters, 'hdd-platter');

  // Spindle Motor Hub
  addTaggedMesh(
    root,
    new THREE.CylinderGeometry(0.28, 0.28, 0.36, 20),
    makeMat(0xf59e0b, 0.85, 0.25),
    'hdd-spindle',
    [0, 0.05, -0.45],
    [0, 0.9, 0]
  );
  // Voice-Coil Actuator Arm & Read/Write Head
  const armGroup = addPartGroup(root, 'hdd-actuator', [0.75, 0.15, 1.05], [0.55, 0.65, 0.3]);
  const pivot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.22, 16),
    makeMat(0x2563eb, 0.6, 0.3)
  );
  armGroup.add(pivot);
  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.06, 1.45),
    makeMat(0x9ca3af, 0.8, 0.25)
  );
  arm.position.set(-0.42, 0.05, -0.65);
  arm.rotation.y = 0.52;
  armGroup.add(arm);
  tagDescendants(armGroup, 'hdd-actuator');

  return root;
}

function buildMotherboardModel(): THREE.Group {
  const root = new THREE.Group();
  // Main ATX PCB
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.8, 0.12, 4.4),
    makeMat(0x111827, 0.25, 0.65),
    'mobo-pch',
    [0, -0.25, 0],
    [0, -0.4, 0]
  );
  // CPU Socket
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.1, 0.14, 1.1),
    makeMat(0xd1d5db, 0.75, 0.3),
    'mobo-socket',
    [-0.35, -0.12, -0.9],
    [0, 0.55, 0]
  );
  // VRM Heatsinks + Phases
  const vrm = addPartGroup(root, 'mobo-vrm', [-1.25, 0.02, -0.9], [-0.5, 0.65, 0]);
  vrm.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 1.4), makeMat(0x374151, 0.7, 0.35)));
  tagDescendants(vrm, 'mobo-vrm');

  // DIMM Slots (4 vertical banks)
  const dimm = addPartGroup(root, 'mobo-dimm', [0.85, -0.04, -0.9], [0.4, 0.6, 0]);
  for (let i = -0.3; i <= 0.3; i += 0.2) {
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24, 1.5),
      makeMat(0x2563eb, 0.3, 0.5)
    );
    slot.position.set(i, 0, 0);
    dimm.add(slot);
  }
  tagDescendants(dimm, 'mobo-dimm');

  // PCIe x16 & x4 Slots
  const pcie = addPartGroup(root, 'mobo-pcie', [-0.35, -0.08, 0.85], [0, 0.55, 0.4]);
  for (const pz of [-0.35, 0.35, 0.95]) {
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.16, 0.14),
      makeMat(pz === -0.35 ? 0xf59e0b : 0x4b5563, 0.6, 0.35)
    );
    slot.position.set(0, 0, pz);
    pcie.add(slot);
  }
  tagDescendants(pcie, 'mobo-pcie');

  // Chipset PCH Heatsink
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.0, 0.2, 1.0),
    makeMat(0x059669, 0.65, 0.35),
    'mobo-pch',
    [1.05, -0.08, 1.15],
    [0.45, 0.6, 0.45]
  );

  // 24-Pin ATX Power Header
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.22, 0.24, 1.1),
    makeMat(0x7c3aed, 0.3, 0.5),
    'mobo-atx',
    [1.65, -0.05, -0.7],
    [0.6, 0.5, 0]
  );
  return root;
}

function buildBiosChipsetModel(): THREE.Group {
  const root = new THREE.Group();
  // Board substrate
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.2, 0.14, 2.6),
    makeMat(0x0f172a, 0.3, 0.6),
    'bios-pch',
    [0, -0.25, 0],
    [0, -0.4, 0]
  );
  // SPI NOR Flash Chip (UEFI Firmware)
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.55, 0.16, 0.55),
    makeMat(0x2563eb, 0.6, 0.3),
    'bios-spi',
    [-0.9, -0.08, -0.4],
    [-0.4, 0.75, 0]
  );
  // CR2032 CMOS Battery
  addTaggedMesh(
    root,
    new THREE.CylinderGeometry(0.45, 0.45, 0.14, 24),
    makeMat(0xe5e7eb, 0.9, 0.15),
    'bios-cmos',
    [0.85, -0.08, -0.45],
    [0.45, 0.8, 0]
  );
  // PCH / Chipset Die
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.05, 0.2, 1.05),
    makeMat(0x059669, 0.7, 0.3),
    'bios-pch',
    [0, -0.06, 0.55],
    [0, 0.65, 0.4]
  );
  // Crystal Clock Oscillator
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.42, 0.14, 0.22),
    makeMat(0xf59e0b, 0.85, 0.2),
    'bios-clock',
    [-0.9, -0.08, 0.6],
    [-0.45, 0.65, 0.4]
  );
  return root;
}

function buildPcieNicModel(): THREE.Group {
  const root = new THREE.Group();
  // NIC PCB
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.0, 1.4, 0.1),
    makeMat(0x065f46, 0.25, 0.55),
    'pcie-serdes',
    [0, 0, 0],
    [0, 0, 0]
  );
  // PCIe x4/x8 Edge Gold Connector
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.4, 0.18, 0.12),
    makeMat(0xf59e0b, 0.9, 0.2),
    'pcie-edge',
    [-0.35, -0.76, 0],
    [0, -0.65, 0]
  );
  // NIC Controller / PHY Chip + Heatsink
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.85, 0.85, 0.24),
    makeMat(0x2563eb, 0.75, 0.3),
    'pcie-phy',
    [0.1, 0.05, 0.16],
    [0, 0.2, 0.8]
  );
  // RJ45 / SFP+ Dual Cage
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.55, 0.95, 0.45),
    makeMat(0xd1d5db, 0.85, 0.25),
    'pcie-port',
    [-1.35, 0.1, 0.15],
    [-0.65, 0, 0.4]
  );
  return root;
}

function buildPsuModel(): THREE.Group {
  const root = new THREE.Group();
  // Outer Housing Base
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.0, 0.14, 2.8),
    makeMat(0x1f2937, 0.6, 0.45),
    'psu-rails',
    [0, -0.7, 0],
    [0, -0.5, 0]
  );
  // Primary Bulk Capacitors (High Voltage DC)
  const caps = addPartGroup(root, 'psu-caps', [-0.85, -0.1, -0.5], [-0.45, 0.55, -0.3]);
  for (const cx of [-0.25, 0.25]) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.95, 18),
      makeMat(0x2563eb, 0.5, 0.35)
    );
    cap.position.set(cx, 0, 0);
    caps.add(cap);
  }
  tagDescendants(caps, 'psu-caps');

  // Main Switching Transformer
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.85, 0.95, 0.85),
    makeMat(0xf59e0b, 0.6, 0.35),
    'psu-transformer',
    [0.15, -0.1, 0],
    [0, 0.65, 0]
  );
  // DC-DC +12V/+5V/+3.3V Regulator Board
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.3, 0.85, 2.1),
    makeMat(0x059669, 0.4, 0.5),
    'psu-rails',
    [1.0, -0.15, 0],
    [0.5, 0.55, 0]
  );
  // Modular Output Backplane
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.18, 1.1, 2.6),
    makeMat(0x374151, 0.4, 0.5),
    'psu-modular',
    [1.48, -0.1, 0],
    [1.0, 0, 0]
  );
  return root;
}

function buildChassisModel(): THREE.Group {
  const root = new THREE.Group();
  // Chassis Frame
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(2.1, 3.6, 3.8),
    makeMat(0x1f2937, 0.5, 0.55),
    'case-standoffs',
    [0, 0, 0],
    [0, 0, 0]
  );
  // Front Mesh Intake
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(2.12, 3.5, 0.18),
    makeMat(0x2563eb, 0.4, 0.45),
    'case-intake',
    [0, 0, 2.02],
    [0, 0, 0.95]
  );
  // Rear Exhaust Fan
  addTaggedMesh(
    root,
    new THREE.CylinderGeometry(0.55, 0.55, 0.2, 20),
    makeMat(0xef4444, 0.4, 0.4),
    'case-exhaust',
    [0, 0.95, -1.96],
    [0, 0, -0.9],
    [Math.PI / 2, 0, 0]
  );
  // PSU Basement Shroud
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(2.14, 0.8, 3.82),
    makeMat(0x111827, 0.6, 0.5),
    'case-shroud',
    [0, -1.42, 0],
    [0, -0.85, 0]
  );
  return root;
}

function buildDisplayModel(): THREE.Group {
  const root = new THREE.Group();
  // Stand
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.4, 0.14, 1.0),
    makeMat(0x374151, 0.7, 0.35),
    'disp-ports',
    [0, -1.55, -0.25],
    [0, -0.4, 0]
  );
  // Backlight + Diffuser Layer
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.8, 2.2, 0.14),
    makeMat(0xe5e7eb, 0.3, 0.25),
    'disp-backlight',
    [0, 0, -0.25],
    [0, 0, -0.9]
  );
  // TCON Timing Controller Board
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.5, 0.55, 0.16),
    makeMat(0x059669, 0.4, 0.5),
    'disp-tcon',
    [0, -0.85, -0.4],
    [0, -0.5, -1.25]
  );
  // Liquid Crystal + RGB Subpixel Panel
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(3.8, 2.2, 0.08),
    makeMat(0x2563eb, 0.65, 0.2),
    'disp-panel',
    [0, 0, 0.1],
    [0, 0, 0.75]
  );
  // DisplayPort / USB4 I/O Hub
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.2, 0.25, 0.22),
    makeMat(0xf59e0b, 0.8, 0.25),
    'disp-ports',
    [0.8, -1.02, -0.35],
    [0.45, -0.45, -0.9]
  );
  return root;
}

function buildFullPcAssembly(): THREE.Group {
  const root = new THREE.Group();

  // Chassis Backplate & Frame
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.15, 4.2, 4.4),
    makeMat(0x1f2937, 0.55, 0.5),
    'chassis-airflow',
    [-0.9, 0, 0],
    [-1.4, 0, 0]
  );
  // Motherboard
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.12, 3.0, 2.6),
    makeMat(0x111827, 0.3, 0.6),
    'motherboard-bus',
    [-0.7, 0.4, 0.1],
    [-0.6, 0, 0]
  );
  // Chipset / BIOS
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.14, 0.55, 0.55),
    makeMat(0x059669, 0.6, 0.35),
    'uefi-boot',
    [-0.6, -0.45, -0.65],
    [-0.2, -0.3, -0.5]
  );
  // CPU
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.16, 0.72, 0.72),
    makeMat(0xd1d5db, 0.85, 0.2),
    'cpu-pipeline',
    [-0.56, 1.0, 0.25],
    [0.15, 0.4, 0]
  );
  // CPU Cooler
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.9, 0.95, 0.85),
    makeMat(0x6b7280, 0.75, 0.3),
    'thermal-cooler',
    [-0.02, 1.0, 0.25],
    [1.35, 0.65, 0]
  );
  // RAM Sticks (2x DIMMs)
  const ramGroup = addPartGroup(root, 'ram-channels', [-0.45, 1.0, -0.55], [0.75, 0.45, -0.5]);
  for (const rz of [-0.08, 0.08]) {
    const stick = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.95, 0.06),
      makeMat(0x3b82f6, 0.6, 0.3)
    );
    stick.position.set(0, 0, rz);
    ramGroup.add(stick);
  }
  tagDescendants(ramGroup, 'ram-channels');

  // NVMe SSD
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.08, 0.28, 0.95),
    makeMat(0x06b6d4, 0.65, 0.3),
    'nvme-nand',
    [-0.58, 0.15, 0.2],
    [0.45, 0, 0.3]
  );
  // GPU
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.15, 0.36, 2.25),
    makeMat(0x2563eb, 0.65, 0.3),
    'gpu-parallel',
    [-0.1, -0.25, 0.25],
    [1.45, -0.2, 0.35]
  );
  // PCIe / NIC Card
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.75, 0.12, 1.15),
    makeMat(0x10b981, 0.5, 0.4),
    'pcie-lanes',
    [-0.3, -0.82, 0.6],
    [0.95, -0.5, 0.55]
  );
  // PSU
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.4, 0.85, 1.45),
    makeMat(0xf59e0b, 0.65, 0.35),
    'psu-rails',
    [-0.1, -1.6, 1.1],
    [0.6, -1.1, 0.8]
  );
  // HDD Bay
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(1.2, 0.4, 1.45),
    makeMat(0x8b5cf6, 0.55, 0.4),
    'hdd-mechanics',
    [-0.1, -1.6, -1.05],
    [0.6, -1.1, -0.95]
  );
  // External Display & I/O
  addTaggedMesh(
    root,
    new THREE.BoxGeometry(0.14, 1.9, 2.8),
    makeMat(0x38bdf8, 0.5, 0.25),
    'display-io',
    [2.1, 0.3, 0],
    [2.65, 0.3, 0]
  );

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
