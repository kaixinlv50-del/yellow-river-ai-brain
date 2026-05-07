import { bus } from './EventBus';
import { navigateTo } from './StateManager';

interface NavItem {
  id: string;
  label: string;
  shortcut: string;
  group?: string;
}

const navItems: NavItem[] = [
  { id: 'title', label: '首页', shortcut: '0' },
  { id: 'overview', label: '总览', shortcut: '1' },
  { id: 'architecture', label: '四层架构', shortcut: '2' },
  { id: 'llm', label: '水利大模型', shortcut: '3' },
  { id: 'four-pre', label: 'AI+四预', shortcut: '4' },
  { id: 'inspection', label: '智能巡检', shortcut: '5' },
  { id: 'ops-assistant', label: '运维助手', shortcut: '6' },
  { id: 'cockpit', label: '领导驾驶舱', shortcut: '7' },
  { id: 'agents', label: 'AI Agent', shortcut: '8' },
  { id: 'summary', label: '总结展望', shortcut: '9' },
];

export function initNavigation(): void {
  const container = document.getElementById('app')!;

  // Bottom nav bar
  const nav = document.createElement('nav');
  nav.id = 'bottom-nav';
  nav.innerHTML = `
    <div class="nav-inner">
      ${navItems.map(item => `
        <button class="nav-btn" data-view="${item.id}" title="${item.label} (${item.shortcut})">
          <span class="nav-dot"></span>
          <span class="nav-label">${item.label}</span>
        </button>
      `).join('')}
    </div>
  `;
  container.appendChild(nav);

  // Nav click handlers
  nav.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const viewId = (btn as HTMLElement).dataset.view!;
      navigateTo(viewId);
    });
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const key = e.key;
    const item = navItems.find(i => i.shortcut === key);
    if (item) {
      navigateTo(item.id);
      return;
    }
    if (key === 'ArrowRight' || key === 'ArrowDown') {
      const idx = navItems.findIndex(i => i.id === getActiveViewId());
      if (idx < navItems.length - 1) navigateTo(navItems[idx + 1].id);
    }
    if (key === 'ArrowLeft' || key === 'ArrowUp') {
      const idx = navItems.findIndex(i => i.id === getActiveViewId());
      if (idx > 0) navigateTo(navItems[idx - 1].id);
    }
    if (key === 'm' || key === 'M') {
      bus.emit('toggle:overview');
    }
  });

  // Update active dot on view change
  bus.on('view:change', ({ to }: { to: string }) => {
    nav.querySelectorAll('.nav-btn').forEach(btn => {
      const el = btn as HTMLElement;
      el.classList.toggle('active', el.dataset.view === to);
    });
  });

  // Auto-hide nav after inactivity
  let hideTimer: ReturnType<typeof setTimeout>;
  const showNav = () => {
    nav.classList.remove('nav-hidden');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => nav.classList.add('nav-hidden'), 4000);
  };
  document.addEventListener('mousemove', showNav);
  showNav();
  updateNavStyles();

  // Overview modal (M key)
  createOverviewModal(container);

  // Presenter notes (P key)
  createPresenterNotes(container);

  // Space to skip animations
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
      e.preventDefault();
      bus.emit('skip:animations');
    }
  });
}

function createOverviewModal(parent: HTMLElement): void {
  const modal = document.createElement('div');
  modal.id = 'overview-modal';
  modal.className = 'overview-modal';
  modal.innerHTML = `
    <div class="overview-backdrop"></div>
    <div class="overview-content">
      <h3>汇报结构总览</h3>
      <div class="overview-grid">
        ${navItems.map((item, i) => `
          <div class="overview-item" data-view="${item.id}">
            <span class="overview-num">${item.shortcut}</span>
            <span class="overview-label">${item.label}</span>
          </div>
        `).join('')}
      </div>
      <p class="overview-hint">按数字键 0-9 快速跳转 · 方向键翻页 · M 关闭</p>
    </div>
  `;
  parent.appendChild(modal);

  modal.querySelectorAll('.overview-item').forEach(el => {
    el.addEventListener('click', () => {
      const viewId = (el as HTMLElement).dataset.view!;
      navigateTo(viewId);
      modal.classList.remove('visible');
    });
  });

  modal.querySelector('.overview-backdrop')?.addEventListener('click', () => {
    modal.classList.remove('visible');
  });

  bus.on('toggle:overview', () => {
    modal.classList.toggle('visible');
  });

  // Inject styles
  const style = document.createElement('style');
  style.textContent = `
    .overview-modal {
      position: fixed; inset: 0; z-index: 2000;
      display: flex; align-items: center; justify-content: center;
      opacity: 0; pointer-events: none;
      transition: opacity 0.3s ease;
    }
    .overview-modal.visible {
      opacity: 1; pointer-events: auto;
    }
    .overview-backdrop {
      position: absolute; inset: 0;
      background: rgba(0,0,0,0.8);
      backdrop-filter: blur(8px);
    }
    .overview-content {
      position: relative;
      background: var(--bg-primary);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 16px; padding: 2rem;
      max-width: 600px; width: 90%;
      text-align: center;
    }
    .overview-content h3 {
      font-size: 1.3rem; margin-bottom: 1.5rem; color: var(--accent);
    }
    .overview-grid {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 0.6rem; margin-bottom: 1.5rem;
    }
    .overview-item {
      display: flex; align-items: center; gap: 0.6rem;
      padding: 0.6rem 1rem;
      background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .overview-item:hover {
      border-color: var(--accent);
      background: rgba(0,180,216,0.08);
    }
    .overview-num {
      width: 24px; height: 24px;
      border-radius: 50%;
      border: 1px solid var(--accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; color: var(--accent); flex-shrink: 0;
    }
    .overview-label {
      font-size: 0.9rem; color: var(--text-primary);
    }
    .overview-hint {
      font-size: 0.8rem; color: var(--text-dim);
    }
  `;
  document.head.appendChild(style);
}

