import gsap from 'gsap';

interface InspectionItem {
  id: string;
  title: string;
  imageLabel: string;
  findings: { label: string; x: number; y: number; w: number; h: number; severity: 'danger' | 'warning' | 'success' }[];
  report: string;
}

const samples: InspectionItem[] = [
  {
    id: 'dam',
    title: '大坝主体表面检测',
    imageLabel: '大坝下游面',
    findings: [
      { label: '细微裂缝 (0.3mm)', x: 35, y: 28, w: 80, h: 40, severity: 'warning' },
      { label: '表面正常', x: 60, y: 45, w: 60, h: 50, severity: 'success' },
      { label: '疑似渗漏痕迹', x: 22, y: 55, w: 50, h: 35, severity: 'danger' },
    ],
    report: '检测时间：2026-05-07 09:30\n检测区域：大坝下游面（EL.600-630）\n发现异常：2处\n  ⚠️ 细微裂缝（0.3mm）：位于EL.615处，建议跟踪监测\n  🔴 疑似渗漏痕迹：位于EL.608处，建议安排人工复检\n综合评定：需关注，建议本周内安排复检',
  },
  {
    id: 'spillway',
    title: '泄洪闸结构检测',
    imageLabel: '2号泄洪闸',
    findings: [
      { label: '闸门密封正常', x: 30, y: 40, w: 70, h: 45, severity: 'success' },
      { label: '液压杆外观正常', x: 55, y: 20, w: 40, h: 35, severity: 'success' },
    ],
    report: '检测时间：2026-05-07 10:15\n检测区域：2号泄洪闸\n发现异常：0处\n综合评定：正常，各部件运行良好\n下次检查：按季度计划执行',
  },
  {
    id: 'perimeter',
    title: '库区边坡巡检',
    imageLabel: '右岸边坡',
    findings: [
      { label: '植被覆盖正常', x: 15, y: 50, w: 85, h: 45, severity: 'success' },
      { label: '小型冲刷沟', x: 70, y: 30, w: 35, h: 25, severity: 'warning' },
    ],
    report: '检测时间：2026-05-07 11:00\n检测区域：右岸边坡（桩号0+800-1+200）\n发现异常：1处\n  ⚠️ 小型冲刷沟：坡面出现雨水冲刷痕迹，但深度<15cm\n北斗位移监测数据正常，无滑坡风险\n综合评定：正常，汛期加强监测频次',
  },
];

