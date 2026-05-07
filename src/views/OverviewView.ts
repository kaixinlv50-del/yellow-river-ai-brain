export function createOverviewView(): HTMLElement {
  const el = document.createElement('section');
  el.id = 'overview';
  el.className = 'view';
  el.innerHTML = `
    <div class="bg-lines"></div>
    <div class="section-label anim-fade-in-up">汇报总览</div>
    <h2 class="view-title anim-fade-in-up stagger-1">六大核心 AI 能力</h2>
    <p class="view-subtitle anim-fade-in-up stagger-2">从感知到决策，构建水利智能闭环</p>
    <div class="content-grid cols-3 anim-fade-in-up stagger-3" style="max-width:1200px">
      <div class="card accent-border"><div class="card-title">🏗️ 水利行业大模型</div><p class="card-text">知识问答 · 调度建议 · 辅助决策</p></div>
      <div class="card accent-border"><div class="card-title">🌊 AI + 四预体系</div><p class="card-text">预报 · 预警 · 预演 · 预案</p></div>
      <div class="card accent-border"><div class="card-title">🔍 AI 智能巡检</div><p class="card-text">视觉识别 · 无人机 · 缺陷检测</p></div>
      <div class="card accent-border"><div class="card-title">🤖 AI 运维助手</div><p class="card-text">RAG · 知识库 · 智能工单</p></div>
      <div class="card accent-border"><div class="card-title">📊 AI 领导驾驶舱</div><p class="card-text">态势分析 · 语音交互 · 智能摘要</p></div>
      <div class="card accent-border"><div class="card-title">🧠 AI Agent 体系</div><p class="card-text">防洪调度 · 运维 · 巡检智能体</p></div>
    </div>
  `;
  return el;
}
