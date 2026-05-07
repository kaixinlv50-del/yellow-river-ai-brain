import gsap from 'gsap';
import { bus } from '../core/EventBus';

interface LayerData {
  id: string;
  name: string;
  subtitle: string;
  items: { name: string; desc: string }[];
  accent: string;
  emphasis: boolean;
}

const layers: LayerData[] = [
  {
    id: 'business',
    name: '业务智能化',
    subtitle: '防洪四预 · 调度决策 · 工程巡检 · 风险预警 · 智能问答 · 运维助手 · 领导驾驶舱',
    items: [
      { name: '防洪"四预"', desc: '预报、预警、预演、预案全链条智能化' },
      { name: '调度决策', desc: 'AI辅助闸门调度、泄洪方案生成' },
      { name: '工程巡检', desc: '无人机+AI视觉自动巡检' },
      { name: '领导驾驶舱', desc: '态势分析、语音交互、智能摘要' },
    ],
    accent: 'var(--accent)',
    emphasis: false,
  },
  {
    id: 'ai',
    name: 'AI 能力中枢',
    subtitle: '大模型 · RAG知识库 · 视觉AI · 语音交互 · AI Agent',
    items: [
      { name: '水利行业大模型', desc: '基于规范、规程、案例训练的水利知识模型' },
      { name: 'RAG智能问答', desc: '知识库检索增强生成，精准回答业务问题' },
      { name: 'AI视觉识别', desc: '裂缝检测、渗漏识别、安全帽检测、设备异常' },
      { name: 'AI Agent体系', desc: '防洪调度Agent、运维Agent、巡检Agent' },
    ],
    accent: 'var(--gold)',
    emphasis: true,
  },
  {
    id: 'twin',
    name: '数字孪生底座',
    subtitle: '流域数字映射 · 工程三维实时状态同步 · 时空数据治理',
    items: [
      { name: '流域数字映射', desc: '全流域高精度GIS+三维地形建模' },
      { name: '工程三维同步', desc: '大坝、闸门、机组实时状态三维展示' },
      { name: '时空数据治理', desc: '多源异构数据融合、时空关联分析' },
    ],
    accent: 'var(--accent)',
    emphasis: false,
  },
  {
    id: 'perception',
    name: '感知层',
    subtitle: '水文 · 雨量 · 视频 · 无人机 · IoT · SCADA · BIM/GIS · 北斗 · 历史调度数据',
    items: [
      { name: '水文气象', desc: '雨量站、水文站、气象雷达实时数据' },
      { name: '视频监控', desc: '7×24全区域视频流接入' },
      { name: 'IoT/SCADA', desc: '闸门开度、机组状态、渗压渗流监测' },
      { name: '无人机/北斗', desc: '无人机巡检影像、北斗高精度定位' },
    ],
    accent: 'var(--accent)',
    emphasis: false,
  },
];

