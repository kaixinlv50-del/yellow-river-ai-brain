import gsap from 'gsap';

interface AgentNode {
  id: string;
  label: string;
  icon: string;
  description: string;
  capabilities: string[];
  color: string;
  children?: string[];
}

const agents: AgentNode[] = [
  {
    id: 'dispatch',
    label: '防洪调度 Agent',
    icon: '🌊',
    description: '自动分析水位、雨量、上游来水，生成调度建议，进行多方案对比',
    capabilities: ['水位实时分析', '来水预测计算', '闸门开度建议', '泄洪量优化', '影响范围评估', '多方案对比'],
    color: '#00b4d8',
  },
  {
    id: 'ops',
    label: '运维 Agent',
    icon: '🔧',
    description: '自动发现异常、分析原因、调用知识库、推荐处理方案',
    capabilities: ['异常自动发现', '根因分析', '知识库检索', '处理流程推荐', '备件匹配'],
    color: '#f0c040',
  },
  {
    id: 'inspection',
    label: '巡检 Agent',
    icon: '🛫',
    description: '自动安排巡检路线、频率、风险点优先级',
    capabilities: ['路线智能规划', '风险优先级排序', '频次动态调整', '缺陷跟踪闭环'],
    color: '#2ec4b6',
  },
];

const connections = [
  { from: 'dispatch', to: 'ops', label: '调度指令' },
  { from: 'ops', to: 'inspection', label: '巡检工单' },
  { from: 'inspection', to: 'ops', label: '缺陷报告' },
  { from: 'ops', to: 'dispatch', label: '设备状态' },
  { from: 'inspection', to: 'dispatch', label: '风险评估' },
];

export class AgentFlowDiagram {
  private container: HTMLElement;
  private activeAgent: string | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.build();
    this.injectStyles();
    this.animateIn();
  }

  private build(): void {
    this.container.innerHTML = `
      <div class="agent-diagram">
        <svg class="agent-svg" viewBox="0 0 800 320" id="agent-svg">
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="rgba(255,255,255,0.2)" />
            </marker>
          </defs>
          ${connections.map(c => {
            const from = agents.findIndex(a => a.id === c.from);
            const to = agents.findIndex(a => a.id === c.to);
            const fx = 133 + from * 267;
            const tx = 133 + to * 267;
            const midY = 120;
            return `<path class="agent-conn" d="M${fx},${midY + 40} C${(fx+tx)/2},${midY + 80} ${(fx+tx)/2},${midY + 80} ${tx},${midY + 40}" stroke="rgba(255,255,255,0.08)" fill="none" stroke-width="1.5" marker-end="url(#arrowhead)" />`;
          }).join('')}
        </svg>
        <div class="agent-nodes">
          ${agents.map((a, i) => `
            <div class="agent-node" data-agent="${a.id}">
              <div class="agent-node-circle" style="border-color:${a.color};box-shadow:0 0 20px ${a.color}22;">
                <span class="agent-node-icon">${a.icon}</span>
              </div>
              <div class="agent-node-label">${a.label}</div>
            </div>
          `).join('')}
        </div>
        <div class="agent-detail" id="agent-detail">
          <div class="agent-detail-placeholder">👆 点击 Agent 节点查看能力详情</div>
        </div>
        <div class="agent-capabilities" id="agent-capabilities"></div>
      </div>
    `;

    this.container.querySelectorAll('.agent-node').forEach(el => {
      el.addEventListener('click', () => {
        const agentId = (el as HTMLElement).dataset.agent!;
        this.showAgentDetail(agentId);
      });
    });
  }

  private animateIn(): void {
    const tl = gsap.timeline();
    tl.from(this.container.querySelectorAll('.agent-node'), {
      y: 40, opacity: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out',
    });
    tl.from(this.container.querySelectorAll('.agent-conn'), {
      opacity: 0, duration: 0.6, stagger: 0.1,
    }, '-=0.3');
  }

  private showAgentDetail(agentId: string): void {
    this.activeAgent = agentId;
    const agent = agents.find(a => a.id === agentId)!;

    // Highlight the selected node
    this.container.querySelectorAll('.agent-node-circle').forEach((el, i) => {
      const isTarget = agents[i].id === agentId;
      (el as HTMLElement).classList.toggle('highlighted', isTarget);
    });

    // Show detail
    const detail = this.container.querySelector('#agent-detail')!;
    detail.innerHTML = `
      <h3 style="color:${agent.color};margin-bottom:0.3rem">${agent.icon} ${agent.label}</h3>
      <p style="color:var(--text-secondary);font-size:0.9rem">${agent.description}</p>
    `;

    // Show capabilities as tags
    const caps = this.container.querySelector('#agent-capabilities')!;
    caps.innerHTML = agent.capabilities.map(c =>
      `<span class="tag" style="border-color:${agent.color}33;color:${agent.color}">${c}</span>`
    ).join('');

    // Animate detail
    gsap.from([detail, caps], { y: 15, opacity: 0, duration: 0.35, ease: 'power2.out' });
  }

  private injectStyles(): void {
    if (document.getElementById('agent-styles')) return;
    const style = document.createElement('style');
    style.id = 'agent-styles';
    style.textContent = `
      .agent-diagram {
        position: relative;
        width: 100%;
        max-width: 900px;
      }
      .agent-svg {
        position: absolute; inset: 0;
        width: 100%; height: 180px;
        pointer-events: none;
      }
      .agent-nodes {
        display: flex; justify-content: center; gap: 3rem;
        margin-bottom: 1.5rem; position: relative; z-index: 1;
      }
      .agent-node {
        display: flex; flex-direction: column; align-items: center;
        cursor: pointer; gap: 0.4rem;
      }
      .agent-node-circle {
        width: 72px; height: 72px;
        border-radius: 50%;
        border: 2px solid;
        display: flex; align-items: center; justify-content: center;
        transition: all 0.35s ease;
        background: var(--bg-card);
      }
      .agent-node-circle:hover {
        transform: scale(1.1);
      }
      .agent-node-circle.highlighted {
        transform: scale(1.15);
        box-shadow: 0 0 40px rgba(0,180,216,0.3) !important;
        border-width: 3px !important;
      }
      .agent-node-icon {
        font-size: 2rem;
      }
      .agent-node-label {
        font-size: 0.85rem; font-weight: 600;
        color: var(--text-primary);
        text-align: center;
      }
      .agent-detail {
        text-align: center; margin-bottom: 0.8rem;
        min-height: 50px;
      }
      .agent-detail-placeholder {
        color: var(--text-dim); font-size: 0.9rem;
      }
      .agent-capabilities {
        display: flex; flex-wrap: wrap; justify-content: center;
        gap: 0.4rem; min-height: 30px;
      }
    `;
    document.head.appendChild(style);
  }
}
