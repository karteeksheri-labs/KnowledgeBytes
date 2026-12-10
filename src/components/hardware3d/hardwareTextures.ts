import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture | null>();

function createCanvasTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture | null {
  if (textureCache.has(key)) return textureCache.get(key) ?? null;
  if (typeof document === 'undefined') {
    textureCache.set(key, null);
    return null;
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      textureCache.set(key, null);
      return null;
    }
    draw(ctx, width, height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    textureCache.set(key, tex);
    return tex;
  } catch {
    textureCache.set(key, null);
    return null;
  }
}

export function getMotherboardPcbTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('mobo-pcb-v2', 1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#0c131d';
    ctx.fillRect(0, 0, w, h);

    // Subtle woven fiberglass PCB texture
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    // Copper / Gold routed differential trace buses
    ctx.strokeStyle = 'rgba(217, 170, 74, 0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const y = 240 + i * 10;
      ctx.beginPath();
      ctx.moveTo(310, y);
      ctx.lineTo(480, y);
      ctx.lineTo(525, y + 32);
      ctx.lineTo(660, y + 32);
      ctx.stroke();
    }

    // PCIe parallel trace lanes
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 16; i++) {
      const x = 220 + i * 11;
      ctx.beginPath();
      ctx.moveTo(x, 450);
      ctx.lineTo(x, 690);
      ctx.lineTo(x + 65, 760);
      ctx.stroke();
    }

    // Brass / Silver mounting hole rings
    const holes: [number, number][] = [
      [50, 50],
      [w - 50, 50],
      [50, h - 50],
      [w - 50, h - 50],
      [w / 2, 50],
      [w / 2, h - 50],
    ];
    for (const [hx, hy] of holes) {
      ctx.beginPath();
      ctx.arc(hx, hy, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx, hy, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#070b12';
      ctx.fill();
    }

    // Silkscreen markings
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('KB-Z790 PRO ATX', 60, h - 75);
    ctx.font = 'bold 17px monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.fillText('DDR5 BOOST · 6400+ MT/s', 600, 120);
    ctx.fillText('PCIe 5.0 x16', 180, 595);
    ctx.fillText('M.2_1 GEN5 x4', 320, 495);
    ctx.fillText('ATX_24P', w - 155, 290);
  });
}

export function getCpuIhsTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('cpu-ihs-v2', 512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#d8dee6');
    grad.addColorStop(0.5, '#eef2f6');
    grad.addColorStop(1, '#bcc5d1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed nickel horizontal micro-lines
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.045)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Inner bevel outline
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Golden Pin-1 corner triangle
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(32, h - 32);
    ctx.lineTo(86, h - 32);
    ctx.lineTo(32, h - 86);
    ctx.closePath();
    ctx.fill();

    // Laser-etched CPU markings
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('KB CORE i9', w / 2, 175);
    ctx.font = 'bold 26px monospace';
    ctx.fillText('14900K · 5.80 GHz', w / 2, 230);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText('24C / 32T · LGA 1700', w / 2, 280);
    ctx.fillText('S/N: KB-8492-X7', w / 2, 330);

    // Mini QR / DataMatrix block
    ctx.fillStyle = '#334155';
    for (let gx = 0; gx < 6; gx++) {
      for (let gy = 0; gy < 6; gy++) {
        if ((gx * 3 + gy * 7) % 2 === 0) {
          ctx.fillRect(w - 96 + gx * 9, h - 96 + gy * 9, 7, 7);
        }
      }
    }
  });
}

export function getSiliconDieTexture(variant: 'cpu' | 'gpu'): THREE.CanvasTexture | null {
  return createCanvasTexture(`silicon-die-${variant}`, 512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (variant === 'cpu') {
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#1e3a8a');
      grad.addColorStop(1, '#312e81');
    } else {
      grad.addColorStop(0, '#09152b');
      grad.addColorStop(0.5, '#0f4c81');
      grad.addColorStop(1, '#164e63');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const cols = variant === 'cpu' ? 6 : 10;
    const rows = variant === 'cpu' ? 4 : 8;
    const pad = 28;
    const cellW = (w - pad * 2) / cols;
    const cellH = (h - pad * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = pad + c * cellW + 4;
        const y = pad + r * cellH + 4;
        ctx.fillStyle =
          (r + c) % 2 === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(167, 139, 250, 0.22)';
        ctx.fillRect(x, y, cellW - 8, cellH - 8);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x, y, cellW - 8, cellH - 8);
      }
    }
  });
}

export function getRamSpreaderTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('ram-spreader-v2', 512, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(0.5, '#334155');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let x = 24; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 14, h);
      ctx.stroke();
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('KB VENGEANCE · DDR5-6400', 26, 56);
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('32GB (2x16GB) · CL32-39-39 · 1.35V', 26, 86);
  });
}

export function getGoldPinsTexture(pinCount = 48): THREE.CanvasTexture | null {
  return createCanvasTexture(`gold-pins-${pinCount}`, 512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, w, h);
    const step = w / pinCount;
    for (let i = 0; i < pinCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#fbbf24';
      ctx.fillRect(i * step + 1, 6, Math.max(2, step - 3), h - 10);
    }
  });
}

