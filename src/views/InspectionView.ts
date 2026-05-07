import { InspectionViewer } from '../components/InspectionViewer';

export function createInspectionView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'inspection';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">核心能力三</div>
    <h2 class="view-title anim-fade-in-up stagger-1">AI 智能巡检</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">AI视觉识别 + 无人机巡检，大坝安全"看得见"</p>
    <div id="inspect-container" class="anim-fade-in-up stagger-3" style="width:100%;max-width:1200px"></div>
  `;

  const container = el.querySelector('#inspect-container') as HTMLElement;
  new InspectionViewer(container);

  return el;
}