export class ArchitectureDiagram {
  private container: HTMLElement;
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private layerEls: HTMLElement[] = [];
  private expandedLayer: string | null = null;
  private animating = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.build();
    this.initParticles();
    this.bindEvents();
  }

  private build(): void {
    this.container.innerHTML = `
      <canvas class="arch-particles"></canvas>
      <div class="arch-layers">
        ${layers.map((l, i) => `
          <div class="arch-layer-wrapper" style="animation-delay:${i * 0.1}s">
            <div class="arch-layer-card ${l.emphasis ? 'emphasis' : ''}" data-layer="${l.id}">
              <div class="arch-layer-header">
                <span class="arch-layer-name">${l.name}</span>
                ${l.emphasis ? '<span class="arch-core-badge">核心</span>' : ''}
              </div>
              <p class="arch-layer-sub">${l.subtitle}</p>
              <div class="arch-layer-detail" data-detail="${l.id}">
                ${l.items.map(item => `
                  <div class="arch-detail-item">
                    <strong>${item.name}</strong>
                    <span>${item.desc}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            ${i < layers.length - 1 ? `
              <div class="arch-connector">
                <div class="arch-arrow-line"></div>
                <div class="arch-flow-label">↑ 数据流转 ↑</div>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;

    this.canvas = this.container.querySelector('.arch-particles')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.layerEls = Array.from(this.container.querySelectorAll('.arch-layer-card'));

    this.injectStyles();

    // Auto-focus AI layer after 1s
    setTimeout(() => this.expandLayer('ai'), 1200);
  }

  private injectStyles(): void {
    if (document.getElementById('arch-diagram-styles')) return;
    const style = document.createElement('style');
    style.id = 'arch-diagram-styles';
    style.textContent = `
      .arch-particles {
        position: absolute; inset: 0; pointer-events: none; z-index: 0;
      }
      .arch-layers {
        position: relative; z-index: 1;
        display: flex; flex-direction: column;
        align-items: center; gap: 0;
        width: 100%; max-width: 860px;
      }
      .arch-layer-wrapper {
        width: 100%;
        display: flex; flex-direction: column; align-items: center;
        animation: fadeInUp 0.8s ease both;
      }
      .arch-layer-card {
        width: 100%;
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 14px;
        padding: 1rem 1.8rem;
        cursor: pointer;
        position: relative;
        overflow: hidden;
      }
      .arch-layer-card::before {
        content: '';
        position: absolute; left: 0; top: 0; bottom: 0;
        width: 3px;
        background: var(--accent);
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      .arch-layer-card:hover {
        border-color: rgba(0,180,216,0.25);
        box-shadow: 0 0 30px rgba(0,180,216,0.12);
        transform: translateY(-2px);
      }
      .arch-layer-card:hover::before { opacity: 1; }
      .arch-layer-card.emphasis {
        border-color: rgba(240,192,64,0.2);
        background: rgba(240,192,64,0.04);
      }
      .arch-layer-card.emphasis::before {
        background: var(--gold); opacity: 0.6;
      }
      .arch-layer-card.emphasis:hover {
        border-color: rgba(240,192,64,0.4);
        box-shadow: 0 0 40px rgba(240,192,64,0.15);
      }
      .arch-layer-card.expanded {
        transform: scale(1.04);
        border-color: rgba(0,180,216,0.4) !important;
        box-shadow: 0 0 50px rgba(0,180,216,0.2) !important;
        z-index: 10;
        padding: 1.5rem 2rem;
      }
      .arch-layer-card.expanded.emphasis {
        border-color: rgba(240,192,64,0.5) !important;
        box-shadow: 0 0 50px rgba(240,192,64,0.2) !important;
      }
      .arch-layer-card.dimmed {
        opacity: 0.35;
        transform: scale(0.96);
        filter: grayscale(30%);
      }
      .arch-layer-header {
        display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.3rem;
      }
      .arch-layer-name {
        font-size: 1.25rem; font-weight: 700; color: var(--text-primary);
      }
      .arch-core-badge {
        font-size: 0.7rem;
        padding: 0.15rem 0.5rem;
        border-radius: 10px;
        background: rgba(240,192,64,0.15);
        color: var(--gold);
        border: 1px solid rgba(240,192,64,0.25);
        letter-spacing: 0.05em;
      }
      .arch-layer-sub {
        font-size: 0.82rem; color: var(--text-secondary); margin: 0;
        line-height: 1.5;
      }
      .arch-layer-detail {
        max-height: 0; overflow: hidden;
        transition: max-height 0.5s ease, margin 0.5s ease;
        margin-top: 0;
        display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem;
      }
      .arch-layer-card.expanded .arch-layer-detail {
        max-height: 200px; margin-top: 1rem;
      }
      .arch-detail-item {
        background: rgba(255,255,255,0.03);
        border-radius: 8px; padding: 0.6rem 0.9rem;
      }
      .arch-detail-item strong {
        display: block; font-size: 0.85rem; color: var(--accent);
        margin-bottom: 0.2rem;
      }
      .arch-detail-item span {
        font-size: 0.78rem; color: var(--text-secondary);
        line-height: 1.4;
      }
      .arch-layer-card.emphasis .arch-detail-item strong {
        color: var(--gold);
      }
      .arch-connector {
        display: flex; flex-direction: column; align-items: center;
        padding: 0.25rem 0;
      }
      .arch-arrow-line {
        width: 1px; height: 20px;
        background: linear-gradient(to bottom, var(--accent), transparent);
        opacity: 0.4;
      }
      .arch-flow-label {
        font-size: 0.7rem; color: var(--text-dim);
        letter-spacing: 0.15em;
        padding: 0.15rem 0;
      }
    `;
    document.head.appendChild(style);
  }

  private initParticles(): void {
    const resize = () => {
      this.canvas.width = this.container.offsetWidth;
      this.canvas.height = this.container.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create flowing particles
    const count = 60;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 0.8,
        speed: Math.random() * 0.4 + 0.2,
        alpha: Math.random() * 0.35 + 0.1,
        color: Math.random() > 0.3 ? '0, 180, 216' : '240, 192, 64',
      });
    }
    this.animateParticles();
  }

  private animateParticles(): void {
    const { width, height } = this.canvas;
    this.ctx.clearRect(0, 0, width, height);
    this.particles.forEach(p => {
      p.y -= p.speed;
      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      this.ctx.fill();
    });
    requestAnimationFrame(() => this.animateParticles());
  }

  private bindEvents(): void {
    this.layerEls.forEach(el => {
      el.addEventListener('click', () => {
        if (this.animating) return;
        const layerId = el.dataset.layer!;
        if (this.expandedLayer === layerId) {
          this.collapseAll();
        } else {
          this.expandLayer(layerId);
        }
      });
    });
  }

  private expandLayer(layerId: string): void {
    if (this.animating) return;
    this.animating = true;
    this.expandedLayer = layerId;

    // First, kill any existing tweens on layer elements
    gsap.killTweensOf(this.layerEls);

    // Apply classes immediately (before animation) for instant visual feedback
    this.layerEls.forEach(el => {
      const isTarget = el.dataset.layer === layerId;
      if (isTarget) {
        el.classList.add('expanded');
        el.classList.remove('dimmed');
      } else {
        el.classList.remove('expanded');
        el.classList.add('dimmed');
      }
    });

    // Then animate from current state to target state
    this.layerEls.forEach(el => {
      const isTarget = el.dataset.layer === layerId;
      const targetScale = isTarget ? 1.04 : 0.96;
      const targetOpacity = isTarget ? 1 : 0.35;

      gsap.fromTo(el,
        { scale: el === this.layerEls.find(e => e.dataset.layer === this.expandedLayer) ? 1 : undefined, opacity: undefined },
        {
          scale: targetScale,
          opacity: targetOpacity,
          duration: 0.4,
          ease: 'power2.out',
          onComplete: () => {
            // Clear GSAP inline styles so CSS classes take full control
            gsap.set(el, { clearProps: 'transform,opacity' });
          },
        }
      );
    });

    // Wait for animation then allow next interaction
    setTimeout(() => { this.animating = false; }, 450);
    bus.emit('arch:drill', { layer: layerId });
  }

  private collapseAll(): void {
    if (this.animating) return;
    this.animating = true;
    this.expandedLayer = null;

    gsap.killTweensOf(this.layerEls);

    // Apply classes immediately
    this.layerEls.forEach(el => {
      el.classList.remove('expanded', 'dimmed');
    });

    // Animate back to neutral
    this.layerEls.forEach(el => {
      gsap.to(el, {
        scale: 1,
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        onComplete: () => {
          gsap.set(el, { clearProps: 'transform,opacity' });
        },
      });
    });

    setTimeout(() => { this.animating = false; }, 450);
    bus.emit('arch:collapse');
  }

  destroy(): void {
    this.particles.length = 0;
  }
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
  color: string;
}
