import gsap from 'gsap';

interface StepData {
  id: string;
  label: string;
  icon: string;
  title: string;
  description: string;
  input?: { type: 'select' | 'range'; options?: string[]; label: string; param: string };
}

const steps: StepData[] = [
  {
    id: 'forecast', label: '预报', icon: '🔮',
    title: 'AI 智能预报',
    description: '结合气象、水文、历史洪水、上游来水数据，进行来水预测、洪峰预测、风险预测',
    input: { type: 'select', options: ['小雨 (≤10mm)', '中雨 (10-25mm)', '大雨 (25-50mm)', '暴雨 (≥50mm)'], label: '降雨等级', param: 'rain' },
  },
  {
    id: 'warning', label: '预警', icon: '⚠️',
    title: 'AI 智能预警',
    description: '自动识别超限异常、设备风险、水位异常，自动分级告警',
  },
  {
    id: 'rehearsal', label: '预演', icon: '🎬',
    title: 'AI 动态预演',
    description: '基于数字孪生，自动生成淹没范围、工程影响、风险区域，形成动态推演',
  },
  {
    id: 'plan', label: '预案', icon: '📋',
    title: 'AI 预案生成',
    description: '自动匹配历史预案，生成调度建议，AI不是聊天，而是"给出调度建议"',
  },
];

