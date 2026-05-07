import { FourPreFlow } from '../components/FourPreFlow';

export function createFourPreView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'four-pre';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">核心能力二</div>
    <h2 class="view-title anim-fade-in-up stagger-1">AI + 四预体系</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">预报 · 预警 · 预演 · 预案，AI赋能全链条智能化</p>
    <div id="fourpre-container" class="anim-fade-in-up stagger-3" style="width:100%;max-width:1000px"></div>
  `;

  const container = el.querySelector('#fourpre-container') as HTMLElement;
  new FourPreFlow(container);

  return el;
}
