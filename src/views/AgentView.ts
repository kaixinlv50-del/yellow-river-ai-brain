import { AgentFlowDiagram } from '../components/AgentFlowDiagram';

export function createAgentView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'agents';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">核心能力六 · 未来方向</div>
    <h2 class="view-title anim-fade-in-up stagger-1">AI Agent 智能体体系</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">水利智能体：自主感知、分析、决策，构建"会思考"的水利大脑</p>
    <div id="agent-container" class="anim-fade-in-up stagger-3" style="width:100%;max-width:1000px"></div>
  `;

  const container = el.querySelector('#agent-container') as HTMLElement;
  new AgentFlowDiagram(container);

  return el;
}
