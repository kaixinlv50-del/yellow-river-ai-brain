import * as echarts from 'echarts';
import { getInitialData, aiSummaries, type CockpitData } from '../data/demo-metrics';
import { liveTick } from '../utils/mock-data';

export class Dashboard {
  private container: HTMLElement;
  private data: CockpitData;
  private charts: echarts.ECharts[] = [];
  private summaryIndex = 0;
  private resizeHandler: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.data = getInitialData();
    this.build();
    // Delay chart init so DOM is laid out
    requestAnimationFrame(() => {
      this.initCharts();
      this.startLiveUpdates();
    });
    // Handle resize
    this.resizeHandler = () => this.charts.forEach(c => c.resize());
    window.addEventListener('resize', this.resizeHandler);
  }

  private build(): void {
    this.container.innerHTML = `
      <div class="cockpit-grid">
        <!-- Row 1: AI Summary -->
        <div class="cockpit-header">
          <div class="cockpit-ai-summary" id="ai-summary">
            <span class="ai-summary-label">🤖 AI摘要</span>
            <span class="ai-summary-text" id="summary-text">${aiSummaries[0]}</span>
          </div>
        </div>

        <!-- Row 2: Three KPIs -->
        <div class="cockpit-kpi">
          <div class="kpi-value" style="color:var(--accent)">85.2%</div>
          <div class="kpi-label">库容水位</div>
          <div class="kpi-sub">设计库容 45.3亿m³</div>
        </div>
        <div class="cockpit-kpi">
          <div class="kpi-value" style="color:var(--warning)">2,850</div>
          <div class="kpi-label">入库流量 m³/s</div>
          <div class="kpi-sub">较昨日 +120</div>
        </div>
        <div class="cockpit-kpi">
          <div class="kpi-value" style="color:var(--success)">低</div>
          <div class="kpi-label">当前风险等级</div>
          <div class="kpi-sub">各监测点正常</div>
        </div>

        <!-- Row 3: Main Charts -->
        <div class="cockpit-chart" id="chart-gauge"></div>
        <div class="cockpit-chart" id="chart-inflow"></div>
        <div class="cockpit-alarm-panel">
          <div class="card-title">⚠️ 最近告警</div>
          <div id="alarm-list" class="alarm-list"></div>
        </div>

        <!-- Row 4: Radar + Dispatch Timeline -->
        <div class="cockpit-chart" id="chart-radar"></div>
        <div class="cockpit-chart cockpit-wide" id="chart-dispatch"></div>

        <!-- Row 5: Inspection Stats + 工程健康详情 -->
        <div class="cockpit-stats">
          <div class="stat-item">
            <span class="number-stat" id="stat-completed">12</span>
            <span class="number-stat-label">巡检完成</span>
          </div>
          <div class="stat-item">
            <span class="number-stat" id="stat-pending">3</span>
            <span class="number-stat-label">待处理工单</span>
          </div>
          <div class="stat-item">
            <span class="number-stat" id="stat-issues" style="color:var(--warning)">1</span>
            <span class="number-stat-label">发现异常</span>
          </div>
          <div class="stat-item">
            <span class="number-stat" style="color:var(--success)">89</span>
            <span class="number-stat-label">综合健康评分</span>
          </div>
          <div class="stat-item">
            <span class="number-stat" style="color:var(--accent)">7×24</span>
            <span class="number-stat-label">AI监测覆盖</span>
          </div>
        </div>
      </div>
    `;
    this.injectStyles();
    this.renderAlarms();
    this.renderStats();
  }

  private initCharts(): void {
    this.initGaugeChart();
    this.initInflowChart();
    this.initRadarChart();
    this.initDispatchChart();
    // Force resize after a moment to ensure containers have final sizes
    setTimeout(() => this.charts.forEach(c => c.resize()), 200);
  }

  private initGaugeChart(): void {
    const el = this.container.querySelector('#chart-gauge');
    if (!el) return;
    const chart = echarts.init(el, 'dark');
    chart.setOption({
      series: [{
        type: 'gauge',
        radius: '80%',
        center: ['50%', '58%'],
        startAngle: 210,
        endAngle: -30,
        min: 0, max: 100,
        axisLine: { show: true, lineStyle: { width: 16, color: [[0.6, '#2ec4b6'], [0.85, '#f0c040'], [1, '#e63946']] } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: true, fontSize: 9, color: '#8899aa', distance: 3 },
        pointer: { length: '65%', width: 5, itemStyle: { color: '#00b4d8' } },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          fontSize: 24, fontWeight: 'bold', color: '#e8edf3',
          offsetCenter: [0, '62%'],
        },
        title: { offsetCenter: [0, '88%'], fontSize: 12, color: '#8899aa' },
        data: [{ value: this.data.reservoirLevel, name: '库容水位' }],
      }],
    });
    this.charts.push(chart);
  }

  private initInflowChart(): void {
    const el = this.container.querySelector('#chart-inflow');
    if (!el) return;
    const chart = echarts.init(el, 'dark');
    chart.setOption({
      title: { text: '来水趋势 (m³/s)', left: 'center', top: 8, textStyle: { fontSize: 12, color: '#8899aa' } },
      tooltip: { trigger: 'axis' },
      grid: { top: 38, bottom: 20, left: 44, right: 16 },
      xAxis: {
        type: 'category',
        data: this.data.timestamps.filter((_, i) => i % 2 === 0),
        axisLabel: { fontSize: 8, color: '#556677', interval: 3 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { fontSize: 8, color: '#556677' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      },
      series: [{
        type: 'line',
        data: this.data.inflowHistory.filter((_, i) => i % 2 === 0),
        smooth: true,
        lineStyle: { color: '#00b4d8', width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0,180,216,0.2)' },
            { offset: 1, color: 'rgba(0,180,216,0.01)' },
          ]),
        },
        symbol: 'none',
      }],
    });
    this.charts.push(chart);
  }

  private initRadarChart(): void {
    const el = this.container.querySelector('#chart-radar');
    if (!el) return;
    const chart = echarts.init(el, 'dark');
    chart.setOption({
      title: { text: '工程健康度', left: 'center', top: 8, textStyle: { fontSize: 12, color: '#8899aa' } },
      radar: {
        center: ['50%', '58%'],
        radius: '62%',
        indicator: [
          { name: '大坝', max: 100 },
          { name: '闸门', max: 100 },
          { name: '机组', max: 100 },
          { name: '边坡', max: 100 },
        ],
        axisName: { fontSize: 9, color: '#8899aa' },
        splitArea: { areaStyle: { color: ['rgba(0,180,216,0.02)', 'rgba(0,180,216,0.04)'] } },
      },
      series: [{
        type: 'radar',
        data: [{
          value: [
            this.data.engineeringHealth.dam,
            this.data.engineeringHealth.gate,
            this.data.engineeringHealth.turbine,
            this.data.engineeringHealth.slope,
          ],
          name: '健康度',
          areaStyle: { color: 'rgba(0,180,216,0.15)' },
          lineStyle: { color: '#00b4d8', width: 2 },
          itemStyle: { color: '#00b4d8' },
        }],
      }],
    });
    this.charts.push(chart);
  }

  private initDispatchChart(): void {
    const el = this.container.querySelector('#chart-dispatch');
    if (!el) return;
    const chart = echarts.init(el, 'dark');
    const records = [
      { time: '05-04 14:30', text: '3号泄洪闸关闭，结束本轮泄洪', color: '#2ec4b6' },
      { time: '05-03 08:00', text: '开启3号泄洪闸，泄洪量600m³/s', color: '#f4a261' },
      { time: '05-01 10:00', text: '启动防汛IV级响应', color: '#e63946' },
      { time: '04-28 16:00', text: '完成季度闸门全面检查', color: '#00b4d8' },
    ];
    chart.setOption({
      title: { text: '近期调度记录', left: 'center', top: 8, textStyle: { fontSize: 12, color: '#8899aa' } },
      grid: { top: 34, bottom: 4, left: 60, right: 220 },
      xAxis: { show: false },
      yAxis: {
        type: 'category',
        inverse: true,
        data: records.map(r => r.time),
        axisLabel: { fontSize: 9, color: '#8899aa' },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [{
        type: 'bar',
        data: records.map(r => ({
          value: 1,
          itemStyle: { color: r.color, borderRadius: [0, 4, 4, 0] },
        })),
        barWidth: 14,
        label: {
          show: true,
          position: 'right',
          distance: 6,
          fontSize: 10,
          color: '#e8edf3',
          formatter: (p: any) => records[p.dataIndex].text,
        },
      }],
    });
    this.charts.push(chart);
  }

  private renderAlarms(): void {
    const el = this.container.querySelector('#alarm-list');
    if (!el) return;
    el.innerHTML = this.data.alarmList.map(a => `
      <div class="alarm-item alarm-${a.level}">
        <span class="alarm-dot"></span>
        <div class="alarm-info">
          <span class="alarm-time">${a.time}</span>
          <span class="alarm-msg">${a.msg}</span>
        </div>
      </div>
    `).join('');
  }

  private renderStats(): void {
    const s = this.data.inspectionStats;
    const completed = this.container.querySelector('#stat-completed');
    const pending = this.container.querySelector('#stat-pending');
    const issues = this.container.querySelector('#stat-issues');
    if (completed) completed.textContent = String(s.completed);
    if (pending) pending.textContent = String(s.pending);
    if (issues) issues.textContent = String(s.issues);
  }

  private startLiveUpdates(): void {
    setInterval(() => {
      this.summaryIndex = (this.summaryIndex + 1) % aiSummaries.length;
      const el = this.container.querySelector('#summary-text');
      if (el) el.textContent = aiSummaries[this.summaryIndex];
    }, 8000);

    setInterval(() => {
      if (this.charts.length < 2) return;
      const gaugeChart = this.charts[0];
      const newLevel = liveTick(this.data.reservoirLevel, 0.4);
      this.data.reservoirLevel = newLevel;
      gaugeChart.setOption({
        series: [{ data: [{ value: Math.round(newLevel * 10) / 10 }] }],
      });

      const inflowChart = this.charts[1];
      this.data.inflowHistory.shift();
      this.data.inflowHistory.push(liveTick(2850, 80));
      inflowChart.setOption({
        series: [{ data: this.data.inflowHistory.filter((_, i) => i % 2 === 0) }],
      });
    }, 3000);
  }

  destroy(): void {
    this.charts.forEach(c => c.dispose());
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }

  private injectStyles(): void {
    if (document.getElementById('cockpit-styles')) return;
    const style = document.createElement('style');
    style.id = 'cockpit-styles';
    style.textContent = `
      .cockpit-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        grid-template-rows: auto auto 260px 200px auto;
        gap: 0.8rem;
        width: 100%;
        max-width: 1400px;
      }
      .cockpit-header { grid-column: 1 / -1; }
      .cockpit-wide { grid-column: span 2; }
      .cockpit-ai-summary {
        display: flex; align-items: flex-start; gap: 0.8rem;
        background: var(--bg-card);
        border: 1px solid rgba(0,180,216,0.15);
        border-radius: 12px;
        padding: 0.8rem 1.2rem;
      }
      .ai-summary-label {
        color: var(--accent); font-weight: 600;
        font-size: 0.85rem; white-space: nowrap; flex-shrink: 0;
      }
      .ai-summary-text {
        color: var(--text-secondary); font-size: 0.85rem; line-height: 1.6;
      }

      /* KPI cards */
      .cockpit-kpi {
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px;
        padding: 0.8rem 1rem;
        text-align: center;
        display: flex; flex-direction: column; justify-content: center;
      }
      .kpi-value {
        font-family: var(--font-mono);
        font-size: 2rem; font-weight: 700;
        line-height: 1.1;
      }
      .kpi-label {
        font-size: 0.85rem; color: var(--text-primary);
        margin-top: 0.2rem;
      }
      .kpi-sub {
        font-size: 0.72rem; color: var(--text-dim);
        margin-top: 0.15rem;
      }

      /* Charts */
      .cockpit-chart {
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px;
        min-height: 0;
      }
      .cockpit-alarm-panel {
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px;
        padding: 0.7rem 1rem;
        display: flex; flex-direction: column;
        min-height: 0; overflow: hidden;
      }
      .alarm-list {
        display: flex; flex-direction: column; gap: 0.4rem;
        margin-top: 0.3rem; overflow-y: auto; flex: 1;
      }
      .alarm-item {
        display: flex; align-items: flex-start; gap: 0.4rem;
        font-size: 0.78rem; padding: 0.3rem 0;
        border-bottom: 1px solid rgba(255,255,255,0.03);
      }
      .alarm-dot {
        width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
        margin-top: 4px;
      }
      .alarm-warning .alarm-dot { background: var(--warning); }
      .alarm-info .alarm-dot { background: var(--accent); }
      .alarm-info { display: flex; flex-direction: column; gap: 1px; }
      .alarm-time { color: var(--text-dim); font-size: 0.7rem; }
      .alarm-msg { color: var(--text-secondary); }

      /* Stats bar */
      .cockpit-stats {
        grid-column: 1 / -1;
        display: flex; justify-content: center; gap: 3rem;
        background: var(--bg-card);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px; padding: 0.7rem 2rem;
      }
      .stat-item {
        display: flex; flex-direction: column; align-items: center;
      }
    `;
    document.head.appendChild(style);
  }
}
