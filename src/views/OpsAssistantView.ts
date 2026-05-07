import { AIChatPanel, injectChatStyles } from '../components/AIChatPanel';

export function createOpsAssistantView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'ops-assistant';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">核心能力四</div>
    <h2 class="view-title anim-fade-in-up stagger-1">AI 运维助手</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">RAG + 知识库，让每个运维人员都有AI专家辅助</p>
    <div class="ops-layout anim-fade-in-up stagger-3">
      <div class="llm-chat-area" id="ops-chat-area">
        <div id="ops-chat-container"></div>
      </div>
      <div class="ops-info-cards">
        <div class="card accent-border"><div class="card-title">📚 知识接入</div><p class="card-text">运维手册 · 设备文档 · 巡检记录 · 缺陷记录 · 规章制度 · 历史工单，全部接入知识库</p></div>
        <div class="card accent-border"><div class="card-title">📝 智能工单</div><p class="card-text">自动分析故障 · 推荐处理流程 · 自动生成工单 · 智能归类问题</p></div>
        <div class="card accent-border"><div class="card-title">📊 智能报告</div><p class="card-text">自动生成巡检报告 · 日报 · 周报 · 风险分析，"真的能减少人力"</p></div>
      </div>
    </div>
  `;

  injectChatStyles();
  injectOpsStyles();

  const chatContainer = el.querySelector('#ops-chat-container') as HTMLElement;
  new AIChatPanel(chatContainer, 'ops');

  return el;
}

function injectOpsStyles(): void {
  if (document.getElementById('ops-styles')) return;
  const style = document.createElement('style');
  style.id = 'ops-styles';
  style.textContent = `
    .ops-layout {
      display: grid; grid-template-columns: 1.2fr 1fr; gap: 1.5rem;
      width: 100%; max-width: 1400px; align-items: start;
    }
    .ops-info-cards {
      display: flex; flex-direction: column; gap: 1rem;
    }
  `;
  document.head.appendChild(style);
}
