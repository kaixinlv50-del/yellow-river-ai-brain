import { Dashboard } from '../components/Dashboard';
import { VoiceInput, injectVoiceStyles, VoiceInputCallbacks } from '../components/VoiceInput';
import { AIChatPanel, injectChatStyles } from '../components/AIChatPanel';

export function createCockpitView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'cockpit';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">核心能力五</div>
    <h2 class="view-title anim-fade-in-up stagger-1">AI 领导驾驶舱</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">一句话掌握全局，AI让决策更智慧</p>
    <div id="cockpit-voice" style="margin-bottom:0.8rem;width:100%;max-width:1400px" class="anim-fade-in-up stagger-3"></div>
    <div id="dashboard-container" class="anim-fade-in-up stagger-3" style="width:100%;max-width:1400px"></div>
  `;

  injectVoiceStyles();
  injectChatStyles();

  // Voice input
  const voiceContainer = el.querySelector('#cockpit-voice') as HTMLElement;
  const voiceCallbacks: VoiceInputCallbacks = {
    onResult: (text: string) => {
      const status = voiceContainer.querySelector('#voice-status');
      if (status) status.textContent = `"${text}" → 正在查询...`;
      setTimeout(() => {
        if (status) status.textContent = `查询结果已显示，请查看驾驶舱`;
      }, 1500);
    },
  };
  new VoiceInput(voiceContainer, voiceCallbacks);

  // Dashboard
  const dashContainer = el.querySelector('#dashboard-container') as HTMLElement;
  new Dashboard(dashContainer);

  return el;
}
