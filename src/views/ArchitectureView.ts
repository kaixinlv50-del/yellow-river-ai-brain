import { ArchitectureDiagram } from '../components/ArchitectureDiagram';

export function createArchitectureView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'architecture';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">架构总览</div>
    <h2 class="view-title anim-fade-in-up stagger-1">四层架构体系</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">数据 → 孪生 → 智能 → 业务，点击各层深入查看</p>
    <div class="arch-container anim-fade-in-up stagger-3" id="arch-diagram"></div>
  `;

  const diagramContainer = el.querySelector('#arch-diagram') as HTMLElement;
  new ArchitectureDiagram(diagramContainer);

  injectArchStyles();
  return el;
}

function injectArchStyles(): void {
  if (document.getElementById('arch-view-styles')) return;
  const style = document.createElement('style');
  style.id = 'arch-view-styles';
  style.textContent = `
    .arch-container {
      display: flex; flex-direction: column; align-items: center;
      width: 100%; max-width: 1000px; position: relative;
    }
  `;
  document.head.appendChild(style);
}
