import type { Track } from '@/types/course';
import { hwModule1Lessons } from './hardware/hwModule1Silicon';
import { hwModule2Lessons } from './hardware/hwModule2MemoryStorage';
import { hwModule3Lessons } from './hardware/hwModule3Backbone';
import { hwModule4Lessons } from './hardware/hwModule4PowerIo';

export const computerHardwareTrack: Track = {
  id: 'computer-hardware',
  slug: 'computer-hardware',
  title: 'Computer Hardware: 3D Component Architecture',
  shortTitle: 'Computer Hardware',
  category: 'Hardware & Architecture',
  tagline: 'Rotate 3D PC assemblies, explode components, and understand every chip inside a computer.',
  description:
    'A complete 4-module, 12-component visual interactive course covering CPU, Cooling, GPU, RAM, NVMe, HDD, Motherboard, UEFI, PCIe/NICs, PSU, Chassis Airflow, and Display I/O—complete with rotatable Three.js 3D models and live functional simulators.',
  accentColor: '#059669',
  has3DExplorer: true,
  status: 'active',
  modules: [
    {
      id: 'hw-silicon',
      order: 1,
      title: 'Core Processing & Silicon',
      description: 'CPU instruction pipelines, phase-change cooling, and massive GPU parallelism.',
      accentColor: '#2563eb',
    },
    {
      id: 'hw-memory',
      order: 2,
      title: 'Memory & High-Speed Storage',
      description: 'DDR5 dual-channel RAM, NVMe 3D NAND flash controllers, and mechanical HDD physics.',
      accentColor: '#059669',
    },
    {
      id: 'hw-backbone',
      order: 3,
      title: 'Backbone, Buses & Firmware',
      description: 'Motherboard VRMs & trace routing, UEFI boot chain, and PCIe SerDes lanes.',
      accentColor: '#7c3aed',
    },
    {
      id: 'hw-power',
      order: 4,
      title: 'Power, Enclosure & External I/O',
      description: 'PSU +12V rails & efficiency curves, positive-pressure airflow, and Display/USB4 pipelines.',
      accentColor: '#d97706',
    },
  ],
  lessons: [
    ...hwModule1Lessons,
    ...hwModule2Lessons,
    ...hwModule3Lessons,
    ...hwModule4Lessons,
  ],
  graphEdges: [
    { from: 'psu-power-supply-unit', to: 'motherboard-system-board', label: '24-pin + EPS 12V' },
    { from: 'motherboard-system-board', to: 'cpu-central-processing-unit', label: 'VRM + LGA socket' },
    { from: 'cpu-central-processing-unit', to: 'cpu-cooler-thermal-management', label: 'TDP heat load' },
    { from: 'cpu-central-processing-unit', to: 'ram-system-memory', label: 'IMC dual-channel' },
    { from: 'motherboard-system-board', to: 'chipset-uefi-boot-firmware', label: 'hosts SPI + PCH' },
    { from: 'chipset-uefi-boot-firmware', to: 'ram-system-memory', label: 'PEI memory train' },
    { from: 'motherboard-system-board', to: 'pcie-expansion-network-cards', label: 'PCIe slots' },
    { from: 'cpu-central-processing-unit', to: 'gpu-graphics-processing-unit', label: 'CPU-direct x16' },
    { from: 'psu-power-supply-unit', to: 'gpu-graphics-processing-unit', label: '12V-2x6 power' },
    { from: 'cpu-central-processing-unit', to: 'nvme-ssd-solid-state-storage', label: 'CPU-direct M.2 x4' },
    { from: 'chipset-uefi-boot-firmware', to: 'hdd-hard-disk-drive', label: 'SATA via PCH' },
    { from: 'pc-chassis-airflow-form-factors', to: 'cpu-cooler-thermal-management', label: 'cool intake CFM' },
    { from: 'gpu-graphics-processing-unit', to: 'display-monitor-external-io', label: 'DP / HDMI scanout' },
  ],
};
