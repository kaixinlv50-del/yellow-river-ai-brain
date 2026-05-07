import { navigateTo } from '../core/StateManager';

export function createTitleView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'title';
  el.className = 'view';
  el.innerHTML = `
    <canvas class="particle-bg" id="title-particles"></canvas>
    <div class="bg-lines"></div>
    <div class="title-content">
      <div class="title-badge anim-fade-in-up">
        <span>AI + 数字孪生</span>
      </div>
      <h1 class="title-main anim-fade-in-up stagger-1">
        构建<span class="highlight">黄河流域</span><br/>智能决策大脑
      </h1>
      <div class="title-divider anim-fade-in-up stagger-2"></div>
      <p class="title-slogan anim-fade-in-up stagger-3">
        从<span class="highlight-gold">「看得见」</span>的数字孪生<br/>
        走向<span class="highlight-gold">「会思考」</span>的智能水利大脑
      </p>
      <button class="btn primary title-start anim-fade-in-up stagger-4" id="btn-start">
        开始汇报
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="title-meta anim-fade-in stagger-4">
        古贤水利 · 黄委会汇报
      </div>
    </div>
  `;

  // Start button
  el.querySelector('#btn-start')?.addEventListener('click', () => {
    navigateTo('overview');
  });

  // Particle canvas
  setTimeout(() => initTitleParticles(el.querySelector('#title-particles') as HTMLCanvasElement), 100);

  injectTitleStyles();
  return el;
}

function initTitleParticles(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number }[] = [];
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(Math.random() * 0.5 + 0.15),
      size: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.15,
    });
  }

  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 180, 216, ${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  };
  animate();
}

function injectTitleStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    #title {
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    #title .particle-bg {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .title-content {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .title-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0.3rem 1rem;
      border: 1px solid rgba(0, 180, 216, 0.3);
      border-radius: 20px;
      font-size: 0.85rem;
      color: var(--accent);
      margin-bottom: 2rem;
      letter-spacing: 0.1em;
    }
    .title-badge::before {
      content: '';
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 8px rgba(0,180,216,0.6);
    }
    .title-main {
      font-size: clamp(2.8rem, 5vw, 4.2rem);
      font-weight: 800;
      line-height: 1.25;
      letter-spacing: 0.03em;
      margin-bottom: 1.5rem;
    }
    .title-divider {
      width: 80px;
      height: 2px;
      background: linear-gradient(90deg, transparent, var(--gold), transparent);
      margin-bottom: 1.5rem;
    }
    .title-slogan {
      font-size: clamp(1.1rem, 1.8vw, 1.4rem);
      color: var(--text-secondary);
      line-height: 1.8;
      margin-bottom: 3rem;
    }
    .title-start {
      margin-bottom: 2rem;
      font-size: 1.05rem;
      padding: 0.75rem 2.2rem;
    }
    .title-meta {
      font-size: 0.8rem;
      color: var(--text-dim);
      letter-spacing: 0.08em;
    }
  `;
  document.head.appendChild(style);
}