export class InspectionViewer {
  private container: HTMLElement;
  private currentIndex = 0;
  private imageCanvas!: HTMLCanvasElement;
  private scanning = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.build();
    this.injectStyles();
    setTimeout(() => this.loadSample(0), 300);
  }

  private build(): void {
    this.container.innerHTML = `
      <div class="inspect-gallery" id="inspect-gallery">
        ${samples.map((s, i) => `
          <button class="inspect-thumb ${i === 0 ? 'active' : ''}" data-index="${i}">${s.title}</button>
        `).join('')}
      </div>
      <div class="inspect-main">
        <div class="inspect-image-panel">
          <div class="inspect-image-label" id="inspect-label">${samples[0].imageLabel}</div>
          <div class="inspect-image-wrap">
            <canvas class="inspect-canvas" id="inspect-canvas"></canvas>
            <div class="inspect-scan-line" id="scan-line"></div>
            <div class="inspect-overlay" id="inspect-overlay"></div>
          </div>
          <button class="btn primary" id="inspect-scan">🔍 开始扫描</button>
        </div>
        <div class="inspect-report-panel">
          <div class="card-title">📊 AI 巡检报告</div>
          <pre class="inspect-report" id="inspect-report"></pre>
        </div>
      </div>
    `;

    this.imageCanvas = this.container.querySelector('#inspect-canvas')!;

    this.container.querySelector('#inspect-gallery')?.addEventListener('click', (e) => {
      const thumb = (e.target as HTMLElement).closest('.inspect-thumb') as HTMLElement;
      if (!thumb) return;
      this.currentIndex = parseInt(thumb.dataset.index!);
      this.loadSample(this.currentIndex);
    });

    this.container.querySelector('#inspect-scan')?.addEventListener('click', () => {
      this.runScanAnimation();
    });
  }

  private loadSample(index: number): void {
    const sample = samples[index];
    // Update gallery
    this.container.querySelectorAll('.inspect-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
    // Update label
    const label = this.container.querySelector('#inspect-label')!;
    label.textContent = sample.imageLabel;
    // Clear
    const overlay = this.container.querySelector('#inspect-overlay')!;
    overlay.innerHTML = '';
    const report = this.container.querySelector('#inspect-report')!;
    report.textContent = '';
    // Draw placeholder
    this.drawPlaceholder(sample);
  }

  private drawPlaceholder(sample: InspectionItem): void {
    const canvas = this.imageCanvas;
    const dpr = 2;
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    canvas.style.width = canvas.offsetWidth + 'px';
    canvas.style.height = canvas.offsetHeight + 'px';
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    // Shared background
    ctx.fillStyle = '#0f1726';
    ctx.fillRect(0, 0, w, h);

    if (sample.id === 'dam') {
      this.drawDamScene(ctx, w, h);
    } else if (sample.id === 'spillway') {
      this.drawSpillwayScene(ctx, w, h);
    } else {
      this.drawSlopeScene(ctx, w, h);
    }

    // Scale ruler (right side)
    this.drawScaleRuler(ctx, w, h);

    // Border overlay for "camera" effect
    ctx.strokeStyle = 'rgba(0,180,216,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Corner brackets
    const bSize = 16;
    ctx.strokeStyle = 'rgba(0,180,216,0.3)';
    ctx.lineWidth = 1.5;
    this.drawCornerBracket(ctx, 6, 6, bSize, false); // top-left
    this.drawCornerBracket(ctx, w - 6, 6, bSize, true); // top-right
    this.drawCornerBracket(ctx, 6, h - 6, bSize, false, true); // bottom-left
    this.drawCornerBracket(ctx, w - 6, h - 6, bSize, true, true); // bottom-right

    // Top-left overlay text
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(10, 10, 120, 28);
    ctx.fillStyle = '#00b4d8';
    ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
    ctx.fillText('🛫 无人机航拍', 17, 30);
  }

  private drawCornerBracket(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, mirror: boolean, bottom = false): void {
    const mx = mirror ? -1 : 1;
    const my = bottom ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * my);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + s * mx, cy);
    ctx.stroke();
  }

  private drawDamScene(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, '#1a3a5c');
    sky.addColorStop(0.5, '#2a5a8c');
    sky.addColorStop(1, '#4a7aaa');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.5);

    // Clouds
    this.drawCloud(ctx, w * 0.15, h * 0.1, 0.8);
    this.drawCloud(ctx, w * 0.6, h * 0.18, 0.6);
    this.drawCloud(ctx, w * 0.4, h * 0.06, 0.5);

    // Water (reservoir)
    const water = ctx.createLinearGradient(0, h * 0.45, 0, h * 0.65);
    water.addColorStop(0, '#1a6080');
    water.addColorStop(1, '#0d3d55');
    ctx.fillStyle = water;
    ctx.fillRect(0, h * 0.45, w * 0.35, h * 0.2);
    // Water shimmer
    for (let i = 0; i < 8; i++) {
      const sx = w * 0.05 + i * w * 0.04;
      ctx.strokeStyle = `rgba(180,220,255,${0.1 + i * 0.02})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, h * 0.48);
      ctx.lineTo(sx + w * 0.03, h * 0.48);
      ctx.stroke();
    }

    // Mountains in background
    ctx.beginPath();
    ctx.moveTo(0, h * 0.48);
    ctx.lineTo(w * 0.12, h * 0.28);
    ctx.lineTo(w * 0.28, h * 0.38);
    ctx.lineTo(w * 0.42, h * 0.25);
    ctx.lineTo(w * 0.55, h * 0.33);
    ctx.lineTo(w * 0.7, h * 0.22);
    ctx.lineTo(w, h * 0.35);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const mountGrad = ctx.createLinearGradient(0, 0, 0, h);
    mountGrad.addColorStop(0, '#364c5c');
    mountGrad.addColorStop(0.3, '#2d4038');
    mountGrad.addColorStop(1, '#1a2a1a');
    ctx.fillStyle = mountGrad;
    ctx.fill();

    // Dam structure
    const damGrad = ctx.createLinearGradient(0, 0, w * 0.2, 0);
    damGrad.addColorStop(0, '#445566');
    damGrad.addColorStop(0.5, '#556677');
    damGrad.addColorStop(1, '#3a4a5b');
    ctx.fillStyle = damGrad;
    ctx.fillRect(w * 0.32, h * 0.22, w * 0.4, h * 0.6);

    // Dam face details - concrete blocks pattern
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.5;
    const blockH = h * 0.08;
    const blockW = w * 0.06;
    for (let row = 0; row < 8; row++) {
      const y = h * 0.24 + row * blockH;
      for (let col = 0; col < 7; col++) {
        ctx.strokeRect(w * 0.33 + col * blockW, y, blockW, blockH);
      }
    }

    // Dam crest
    ctx.fillStyle = '#5a6a7a';
    ctx.fillRect(w * 0.31, h * 0.2, w * 0.42, h * 0.04);
    // Crest railing
    for (let x = w * 0.32; x < w * 0.72; x += w * 0.03) {
      ctx.fillStyle = '#889999';
      ctx.fillRect(x, h * 0.17, 2, h * 0.07);
    }

    // Spillway gates (3 gates)
    for (let i = 0; i < 3; i++) {
      const gx = w * 0.36 + i * w * 0.11;
      const gy = h * 0.28;
      ctx.fillStyle = '#334455';
      ctx.fillRect(gx, gy, w * 0.09, h * 0.15);
      ctx.fillStyle = '#3a4d5e';
      ctx.fillRect(gx + 2, gy + 2, w * 0.09 - 4, h * 0.15 - 4);
      // Gate slot lines
      ctx.strokeStyle = '#556677';
      ctx.lineWidth = 1;
      ctx.strokeRect(gx + w * 0.015, gy + h * 0.02, w * 0.06, h * 0.1);
    }

    // Downstream river
    const riverGrad = ctx.createLinearGradient(0, 0, 0, h * 0.1);
    riverGrad.addColorStop(0, '#1a6090');
    riverGrad.addColorStop(1, '#0d3d55');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(w * 0.5, h * 0.78, w * 0.5, h * 0.2);
    // River narrowing
    ctx.beginPath();
    ctx.moveTo(w * 0.7, h * 0.78);
    ctx.quadraticCurveTo(w * 0.8, h * 0.82, w, h * 0.9);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.7, h);
    ctx.closePath();
    ctx.fillStyle = '#1a2a1a';
    ctx.fill();

    // Road on dam crest
    ctx.fillStyle = '#4a5a5a';
    ctx.fillRect(w * 0.31, h * 0.19, w * 0.42, h * 0.02);

    // Info overlay
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(w * 0.03, h * 0.78, 145, 42);
    ctx.fillStyle = '#e8edf3';
    ctx.font = '11px "Microsoft YaHei", sans-serif';
    ctx.fillText('大坝下游面', w * 0.04, h * 0.8);
    ctx.fillStyle = '#8899aa';
    ctx.font = '9px monospace';
    ctx.fillText('EL.600-630 | 2026-05-07 09:30', w * 0.04, h * 0.82);
  }

  private drawSpillwayScene(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.4);
    sky.addColorStop(0, '#1a3050');
    sky.addColorStop(1, '#3a6090');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.4);

    // Concrete structure - main gate housing
    const concreteGrad = ctx.createLinearGradient(0, 0, 0, h);
    concreteGrad.addColorStop(0, '#5a6a7a');
    concreteGrad.addColorStop(0.3, '#4a5a6b');
    concreteGrad.addColorStop(1, '#3a4a5a');
    ctx.fillStyle = concreteGrad;
    ctx.fillRect(w * 0.1, h * 0.05, w * 0.8, h * 0.85);

    // Concrete texture lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let y = h * 0.08; y < h * 0.85; y += h * 0.06) {
      ctx.beginPath(); ctx.moveTo(w * 0.12, y); ctx.lineTo(w * 0.88, y); ctx.stroke();
    }

    // Main gate
    const gateGrad = ctx.createLinearGradient(0, 0, w * 0.1, 0);
    gateGrad.addColorStop(0, '#3a4a5a');
    gateGrad.addColorStop(0.5, '#4a5b6b');
    gateGrad.addColorStop(1, '#3a4a5a');
    ctx.fillStyle = gateGrad;
    ctx.fillRect(w * 0.22, h * 0.1, w * 0.56, h * 0.52);

    // Gate details
    ctx.strokeStyle = '#5a6b7b';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.24, h * 0.12, w * 0.52, h * 0.48);
    // Inner gate lines
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.12); ctx.lineTo(w * 0.5, h * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.24, h * 0.35); ctx.lineTo(w * 0.76, h * 0.35); ctx.stroke();

    // Gate rivets
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.beginPath();
        ctx.arc(w * 0.35 + col * w * 0.1, h * 0.22 + row * h * 0.07, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#667788';
        ctx.fill();
      }
    }

    // Hydraulic cylinders (left and right)
    for (let side = 0; side < 2; side++) {
      const cx = side === 0 ? w * 0.16 : w * 0.78;
      ctx.fillStyle = '#667788';
      ctx.fillRect(cx, h * 0.02, w * 0.06, h * 0.14);
      // Cylinder rod
      const rodGrad = ctx.createLinearGradient(0, 0, w * 0.02, 0);
      rodGrad.addColorStop(0, '#889999');
      rodGrad.addColorStop(1, '#778888');
      ctx.fillStyle = rodGrad;
      ctx.fillRect(cx + w * 0.015, h * 0.14, w * 0.03, h * 0.35);
      // Cylinder base
      ctx.fillStyle = '#556677';
      ctx.fillRect(cx - w * 0.01, h * 0.46, w * 0.08, h * 0.04);
    }

    // Top beam
    ctx.fillStyle = '#4a5a6a';
    ctx.fillRect(w * 0.1, h * 0.02, w * 0.8, h * 0.04);

    // Side walls
    ctx.fillStyle = '#4a5a6a';
    ctx.fillRect(w * 0.08, h * 0.05, w * 0.04, h * 0.85);
    ctx.fillRect(w * 0.88, h * 0.05, w * 0.04, h * 0.85);

    // Ground
    ctx.fillStyle = '#2a3a3a';
    ctx.fillRect(0, h * 0.88, w, h * 0.12);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, h * 0.88); ctx.lineTo(w, h * 0.88); ctx.stroke();

    // Info overlay
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(w * 0.03, h * 0.78, 130, 42);
    ctx.fillStyle = '#e8edf3';
    ctx.font = '11px "Microsoft YaHei", sans-serif';
    ctx.fillText('2号泄洪闸', w * 0.04, h * 0.8);
    ctx.fillStyle = '#8899aa';
    ctx.font = '9px monospace';
    ctx.fillText('2026-05-07 10:15', w * 0.04, h * 0.82);
  }

  private drawSlopeScene(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // This is the "库区边坡巡检" scene - drawing a realistic reservoir slope

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    sky.addColorStop(0, '#1e3a5c');
    sky.addColorStop(0.4, '#356088');
    sky.addColorStop(1, '#5a8ab0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.55);

    // Clouds
    this.drawCloud(ctx, w * 0.2, h * 0.08, 1.0);
    this.drawCloud(ctx, w * 0.55, h * 0.14, 0.7);
    this.drawCloud(ctx, w * 0.75, h * 0.05, 0.55);

    // Distant mountains on the far side of reservoir
    ctx.beginPath();
    ctx.moveTo(0, h * 0.38);
    ctx.lineTo(w * 0.08, h * 0.28);
    ctx.lineTo(w * 0.18, h * 0.32);
    ctx.lineTo(w * 0.25, h * 0.22);
    ctx.lineTo(w * 0.35, h * 0.28);
    ctx.lineTo(w * 0.45, h * 0.2);
    ctx.lineTo(w * 0.55, h * 0.26);
    ctx.lineTo(w * 0.7, h * 0.18);
    ctx.lineTo(w * 0.82, h * 0.24);
    ctx.lineTo(w * 0.9, h * 0.22);
    ctx.lineTo(w, h * 0.28);
    ctx.lineTo(w, h * 0.5);
    ctx.lineTo(0, h * 0.5);
    ctx.closePath();
    const mountGrad = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    mountGrad.addColorStop(0, '#3a5a4a');
    mountGrad.addColorStop(0.5, '#2a4a3a');
    mountGrad.addColorStop(1, '#1a3a2a');
    ctx.fillStyle = mountGrad;
    ctx.fill();

    // Reservoir water surface
    const waterGrad = ctx.createLinearGradient(0, h * 0.4, 0, h * 0.55);
    waterGrad.addColorStop(0, '#1a6890');
    waterGrad.addColorStop(0.5, '#156080');
    waterGrad.addColorStop(1, '#0d4a65');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(w * 0.25, h * 0.4, w * 0.6, h * 0.1);

    // Water ripples
    ctx.strokeStyle = 'rgba(180,215,240,0.12)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 10; i++) {
      const rx = w * 0.28 + i * w * 0.055;
      const ry = h * 0.43 + Math.sin(i * 0.7) * h * 0.02;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + w * 0.04, ry);
      ctx.stroke();
    }

    // Near-side terrain (the slope being inspected)
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.02, h * 0.48);
    ctx.lineTo(w * 0.3, h * 0.35);
    ctx.lineTo(w * 0.6, h * 0.28);
    ctx.lineTo(w * 0.92, h * 0.42);
    ctx.lineTo(w, h * 0.48);
    ctx.lineTo(w, h);
    ctx.closePath();
    const slopeGrad = ctx.createLinearGradient(0, 0, 0, h);
    slopeGrad.addColorStop(0, '#4a6a2a');
    slopeGrad.addColorStop(0.2, '#3d5a22');
    slopeGrad.addColorStop(0.5, '#35501e');
    slopeGrad.addColorStop(0.8, '#2d4518');
    slopeGrad.addColorStop(1, '#1a3010');
    ctx.fillStyle = slopeGrad;
    ctx.fill();

    // Slope terracing / benches
    ctx.strokeStyle = 'rgba(140,180,120,0.15)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const y = h * 0.35 + i * h * 0.04;
      ctx.beginPath();
      ctx.moveTo(w * 0.05 + i * 0.02, y);
      ctx.quadraticCurveTo(w * 0.4, y + h * 0.01, w * 0.9 - i * 0.05, y - h * 0.01 * i);
      ctx.stroke();
    }

    // Vegetation patches (small irregular green areas)
    for (let i = 0; i < 15; i++) {
      const vx = w * 0.08 + Math.random() * w * 0.8;
      const vy = h * 0.32 + Math.random() * h * 0.5;
      ctx.beginPath();
      ctx.arc(vx, vy, 4 + Math.random() * 8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${80 + Math.random() * 60},${120 + Math.random() * 80},${40 + Math.random() * 40},0.4)`;
      ctx.fill();
    }

    // Trees silhouettes along the ridge
    for (let i = 0; i < 6; i++) {
      const tx = w * 0.08 + i * w * 0.16;
      const ty = h * 0.3 + Math.sin(i * 0.5) * h * 0.04;
      this.drawTree(ctx, tx, ty, 6 + i * 2);
    }

    // Slope drainage ditches
    ctx.strokeStyle = 'rgba(120,150,100,0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 8]);
    for (let i = 0; i < 3; i++) {
      const dx = w * 0.15 + i * w * 0.25;
      ctx.beginPath();
      ctx.moveTo(dx, h * 0.33);
      ctx.quadraticCurveTo(dx - w * 0.03, h * 0.55, dx + w * 0.05, h * 0.95);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Erosion gully (small冲刷沟 - the warning finding)
    ctx.beginPath();
    const gullyX = w * 0.72;
    const gullyY = h * 0.4;
    ctx.moveTo(gullyX - 10, gullyY - 5);
    ctx.quadraticCurveTo(gullyX, gullyY + 25, gullyX + 5, gullyY + 50);
    ctx.quadraticCurveTo(gullyX + 6, gullyY + 52, gullyX - 8, gullyY + 5);
    ctx.quadraticCurveTo(gullyX - 5, gullyY - 10, gullyX - 10, gullyY - 5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(200,160,100,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,160,100,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Water edge (shoreline)
    ctx.beginPath();
    ctx.moveTo(w * 0.02, h * 0.48);
    ctx.quadraticCurveTo(w * 0.15, h * 0.44, w * 0.3, h * 0.45);
    ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.75, h * 0.425);
    ctx.quadraticCurveTo(w * 0.88, h * 0.43, w, h * 0.48);
    ctx.strokeStyle = 'rgba(180,220,240,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Concrete monitoring marker (北斗监测点)
    const mmx = w * 0.55;
    const mmy = h * 0.36;
    ctx.fillStyle = '#667788';
    ctx.fillRect(mmx - 5, mmy - 5, 10, 10);
    ctx.fillStyle = '#889999';
    ctx.fillRect(mmx - 3, mmy - 3, 6, 6);
    ctx.fillStyle = '#f0c040';
    ctx.beginPath();
    ctx.arc(mmx, mmy, 2, 0, Math.PI * 2);
    ctx.fill();
    // Label
    ctx.fillStyle = '#f0c040';
    ctx.font = '8px monospace';
    ctx.fillText('北斗监测点', mmx - 18, mmy - 9);

    // GPS coordinate overlay
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(w * 0.03, h * 0.78, 155, 42);
    ctx.fillStyle = '#e8edf3';
    ctx.font = '11px "Microsoft YaHei", sans-serif';
    ctx.fillText('右岸边坡', w * 0.04, h * 0.8);
    ctx.fillStyle = '#8899aa';
    ctx.font = '9px monospace';
    ctx.fillText('桩号0+800-1+200 | 2026-05-07', w * 0.04, h * 0.82);

    // Altitude markers
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(w * 0.01, h * 0.3, 28, 14);
    ctx.fillStyle = '#8899aa';
    ctx.font = '8px monospace';
    ctx.fillText('EL.650', w * 0.015, h * 0.31);

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(w * 0.01, h * 0.45, 28, 14);
    ctx.fillText('EL.630', w * 0.015, h * 0.46);
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.arc(25, -5, 15, 0, Math.PI * 2);
    ctx.arc(45, 0, 18, 0, Math.PI * 2);
    ctx.arc(20, 8, 14, 0, Math.PI * 2);
    ctx.arc(35, 5, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    // Trunk
    ctx.fillStyle = '#3a3020';
    ctx.fillRect(x - size * 0.15, y - size * 0.4, size * 0.3, size * 0.5);
    // Canopy
    ctx.beginPath();
    ctx.arc(x, y - size * 0.6, size * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#2a4a1a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - size * 0.2, y - size * 0.5, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + size * 0.2, y - size * 0.55, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawScaleRuler(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const rx = w - 18;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(rx - 3, h * 0.08, 10, h * 0.82);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(rx, h * 0.1); ctx.lineTo(rx + 4, h * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx, h * 0.5); ctx.lineTo(rx + 4, h * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx, h * 0.88); ctx.lineTo(rx + 4, h * 0.88); ctx.stroke();
    ctx.fillStyle = '#8899aa';
    ctx.font = '8px monospace';
    ctx.fillText('30m', rx - 28, h * 0.105);
    ctx.fillText('15m', rx - 28, h * 0.505);
    ctx.fillText('0m', rx - 24, h * 0.885);
  }

  private runScanAnimation(): void {
    if (this.scanning) return;
    this.scanning = true;
    const sample = samples[this.currentIndex];
    const scanLine = this.container.querySelector('#scan-line') as HTMLElement;
    const overlay = this.container.querySelector('#inspect-overlay')!;
    const report = this.container.querySelector('#inspect-report')!;

    // Reset
    overlay.innerHTML = '';
    report.textContent = '';
    scanLine.style.display = 'block';
    scanLine.style.top = '0';

    // Animate scan line
    gsap.to(scanLine, {
      top: '100%',
      duration: 2,
      ease: 'power1.inOut',
      onComplete: () => {
        scanLine.style.display = 'none';
        // Show findings as boxes
        sample.findings.forEach((f, i) => {
          setTimeout(() => {
            const box = document.createElement('div');
            box.className = `inspect-box box-${f.severity}`;
            box.style.cssText = `
              left:${f.x}%; top:${f.y}%;
              width:${f.w}px; height:${f.h}px;
              animation: fadeIn 0.4s ease both;
            `;
            box.innerHTML = `<span class="inspect-box-label">${f.label}</span>`;
            overlay.appendChild(box);
          }, i * 600);
        });

        // Typewriter report
        setTimeout(() => {
          this.typewriteReport(report, sample.report);
        }, sample.findings.length * 600 + 400);

        this.scanning = false;
      },
    });
  }

  private typewriteReport(el: HTMLElement, text: string): void {
    let i = 0;
    const speed = 20;
    const tick = () => {
      if (i < text.length) {
        i += speed;
        el.textContent = text.substring(0, i);
        requestAnimationFrame(() => setTimeout(tick, 16));
      }
    };
    tick();
  }

  private injectStyles(): void {
    if (document.getElementById('inspect-styles')) return;
    const style = document.createElement('style');
    style.id = 'inspect-styles';
    style.textContent = `
      .inspect-gallery {
        display: flex; gap: 0.5rem; margin-bottom: 1rem;
      }
      .inspect-thumb {
        padding: 0.4rem 1rem;
        border-radius: 8px;
        border: 1px solid rgba(255,255,255,0.1);
        background: transparent;
        color: var(--text-secondary);
        font-size: 0.85rem; cursor: pointer;
        font-family: inherit;
        transition: all 0.2s ease;
      }
      .inspect-thumb.active {
        background: rgba(0,180,216,0.12);
        border-color: var(--accent);
        color: var(--accent);
      }
      .inspect-main {
        display: grid; grid-template-columns: 1fr 1fr;
        gap: 1.5rem; width: 100%;
      }
      .inspect-image-panel {
        display: flex; flex-direction: column; align-items: center; gap: 0.8rem;
      }
      .inspect-image-label {
        font-size: 0.9rem; color: var(--text-secondary);
        text-align: center;
      }
      .inspect-image-wrap {
        position: relative; width: 100%;
        aspect-ratio: 16/10;
        background: #0a0e17;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.06);
      }
      .inspect-canvas {
        width: 100%; height: 100%;
      }
      .inspect-scan-line {
        position: absolute; left: 0; right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, var(--accent), transparent);
        box-shadow: 0 0 10px rgba(0,180,216,0.6);
        display: none;
      }
      .inspect-overlay {
        position: absolute; inset: 0;
      }
      .inspect-box {
        position: absolute;
        border: 2px solid;
        border-radius: 4px;
        display: flex; align-items: flex-end;
      }
      .inspect-box.box-danger { border-color: var(--danger); background: rgba(230,57,70,0.08); }
      .inspect-box.box-warning { border-color: var(--warning); background: rgba(244,162,97,0.08); }
      .inspect-box.box-success { border-color: var(--success); background: rgba(46,196,182,0.08); }
      .inspect-box-label {
        font-size: 0.7rem; padding: 0.1rem 0.3rem;
        background: rgba(0,0,0,0.7);
        color: var(--text-primary);
        white-space: nowrap;
        position: absolute; bottom: -18px; left: 0;
      }
      .inspect-report-panel {
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px; padding: 1rem 1.2rem;
      }
      .inspect-report {
        font-family: var(--font-mono);
        font-size: 0.82rem; color: var(--text-secondary);
        white-space: pre-wrap; line-height: 1.6;
        margin-top: 0.5rem;
        min-height: 200px;
      }
    `;
    document.head.appendChild(style);
  }
}
