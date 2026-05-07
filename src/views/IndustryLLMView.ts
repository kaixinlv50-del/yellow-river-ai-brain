import { AIChatPanel, injectChatStyles } from '../components/AIChatPanel';
import { VoiceInput, injectVoiceStyles, VoiceInputCallbacks } from '../components/VoiceInput';
import { getState, setState } from '../core/StateManager';

export function createLLMView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'llm';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">核心能力一</div>
    <h2 class="view-title anim-fade-in-up stagger-1">水利行业大模型</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">基于规范、规程、案例训练的水利知识智能体，让水利决策有"大脑"</p>
    <div class="llm-layout anim-fade-in-up stagger-3">
      <div class="llm-info-cards">
        <div class="card accent-border"><div class="card-title">📚 水利知识模型</div><p class="card-text">基于水利规范、调度规程、防洪预案、水工设计、历史案例、运行手册、专家经验训练行业知识能力，覆盖12大类数据源</p></div>
        <div class="card accent-border"><div class="card-title">🎯 调度辅助决策</div><p class="card-text">闸门开度建议 · 泄洪量精确计算 · 风险区域智能识别 · 多方案对比分析与影响评估</p></div>
      </div>
      <div class="llm-chat-area">
        <div class="llm-role-tabs" id="llm-roles">
          <button class="role-tab active" data-role="leader">领导视角</button>
          <button class="role-tab" data-role="tech">技术视角</button>
          <button class="role-tab" data-role="ops">运维视角</button>
        </div>
        <div id="llm-chat-container"></div>
        <div id="llm-voice-container" style="margin-top:0.8rem"></div>
      </div>
    </div>
  `;

  injectChatStyles();
  injectVoiceStyles();
  injectLLMStyles();

  const chatContainer = el.querySelector('#llm-chat-container') as HTMLElement;
  const chat = new AIChatPanel(chatContainer, 'leader');

  const voiceContainer = el.querySelector('#llm-voice-container') as HTMLElement;
  const voiceCallbacks: VoiceInputCallbacks = {
    onResult: (text: string) => chat.sendMessage(text),
  };
  new VoiceInput(voiceContainer, voiceCallbacks);

  // Role switching
  el.querySelector('#llm-roles')?.addEventListener('click', (e) => {
    const tab = (e.target as HTMLElement).closest('.role-tab') as HTMLElement;
    if (!tab) return;
    const role = tab.dataset.role!;
    el.querySelectorAll('.role-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    chat.setRole(role);
    setState({ roleContext: role as 'leader' | 'tech' | 'ops' });
  });

  return el;
}

function injectLLMStyles(): void {
  if (document.getElementById('llm-styles')) return;
  const style = document.createElement('style');
  style.id = 'llm-styles';
  style.textContent = `
    .llm-layout {
      display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;
      width: 100%; max-width: 1400px; align-items: start;
    }
    .llm-info-cards {
      display: flex; flex-direction: column; gap: 1rem;
    }
    .llm-role-tabs {
      display: flex; gap: 0.5rem; margin-bottom: 0.8rem;
    }
    .role-tab {
      padding: 0.4rem 1rem;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
      background: transparent;
      color: var(--text-secondary);
      font-size: 0.85rem;
      cursor: pointer; font-family: inherit;
      transition: all 0.2s ease;
    }
    .role-tab:hover {
      border-color: rgba(0,180,216,0.3);
      color: var(--text-primary);
    }
    .role-tab.active {
      background: rgba(0,180,216,0.12);
      border-color: var(--accent);
      color: var(--accent);
    }
  `;
  document.head.appendChild(style);
}