function createPresenterNotes(parent: HTMLElement): void {
  const notes = document.createElement('div');
  notes.id = 'presenter-notes';
  notes.className = 'presenter-notes';
  notes.innerHTML = `
    <div class="notes-header">
      <span>📝 汇报提示</span>
      <button class="notes-close" id="notes-close">✕</button>
    </div>
    <div class="notes-body" id="notes-body">按方向键翻页，数字键0-9跳转，M键查看总览，空格键跳过动画</div>
  `;
  parent.appendChild(notes);

  document.getElementById('notes-close')?.addEventListener('click', () => {
    notes.classList.remove('visible');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'p' || e.key === 'P') {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      notes.classList.toggle('visible');
    }
  });

  // Tips for each view
  const tips: Record<string, string> = {
    title: '点击"开始汇报"按钮进入总览页，或按数字键1。封面展示核心定位："构建黄河流域智能决策大脑"。',
    overview: '总览六大AI能力。点击任意卡片可跳转到对应详情页，或按数字键2-8。',
    architecture: '四层架构图：点击任意层可展开详情，再次点击收起。点击上方"数字孪生3D"可切换3D视图。',
    llm: '左侧展示能力介绍，右侧是AI对话演示。点击建议问题快速提问，切换"领导/技术/运维"视角。下方麦克风支持语音提问。',
    'four-pre': '四预流程：点击步骤圆圈或使用"上一步/下一步"按钮。在预报步骤可选择降雨等级，点击"开始预测"。后续步骤自动演示。',
    inspection: '点击上方标签切换巡检场景，点击"开始扫描"查看AI检测动画。右侧自动生成巡检报告。',
    'ops-assistant': '运维助手对话演示。预设运维视角问答场景，支持故障处理、报警查询、维护周期等。',
    cockpit: '领导驾驶舱：实时数据每3秒更新。AI摘要每8秒轮播。下方麦克风可语音查询。',
    agents: '点击任意Agent节点查看能力详情。展示防洪调度、运维、巡检三个智能体的协作关系。',
    summary: '总结页：回归核心定位，强调从"看得见"到"会思考"的价值跃升。',
  };

  bus.on('view:change', ({ to }: { to: string }) => {
    const tip = tips[to] || '';
    const body = document.getElementById('notes-body');
    if (body) body.textContent = tip;
  });

  // Inject styles
  const style = document.createElement('style');
  style.textContent = `
    .presenter-notes {
      position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
      z-index: 1500; width: 90%; max-width: 800px;
      background: rgba(10,14,23,0.95);
      border: 1px solid var(--gold);
      border-radius: 12px;
      display: none;
      backdrop-filter: blur(12px);
      box-shadow: 0 8px 40px rgba(0,0,0,0.5);
    }
    .presenter-notes.visible { display: block; }
    .notes-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.6rem 1.2rem;
      border-bottom: 1px solid rgba(240,192,64,0.15);
      color: var(--gold); font-size: 0.9rem; font-weight: 600;
    }
    .notes-close {
      background: none; border: none; color: var(--text-dim);
      cursor: pointer; font-size: 1rem;
    }
    .notes-body {
      padding: 1rem 1.2rem;
      font-size: 0.9rem; color: var(--text-secondary);
      line-height: 1.7;
    }
  `;
  document.head.appendChild(style);
}

function getActiveViewId(): string {
  return document.querySelector('.view.active')?.id || 'title';
}

// Inject nav CSS
function updateNavStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    #bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      padding: 12px 0 16px;
      background: linear-gradient(transparent, rgba(10,14,23,0.95) 40%);
      transition: transform 0.4s ease, opacity 0.4s ease;
    }
    #bottom-nav.nav-hidden {
      transform: translateY(100%);
      opacity: 0;
    }
    .nav-inner {
      display: flex;
      justify-content: center;
      gap: 6px;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 40px;
    }
    .nav-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      background: none;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 4px 12px;
      border-radius: 6px;
      transition: all 0.25s ease;
      font-family: inherit;
      min-width: 56px;
    }
    .nav-btn:hover {
      color: var(--text-primary);
      background: rgba(255,255,255,0.03);
    }
    .nav-btn.active {
      color: var(--accent);
    }
    .nav-btn.active .nav-dot {
      background: var(--accent);
      box-shadow: 0 0 8px rgba(0,180,216,0.6);
    }
    .nav-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text-dim);
      transition: all 0.25s ease;
    }
    .nav-label {
      font-size: 0.7rem;
      white-space: nowrap;
    }
  `;
  document.head.appendChild(style);
}
