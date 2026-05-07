export interface ChatScenario {
  keywords: string[];
  response: string;
  followUps?: { trigger: string[]; response: string }[];
}

export interface ScenarioGroup {
  id: string;
  label: string;
  role: 'leader' | 'tech' | 'ops';
  scenarios: ChatScenario[];
}

export const scenarioGroups: ScenarioGroup[] = [
  {
    id: 'leader',
    label: '领导视角',
    role: 'leader',
    scenarios: [
      {
        keywords: ['库容', '水位', '目前', '多少'],
        response: '古贤水库当前库容为 38.6 亿立方米，占设计库容的 85.2%。当前水位 623.4 米，距汛限水位还有 3.2 米。整体运行状态正常。',
        followUps: [
          { trigger: ['安全', '风险'], response: '目前安全风险等级为"低"。主要关注点：未来72小时预报有中等降雨过程，坝体渗流监测数据正常，各泄洪设施运行良好。' },
          { trigger: ['去年', '同期', '对比'], response: '去年同期库容为 36.1 亿立方米（设计库容的 79.6%）。今年来水量比去年偏多约 12%，主要受上游春季融雪和近期降雨影响。' },
        ],
      },
      {
        keywords: ['来水', '预测', '风险', '48小时', '未来'],
        response: '根据气象水文模型预测：未来48小时来水量约 2.8 亿立方米，洪峰流量预估 3200 m³/s。风险等级：中等。建议密切关注上游降水变化，当前无需泄洪调度。',
        followUps: [
          { trigger: ['泄洪', '闸门', '调度'], response: '按当前预测，暂不需要泄洪调度。如未来24小时上游来水超过 4500 m³/s，建议开启1号泄洪闸，泄洪量控制在 800-1200 m³/s 范围内。' },
        ],
      },
      {
        keywords: ['2021', '洪水', '调度', '历史', '类似'],
        response: '2021年7月黄河流域洪水调度案例回顾：当年最大入库洪峰 5200 m³/s，通过错峰调度——提前48小时预泄、分阶段开启3孔泄洪闸，最大下泄流量控制在 3800 m³/s，成功将下游河道水位控制在警戒线以下。该案例的"预泄+错峰"策略对当前有参考意义。',
      },
      {
        keywords: ['风险等级', '当前', '危险', '区域'],
        response: '当前黄河流域古贤段风险等级评估：\n1. 古贤大坝：低风险（结构健康，渗流正常）\n2. 下游河道：中等关注（如遇暴雨可能超警）\n3. 库区边坡：低风险（北斗监测无异常位移）\n综合评定：正常运行，需关注未来降雨。',
      },
      {
        keywords: ['态势', '总体', '全局', '概况'],
        response: '黄河流域古贤段今日态势摘要：\n• 库容水位：623.4m（85.2%），运行正常\n• 来水趋势：平稳，未来48h有中等降雨预报\n• 工程健康：大坝、闸门、机组状态良好\n• 巡检情况：今日已完成3处巡检，无异常\n• 调度记录：本周无泄洪调度事件\n\nAI建议：保持当前运行状态，加强降雨监测。',
      },
    ],
  },
  {
    id: 'tech',
    label: '技术视角',
    role: 'tech',
    scenarios: [
      {
        keywords: ['大模型', '训练', '数据', '知识'],
        response: '水利行业大模型技术方案：\n1. 基座模型：基于国产大模型进行水利领域持续预训练\n2. 训练数据：水利规范（约1200项）、调度规程（约350项）、历史案例（约5000条）、运行手册（约200份）\n3. 微调方法：LoRA + 领域指令微调\n4. 评估指标：水利知识准确率达92%+，调度建议可采纳率85%+',
      },
      {
        keywords: ['RAG', '检索', '知识库'],
        response: 'RAG检索增强生成技术方案：\n1. 向量数据库：存储水利文档、规程、案例的嵌入向量\n2. 检索策略：混合检索（语义+关键词），Top-5召回率95%\n3. 文档切分：按段落+滑动窗口，chunk大小512 tokens\n4. 重排序：基于Cross-encoder模型进行精排\n5. 引用溯源：每个回答附带来源文档引用',
      },
      {
        keywords: ['视觉', '识别', '裂缝', '检测'],
        response: 'AI视觉检测技术指标：\n1. 裂缝检测：最小识别宽度 0.2mm，准确率 94.3%\n2. 渗漏检测：热红外+可见光双模识别，准确率 91.7%\n3. 安全帽识别：98.5%准确率，实时告警<1秒\n4. 设备异常：基于对比学习，异常检出率 89.2%\n5. 无人机巡检：自动航线规划，单次覆盖5km²',
      },
    ],
  },
  {
    id: 'ops',
    label: '运维视角',
    role: 'ops',
    scenarios: [
      {
        keywords: ['故障', '机组', '处理', '3号'],
        response: '关于3号机组故障处理流程：\n1. 确认故障现象：查看监控系统告警详情\n2. 初步诊断：检查振动、温度、电流参数是否异常\n3. 常见故障排查：轴承温度过高→检查润滑油系统；振动异常→检查转轮平衡\n4. 如需停机检修，执行标准停机程序，办理工作票\n5. 参考历史工单：#WO-2024-0037 类似故障案例\n建议优先远程诊断，再决定是否需要现场检修。',
        followUps: [
          { trigger: ['备件', '更换'], response: '3号机组常见备件库存：轴承（型号SKF-6322，库存2套）、密封圈（库存5套）、温度传感器（库存3个）。如需要更换，预计停机时间8-12小时。' },
        ],
      },
      {
        keywords: ['报警', '意思', '含义', '告警'],
        response: '常见告警含义速查：\n• ALM-101：轴承温度超限（阈值75°C，报警值80°C）\n• ALM-205：渗流压力异常（超过正常值20%触发）\n• ALM-308：闸门开度反馈偏差（指令与实际偏差>5mm）\n• ALM-412：机组振动超限（峰峰值>0.12mm触发）\n请告知具体告警编号，可提供详细处理方案。',
      },
      {
        keywords: ['闸门', '维护', '周期', '检修'],
        response: '闸门维护周期说明：\n1. 日常检查：每日（外观、润滑、动作试验）\n2. 小修：每季度（密封检查、螺栓紧固、防腐补涂）\n3. 中修：每年（液压系统换油、电气元件测试、全面除锈防腐）\n4. 大修：每6年（全面解体检查、轴承更换、防腐重做）\n当前最近一次大修：2023年5月，下次计划：2029年5月。',
      },
      {
        keywords: ['巡检', '报告', '日报'],
        response: '今日巡检报告自动生成：\n【巡检日期】2026年5月7日\n【巡检区域】大坝主体、泄洪闸、发电厂房\n【检查项目】12项，全部合格\n【发现问题】0项\n【待处理工单】2项（详见工单系统）\n【风险提示】无新增风险\n【建议】加强降雨期间坝体渗流监测频次',
      },
    ],
  },
];

