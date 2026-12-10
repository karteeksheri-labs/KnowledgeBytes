import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface MaterialOpts {
  color: number;
  metalness?: number;
  roughness?: number;
  map?: THREE.Texture | null;
  emissive?: number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
}

export function makeMat(opts: MaterialOpts): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: opts.color,
    metalness: opts.metalness ?? 0.35,
    roughness: opts.roughness ?? 0.45,
    map: opts.map ?? null,
    emissive: opts.emissive !== undefined ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
  });
}

export function makeRoundedBox(
  w: number,
  h: number,
  d: number,
  radius = 0.04,
  segments = 3
): RoundedBoxGeometry {
  const safeR = Math.min(radius, w * 0.3, h * 0.3, d * 0.3);
  return new RoundedBoxGeometry(w, h, d, segments, Math.max(0.004, safeR));
}

export interface RealFanOptions {
  radius: number;
  depth: number;
  blades?: number;
  frameColor?: number;
  bladeColor?: number;
  ledRingColor?: number;
  spinAxis?: 'x' | 'y' | 'z';
  spinSpeed?: number;
}

/**
 * Builds an authentic axial PC fan in local XY plane (air blows along +Z),
 * with open circular shroud ring, corner mounting ears, motor hub, and curved pitched blades.
 */
export function createRealFan(opts: RealFanOptions): THREE.Group {
  const {
    radius,
    depth,
    blades = 9,
    frameColor = 0x1e293b,
    bladeColor = 0x334155,
    ledRingColor,
    spinAxis = 'z',
    spinSpeed = 0.09,
  } = opts;

  const fan = new THREE.Group();
  const frameMat = makeMat({ color: frameColor, metalness: 0.3, roughness: 0.55 });
  const bladeMat = makeMat({ color: bladeColor, metalness: 0.25, roughness: 0.38, side: THREE.DoubleSide });

  // Outer hollow shroud ring (lathe/cylinder wall)
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius, depth * 0.32, 10, 28),
    frameMat
  );
  fan.add(outerRing);

  // Corner mounting lugs
  const lugOffset = radius * 0.78;
  const lugSize = radius * 0.26;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lug = new THREE.Mesh(
        makeRoundedBox(lugSize, lugSize, depth * 0.9, 0.015, 2),
        frameMat
      );
      lug.position.set(sx * lugOffset, sy * lugOffset, 0);
      fan.add(lug);
    }
  }

  // Optional subtle LED halo ring
  if (ledRingColor !== undefined) {
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.92, 0.014, 8, 32),
      makeMat({
        color: ledRingColor,
        emissive: ledRingColor,
        emissiveIntensity: 0.75,
        roughness: 0.2,
      })
    );
    ledRing.position.z = depth * 0.25;
    fan.add(ledRing);
  }

  // 4 rear stator struts
  for (let i = 0; i < 4; i++) {
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.88, 0.025, 0.02),
      frameMat
    );
    strut.position.z = -depth * 0.32;
    strut.rotation.z = (i * Math.PI) / 4 + Math.PI / 8;
    fan.add(strut);
  }

  // Spinning rotor assembly (hub + pitched swept blades)
  const rotor = new THREE.Group();
  rotor.userData.spinAxis = spinAxis;
  rotor.userData.spinSpeed = spinSpeed;

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, depth * 0.62, 20),
    makeMat({ color: 0x0f172a, metalness: 0.65, roughness: 0.28 })
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const hubCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, depth * 0.66, 20),
    makeMat({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 })
  );
  hubCap.rotation.x = Math.PI / 2;
  rotor.add(hubCap);

  const bladeLen = radius * 0.62;
  const bladeWidth = radius * 0.28;
  for (let i = 0; i < blades; i++) {
    const angle = (i / blades) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;

    const blade = new THREE.Mesh(
      makeRoundedBox(bladeLen, bladeWidth, 0.016, 0.008, 2),
      bladeMat
    );
    blade.position.set(radius * 0.54, 0, 0);
    blade.rotation.x = 0.48; // realistic aerodynamic pitch
    blade.rotation.y = -0.14;
    pivot.add(blade);
    rotor.add(pivot);
  }

  fan.add(rotor);
  return fan;
}

/**
 * Smooth bent copper heatpipe along control points.
 */
export function createCopperHeatpipe(
  points: [number, number, number][],
  radius = 0.048
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const geom = new THREE.TubeGeometry(curve, 24, radius, 12, false);
  const mat = makeMat({ color: 0xd97706, metalness: 0.92, roughness: 0.22 });
  return new THREE.Mesh(geom, mat);
}

/**
 * Braided sleeved PSU / DisplayPort cable with molded connector caps.
 */
export function createBraidedCable(
  points: [number, number, number][],
  radius = 0.04,
  color = 0x1e293b
): THREE.Group {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const geom = new THREE.TubeGeometry(curve, 28, radius, 10, false);
  const mat = makeMat({ color, metalness: 0.1, roughness: 0.85 });
  group.add(new THREE.Mesh(geom, mat));

  const plugMat = makeMat({ color: 0x0f172a, metalness: 0.25, roughness: 0.6 });
  for (const pt of [points[0], points[points.length - 1]]) {
    const cap = new THREE.Mesh(makeRoundedBox(radius * 2.8, radius * 2.8, radius * 3.2, 0.015, 2), plugMat);
    cap.position.set(...pt);
    group.add(cap);
  }
  return group;
}

/**
 * Row of cylindrical solid-state aluminum capacitors + square VRM ferrite chokes.
 */
export function createSmdCapacitorBank(
  count: number,
  spacing: number,
  axis: 'x' | 'z' = 'z'
): THREE.Group {
  const group = new THREE.Group();
  const capMat = makeMat({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 });
  const topMarkMat = makeMat({ color: 0x1d4ed8, metalness: 0.2, roughness: 0.5 });
  const chokeMat = makeMat({ color: 0x334155, metalness: 0.35, roughness: 0.65 });

  const start = -((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i++) {
    const offset = start + i * spacing;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.11, 12), capMat);
    const mark = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 12), topMarkMat);
    const choke = new THREE.Mesh(makeRoundedBox(0.095, 0.075, 0.095, 0.01, 2), chokeMat);

    if (axis === 'z') {
      cap.position.set(-0.07, 0.055, offset);
      mark.position.set(-0.07, 0.112, offset);
      choke.position.set(0.07, 0.038, offset);
    } else {
      cap.position.set(offset, 0.055, -0.07);
      mark.position.set(offset, 0.112, -0.07);
      choke.position.set(offset, 0.038, 0.07);
    }
    group.add(cap, mark, choke);
  }
  return group;
}