export function getNvmeStickerTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('nvme-sticker-v2', 512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('KB 990 PRO NVMe', 28, 66);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('M.2 2280 · PCIe 5.0 x4 · 2TB', 28, 112);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px monospace';
    ctx.fillText('SEQ READ 14,500 MB/s · 3D TLC NAND', 28, 150);
  });
}

export function getGpuBackplateTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('gpu-backplate-v2', 1024, 384, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#18212f');
    grad.addColorStop(0.5, '#283548');
    grad.addColorStop(1, '#131b26');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Flow-through cooling vent slots on right half
    ctx.fillStyle = '#070b12';
    for (let i = 0; i < 8; i++) {
      const x = 640 + i * 38;
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x + 20, 60);
      ctx.lineTo(x - 20, h - 60);
      ctx.lineTo(x - 40, h - 60);
      ctx.closePath();
      ctx.fill();
    }

    // Silkscreen branding
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.font = 'bold 42px monospace';
    ctx.fillText('KB-RTX COMPUTE', 56, 130);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('24GB GDDR6X · PCIe 5.0 · FLOW-THROUGH', 56, 175);
  });
}

export function getPsuLabelTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('psu-label-v2', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, 18, h);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('KB-850P PLATINUM', 36, 58);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('850W · 80 PLUS PLATINUM · ATX 3.0', 36, 95);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 118, w - 58, 108);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('+12V: 70.8A (849W)   +5V: 20A', 52, 156);
    ctx.fillText('+3.3V: 20A (100W)    ACTIVE PFC', 52, 194);
  });
}

export function getHoneycombGrilleTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('honeycomb-grille-v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#030712';
    const r = 10;
    const dx = r * 1.75;
    const dy = r * 1.55;
    for (let row = 0; row < h / dy + 1; row++) {
      for (let col = 0; col < w / dx + 1; col++) {
        const cx = col * dx + (row % 2 === 1 ? dx / 2 : 0);
        const cy = row * dy;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i + Math.PI / 6;
          const px = cx + (r - 2) * Math.cos(ang);
          const py = cy + (r - 2) * Math.sin(ang);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  });
}

export function getCmosBatteryTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('cmos-cr2032-v2', 256, 256, (ctx, w, h) => {
    const rad = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w / 2);
    rad.addColorStop(0, '#f8fafc');
    rad.addColorStop(0.7, '#cbd5e1');
    rad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('+', w / 2, 72);
    ctx.font = 'bold 30px monospace';
    ctx.fillText('CR2032', w / 2, 134);
    ctx.font = 'bold 18px monospace';
    ctx.fillText('3V LITHIUM', w / 2, 174);
  });
}

export function getMonitorScreenTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('monitor-screen-v2', 1024, 576, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#070b14');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Top bar
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 52);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('KnowledgeBytes OS · Hardware Telemetry', 28, 34);
    ctx.fillStyle = '#10b981';
    ctx.fillText('144 Hz · DP 1.4 · HDR ON', w - 330, 34);

    // Telemetry cards
    const cards = [
      { title: 'CPU CORE', val: '5.80 GHz', sub: '62°C · 1.24V', color: '#3b82f6' },
      { title: 'GPU COMPUTE', val: '2,640 MHz', sub: '285W · 24GB VRAM', color: '#8b5cf6' },
      { title: 'DDR5 RAM', val: '6,400 MT/s', sub: 'Dual Channel · 102 GB/s', color: '#10b981' },
      { title: 'NVMe GEN5', val: '14.5 GB/s', sub: 'PCIe 5.0 x4 · 41°C', color: '#f59e0b' },
    ];
    cards.forEach((c, idx) => {
      const x = 32 + idx * 244;
      ctx.fillStyle = '#172033';
      ctx.fillRect(x, 82, 224, 150);
      ctx.fillStyle = c.color;
      ctx.fillRect(x, 82, 224, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(c.title, x + 18, 118);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 30px monospace';
      ctx.fillText(c.val, x + 18, 166);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px monospace';
      ctx.fillText(c.sub, x + 18, 204);
    });

    // Live frame-time waveform panel
    ctx.fillStyle = '#111827';
    ctx.fillRect(32, 260, w - 64, 280);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 260, w - 64, 280);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 56; x <= w - 56; x += 18) {
      const y = 415 + Math.sin(x * 0.03) * 48 + Math.cos(x * 0.08) * 18;
      if (x === 56) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('REAL-TIME BUS BANDWIDTH & PIPELINE THROUGHPUT', 56, 298);
  });
}

export function getHddPlatterTexture(): THREE.CanvasTexture | null {
  return createCanvasTexture('hdd-platter-v2', 512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, w / 2);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.35, '#d1d5db');
    grad.addColorStop(0.7, '#f1f5f9');
    grad.addColorStop(1, '#9ca3af');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Concentric magnetic tracks
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
    ctx.lineWidth = 1.5;
    for (let r = 56; r < w / 2 - 12; r += 10) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}