export class FourPreFlow {
  private container: HTMLElement;
  private currentStep = 0;
  private outputEl!: HTMLElement;
  private floodCanvas!: HTMLCanvasElement;
  private floodAnimating = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.build();
    this.injectStyles();
  }

  private build(): void {
    this.container.innerHTML = `
      <div class="fourpre-progress">
        <div class="fourpre-progress-bar" id="fourpre-bar"></div>
      </div>
      <div class="fourpre-steps" id="fourpre-steps">
        ${steps.map((s, i) => `
          <div class="fourpre-step" data-step="${i}">
            <div class="fourpre-step-circle ${i === 0 ? 'active' : ''}"><span>${s.icon}</span></div>
            <div class="fourpre-step-label">${s.label}</div>
          </div>
        `).join('')}
      </div>
      <div class="fourpre-content" id="fourpre-content">
        <h3 class="fourpre-step-title">${steps[0].title}</h3>
        <p class="fourpre-step-desc">${steps[0].description}</p>
        <div class="fourpre-input" id="fourpre-input">
          <label>降雨等级</label>
          <select id="fourpre-select">
            ${steps[0].input!.options!.map(o => `<option>${o}</option>`).join('')}
          </select>
          <button class="btn primary" id="fourpre-run">开始预测</button>
        </div>
      </div>
      <div class="fourpre-output" id="fourpre-output"></div>
      <canvas class="fourpre-canvas" id="fourpre-canvas"></canvas>
      <div class="fourpre-nav">
        <button class="btn" id="fourpre-prev" disabled>← 上一步</button>
        <button class="btn primary" id="fourpre-next">下一步 →</button>
      </div>
    `;

    this.outputEl = this.container.querySelector('#fourpre-output')!;
    this.floodCanvas = this.container.querySelector('#fourpre-canvas')!;

    this.bindStepClicks();
    this.bindNavButtons();
  }

  private bindStepClicks(): void {
    this.container.querySelectorAll('.fourpre-step').forEach(el => {
      el.addEventListener('click', () => {
        const step = parseInt((el as HTMLElement).dataset.step!);
        this.goToStep(step);
      });
    });
  }

  private bindNavButtons(): void {
    this.container.querySelector('#fourpre-prev')?.addEventListener('click', () => {
      if (this.currentStep > 0) this.goToStep(this.currentStep - 1);
    });
    this.container.querySelector('#fourpre-next')?.addEventListener('click', () => {
      if (this.currentStep < 3) this.goToStep(this.currentStep + 1);
    });
    this.container.querySelector('#fourpre-run')?.addEventListener('click', () => {
      this.runCurrentStep();
    });
  }

  private goToStep(index: number): void {
    this.currentStep = index;
    const step = steps[index];

    // Update step indicators
    this.container.querySelectorAll('.fourpre-step-circle').forEach((el, i) => {
      el.classList.toggle('active', i === index);
      el.classList.toggle('done', i < index);
    });

    // Update progress bar
    const bar = this.container.querySelector('#fourpre-bar') as HTMLElement;
    bar.style.width = `${(index / 3) * 100}%`;

    // Update content
    const content = this.container.querySelector('#fourpre-content')!;
    const title = content.querySelector('.fourpre-step-title')!;
    const desc = content.querySelector('.fourpre-step-desc')!;

    gsap.to(content, { opacity: 0, duration: 0.2, onComplete: () => {
      title.textContent = step.title;
      desc.textContent = step.description;
      this.updateInputArea(step);
      gsap.to(content, { opacity: 1, duration: 0.3 });
    }});

    // Nav buttons
    const prevBtn = this.container.querySelector('#fourpre-prev') as HTMLButtonElement;
    const nextBtn = this.container.querySelector('#fourpre-next') as HTMLButtonElement;
    prevBtn.disabled = index === 0;
    nextBtn.textContent = index === 3 ? '完成 ✓' : '下一步 →';

    // Clear canvas when not on rehearsal step
    if (index !== 2) {
      this.floodCanvas.style.display = 'none';
      this.floodAnimating = false;
    } else {
      this.floodCanvas.style.display = 'block';
    }

    // Auto-run for warning/preview step
    if (index === 1 || index === 2 || index === 3) {
      setTimeout(() => this.runCurrentStep(), 400);
    }
  }

  private updateInputArea(step: StepData): void {
    const inputArea = this.container.querySelector('#fourpre-input')!;
    if (step.input) {
      inputArea.style.display = 'flex';
      inputArea.querySelector('label')!.textContent = step.input.label;
    } else {
      inputArea.style.display = 'none';
    }
  }

  private runCurrentStep(): void {
    const step = steps[this.currentStep];
    const output = this.outputEl;

    switch (step.id) {
      case 'forecast':
        this.runForecast(output);
        break;
      case 'warning':
        this.runWarning(output);
        break;
      case 'rehearsal':
        this.runRehearsal(output);
        break;
      case 'plan':
        this.runPlan(output);
        break;
    }
  }

  private runForecast(output: HTMLElement): void {
    const select = this.container.querySelector('#fourpre-select') as HTMLSelectElement;
    const rainLevel = select?.value || '中雨';
    const predictions: Record<string, { inflow: number; peak: string; risk: string }> = {
      '小雨 (≤10mm)': { inflow: 2100, peak: '无明显洪峰', risk: '低' },
      '中雨 (10-25mm)': { inflow: 3200, peak: '24h后约3800m³/s', risk: '中等' },
      '大雨 (25-50mm)': { inflow: 4500, peak: '18h后约5200m³/s', risk: '较高' },
      '暴雨 (≥50mm)': { inflow: 6500, peak: '12h后约7800m³/s', risk: '高' },
    };
    const result = predictions[rainLevel];
    output.classList.add('visible');
    output.innerHTML = `
      <div class="fourpre-result anim-fade-in-up">
        <div class="fourpre-result-title">📊 预测结果</div>
        <div class="fourpre-result-grid">
          <div><strong>降雨等级</strong><span>${rainLevel}</span></div>
          <div><strong>预计入库流量</strong><span>${result.inflow} m³/s</span></div>
          <div><strong>洪峰预测</strong><span>${result.peak}</span></div>
          <div><strong>风险等级</strong><span class="risk-${result.risk}">${result.risk}</span></div>
        </div>
      </div>
    `;
  }

  private runWarning(output: HTMLElement): void {
    output.classList.add('visible');
    output.innerHTML = `
      <div class="fourpre-result anim-fade-in-up">
        <div class="fourpre-result-title">⚠️ 预警分析</div>
        <div class="warning-list">
          <div class="warning-item high"><span class="warn-dot"></span>上游来水超警戒：预计18h后超4500m³/s</div>
          <div class="warning-item medium"><span class="warn-dot"></span>3号机组轴承温度偏高（78°C）</div>
          <div class="warning-item medium"><span class="warn-dot"></span>坝体渗流P12点数值微增</div>
          <div class="warning-item low"><span class="warn-dot"></span>下游水位传感器通信异常</div>
        </div>
      </div>
    `;
  }

  private runRehearsal(output: HTMLElement): void {
    output.classList.add('visible');
    output.innerHTML = `
      <div class="fourpre-result anim-fade-in-up">
        <div class="fourpre-result-title">🎬 洪水推演动画</div>
        <p>下方动画展示：暴雨场景下，洪水淹没范围随时间变化</p>
      </div>
    `;
    this.runFloodAnimation();
  }

  private runFloodAnimation(): void {
    this.floodCanvas.style.display = 'block';
    this.floodAnimating = true;
    const canvas = this.floodCanvas;
    const ctx = canvas.getContext('2d')!;
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    canvas.style.width = canvas.offsetWidth + 'px';
    canvas.style.height = canvas.offsetHeight + 'px';
    ctx.scale(2, 2);

    const w = canvas.width / 2;
    const h = canvas.height / 2;
    let waterLevel = 0;
    const waterMax = h * 0.8;

    const drawScene = () => {
      ctx.clearRect(0, 0, w, h);
      // Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#1a1a2e');
      skyGrad.addColorStop(1, '#16213e');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Mountains / terrain
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w * 0.15, h * 0.35);
      ctx.lineTo(w * 0.3, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.3);
      ctx.lineTo(w * 0.7, h * 0.4);
      ctx.lineTo(w * 0.85, h * 0.32);
      ctx.lineTo(w, h * 0.45);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const landGrad = ctx.createLinearGradient(0, 0, 0, h);
      landGrad.addColorStop(0, '#2d5016');
      landGrad.addColorStop(1, '#1a3009');
      ctx.fillStyle = landGrad;
      ctx.fill();

      // Dam
      ctx.fillStyle = '#445566';
      ctx.fillRect(w * 0.42, h * 0.25, w * 0.12, h * 0.25);
      ctx.fillStyle = '#556677';
      ctx.fillRect(w * 0.43, h * 0.24, w * 0.1, h * 0.07);

      // Water
      ctx.beginPath();
      const waterY = h * 0.5 - waterLevel;
      ctx.moveTo(0, h * 0.5);
      for (let x = 0; x <= w; x += 20) {
        ctx.lineTo(x, waterY + Math.sin(x * 0.02 + Date.now() * 0.002) * 4);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const waterGrad = ctx.createLinearGradient(0, 0, 0, h);
      waterGrad.addColorStop(0, 'rgba(0, 180, 216, 0.5)');
      waterGrad.addColorStop(1, 'rgba(0, 100, 160, 0.7)');
      ctx.fillStyle = waterGrad;
      ctx.fill();

      // Risk area overlay (red)
      if (waterLevel > h * 0.3) {
        ctx.fillStyle = `rgba(230, 57, 70, ${Math.min(0.3, (waterLevel - h * 0.3) / h * 0.5)})`;
        ctx.fillRect(0, h * 0.42, w * 0.38, h * 0.15);
      }

      if (this.floodAnimating) {
        waterLevel += 0.5;
        if (waterLevel > waterMax) waterLevel = waterMax;
        requestAnimationFrame(drawScene);
      }
    };
    waterLevel = 0;
    drawScene();
  }

  private runPlan(output: HTMLElement): void {
    output.classList.add('visible');
    output.innerHTML = `
      <div class="fourpre-result anim-fade-in-up">
        <div class="fourpre-result-title">📋 AI 调度建议方案</div>
        <div class="plan-cards">
          <div class="plan-card">
            <strong>方案A（推荐）</strong>
            <span>开启2号+3号泄洪闸，泄洪量1200m³/s</span>
            <small>预计影响：下游水位控制在警戒线以下，淹没面积最小</small>
          </div>
          <div class="plan-card">
            <strong>方案B</strong>
            <span>仅开启3号泄洪闸，泄洪量800m³/s</span>
            <small>预计影响：下游安全，但库容压力较大</small>
          </div>
          <div class="plan-card">
            <strong>方案C（保守）</strong>
            <span>开启1-3号全部泄洪闸，泄洪量1800m³/s</span>
            <small>预计影响：下游部分区域可能超警戒</small>
          </div>
        </div>
      </div>
    `;
  }

  private injectStyles(): void {
    if (document.getElementById('fourpre-styles')) return;
    const style = document.createElement('style');
    style.id = 'fourpre-styles';
    style.textContent = `
      .fourpre-progress {
        height: 3px; background: rgba(255,255,255,0.06);
        border-radius: 2px; margin-bottom: 1.5rem;
        max-width: 800px; width: 100%;
      }
      .fourpre-progress-bar {
        height: 100%; background: var(--accent);
        border-radius: 2px; width: 0;
        transition: width 0.5s ease;
      }
      .fourpre-steps {
        display: flex; justify-content: center; gap: 3rem;
        margin-bottom: 1.5rem;
      }
      .fourpre-step {
        display: flex; flex-direction: column; align-items: center;
        cursor: pointer;
      }
      .fourpre-step-circle {
        width: 48px; height: 48px;
        border-radius: 50%;
        border: 2px solid rgba(255,255,255,0.15);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.2rem; margin-bottom: 0.3rem;
        transition: all 0.3s ease;
        background: var(--bg-card);
      }
      .fourpre-step-circle.active {
        border-color: var(--accent);
        box-shadow: 0 0 20px rgba(0,180,216,0.35);
        background: rgba(0,180,216,0.1);
      }
      .fourpre-step-circle.done {
        border-color: var(--success);
        background: rgba(46,196,182,0.1);
      }
      .fourpre-step-label {
        font-size: 0.85rem; color: var(--text-secondary);
      }
      .fourpre-content {
        text-align: center; max-width: 700px;
        margin-bottom: 1rem;
      }
      .fourpre-step-title {
        font-size: 1.3rem; color: var(--text-primary); margin-bottom: 0.3rem;
      }
      .fourpre-step-desc {
        color: var(--text-secondary); font-size: 0.9rem;
      }
      .fourpre-input {
        display: flex; align-items: center; justify-content: center;
        gap: 0.8rem; margin-top: 1rem;
      }
      .fourpre-input label { color: var(--text-secondary); font-size: 0.9rem; }
      .fourpre-input select {
        padding: 0.5rem 1rem;
        border-radius: 8px;
        border: 1px solid rgba(255,255,255,0.1);
        background: var(--bg-card); color: var(--text-primary);
        font-family: inherit; font-size: 0.9rem;
      }
      .fourpre-input select:focus { border-color: var(--accent); outline: none; }
      .fourpre-output {
        max-width: 800px; width: 100%;
        opacity: 0; transition: opacity 0.3s ease;
      }
      .fourpre-output.visible {
        opacity: 1;
      }
      .fourpre-result {
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px; padding: 1rem 1.5rem;
        margin-bottom: 0.5rem;
      }
      .fourpre-result-title {
        font-size: 1rem; font-weight: 600; color: var(--accent);
        margin-bottom: 0.6rem;
      }
      .fourpre-result-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;
      }
      .fourpre-result-grid div {
        display: flex; justify-content: space-between;
        padding: 0.4rem 0;
        border-bottom: 1px solid rgba(255,255,255,0.04);
      }
      .fourpre-result-grid strong { color: var(--text-secondary); }
      .risk-低 { color: var(--success); font-weight: 700; }
      .risk-中等 { color: var(--warning); font-weight: 700; }
      .risk-较高, .risk-高 { color: var(--danger); font-weight: 700; }
      .warning-list { display: flex; flex-direction: column; gap: 0.5rem; }
      .warning-item {
        display: flex; align-items: center; gap: 0.5rem;
        padding: 0.5rem 0.8rem; border-radius: 8px;
        font-size: 0.88rem;
      }
      .warning-item.high { background: rgba(230,57,70,0.1); color: var(--danger); }
      .warning-item.medium { background: rgba(244,162,97,0.1); color: var(--warning); }
      .warning-item.low { background: rgba(0,180,216,0.08); color: var(--accent); }
      .warn-dot {
        width: 6px; height: 6px; border-radius: 50%;
        flex-shrink: 0;
      }
      .warning-item.high .warn-dot { background: var(--danger); }
      .warning-item.medium .warn-dot { background: var(--warning); }
      .warning-item.low .warn-dot { background: var(--accent); }
      .plan-cards {
        display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.8rem;
      }
      .plan-card {
        background: rgba(255,255,255,0.03);
        border-radius: 10px; padding: 0.8rem;
        border: 1px solid rgba(255,255,255,0.06);
      }
      .plan-card strong {
        display: block; color: var(--accent);
        font-size: 0.9rem; margin-bottom: 0.3rem;
      }
      .plan-card span {
        display: block; color: var(--text-primary);
        font-size: 0.82rem; margin-bottom: 0.3rem;
      }
      .plan-card small {
        color: var(--text-dim); font-size: 0.75rem;
      }
      .fourpre-canvas {
        width: 100%; max-width: 800px; height: 200px;
        border-radius: 12px; display: none;
        border: 1px solid rgba(255,255,255,0.06);
        background: #0a0e17;
      }
      .fourpre-nav {
        display: flex; gap: 1rem; margin-top: 0.8rem;
      }
    `;
    document.head.appendChild(style);
  }
}
