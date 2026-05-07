export function createSummaryView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'summary';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">总结展望</div>
    <h2 class="view-title anim-fade-in-up stagger-1">构建<span class="highlight">黄河流域</span>智能决策大脑</h2>
    <div class="title-divider anim-fade-in-up stagger-2" style="width:80px;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:1rem 0 2rem"></div>
    <p class="view-subtitle anim-fade-in-up stagger-3" style="font-size:1.25rem;max-width:700px;text-align:center">
      从<span class="highlight-gold">「看得见」</span>的数字孪生<br/>
      走向<span class="highlight-gold">「会思考」</span>的智能水利大脑
    </p>
    <p class="anim-fade-in-up stagger-4" style="color:var(--text-dim);margin-top:2rem;text-align:center">谢谢！</p>
  `;
  return el;
}