export function matchScenario(
  input: string,
  role: string
): { response: string; isFollowUp: boolean } | null {
  const group = scenarioGroups.find(g => g.role === role) || scenarioGroups[0];
  const normalizedInput = input.toLowerCase();

  for (const scenario of group.scenarios) {
    const matchCount = scenario.keywords.filter(kw =>
      normalizedInput.includes(kw.toLowerCase())
    ).length;
    if (matchCount >= 2 || (scenario.keywords.length === 2 && matchCount >= 1)) {
      return { response: scenario.response, isFollowUp: false };
    }
  }

  // No match
  return {
    response: '您好！我是水利智能助手。您可以问我关于：\n• 水库水位和库容\n• 来水预测和风险评估\n• 历史洪水调度案例\n• 设备故障处理\n• 巡检和维护计划\n\n请随时提问。',
    isFollowUp: false,
  };
}

export function getScenarioByRole(role: string): ScenarioGroup {
  return scenarioGroups.find(g => g.role === role) || scenarioGroups[0];
}

export function getSuggestedQuestions(role: string): string[] {
  const questions: Record<string, string[]> = {
    leader: [
      '古贤水库当前库容是多少？',
      '未来48小时来水风险如何？',
      '2021年类似洪水是怎么调度的？',
      '当前风险等级最高的区域是哪里？',
    ],
    tech: [
      '水利大模型用了哪些训练数据？',
      'RAG知识库的检索策略是什么？',
      'AI裂缝检测的准确率是多少？',
    ],
    ops: [
      '3号机组故障怎么处理？',
      '这个报警ALM-101是什么意思？',
      '闸门维护周期是什么？',
      '生成今日巡检报告',
    ],
  };
  return questions[role] || questions.leader;
}
