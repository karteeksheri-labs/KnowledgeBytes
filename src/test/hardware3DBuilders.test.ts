import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { buildHardware3DModel } from '@/components/hardware3d/hardware3DBuilders';
import { computerHardwareTrack } from '@/data/computerHardwareTrack';

describe('Realistic 3D Hardware Builders', () => {
  it('builds Full-PC 3D Assembly with rich multi-mesh real hardware parts (no placeholder boxes) and all 12 component tags', () => {
    const fullPc = buildHardware3DModel('full-pc');
    const taggedPartIds = new Set<string>();
    let meshCount = 0;
    let spinCount = 0;
    let explodeCount = 0;

    fullPc.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        meshCount += 1;
      }
      if (typeof obj.userData?.partId === 'string') {
        taggedPartIds.add(obj.userData.partId);
      }
      if (obj.userData?.spinAxis) {
        spinCount += 1;
      }
      if (obj.userData?.explodeOffset) {
        explodeCount += 1;
      }
    });

    // Previously full-pc had only 12 plain boxes; now it is a multi-hundred-mesh real PC assembly
    expect(meshCount).toBeGreaterThan(120);
    expect(spinCount).toBeGreaterThanOrEqual(8); // 3 intake + 1 exhaust + 1 cooler + 3 GPU fans + 1 HDD platter
    expect(explodeCount).toBeGreaterThanOrEqual(12);

    for (const lesson of computerHardwareTrack.lessons) {
      expect(taggedPartIds.has(lesson.simulatorId)).toBe(true);
    }
  });

  it('every hardware lesson dedicated 3D model tags every subPart id from hardwareAnatomy', () => {
    for (const lesson of computerHardwareTrack.lessons) {
      const anatomy = lesson.hardwareAnatomy!;
      const model = buildHardware3DModel(anatomy.modelId);
      const tagged = new Set<string>();
      let meshes = 0;

      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) meshes += 1;
        if (typeof obj.userData?.partId === 'string') {
          tagged.add(obj.userData.partId);
        }
      });

      expect(meshes).toBeGreaterThanOrEqual(4);
      for (const sp of anatomy.subParts) {
        expect(tagged.has(sp.id)).toBe(true);
      }
    }
  });
});
