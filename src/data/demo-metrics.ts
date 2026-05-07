import { generateTimeSeries, generateTimestamps } from '../utils/mock-data';

export interface CockpitData {
  reservoirLevel: number;       // 库容百分比
  reservoirLevelHistory: number[];
  inflowRate: number;           // 入库流量 m³/s
  inflowHistory: number[];
  timestamps: string[];
  alarmCount: number;
  alarmList: { time: string; msg: string; level: string }[];
  engineeringHealth: {
    dam: number;
    gate: number;
    turbine: number;
    slope: number;
  };
  dispatchRecords: { time: string; action: string }[];
  inspectionStats: { completed: number; pending: number; issues: number };
}

export function getInitialData(): CockpitData {
  return {
    reservoirLevel: 85.2,
    reservoirLevelHistory: generateTimeSeries(24, 85, 1.5),
    inflowRate: 2850,
    inflowHistory: generateTimeSeries(48, 2800, 300, 5),
    timestamps: generateTimestamps(48, 48),
    alarmCount: 3,
    alarmList: [
      { time: '09:23', msg: '3号机组轴承温度偏高', level: 'warning' },
      { time: '08:15', msg: '下游水位传感器通信中断', level: 'info' },
      { time: '02:47', msg: '坝体渗流监测点P12数值微增', level: 'info' },
    ],
    engineeringHealth: {
      dam: 94,
      gate: 88,
      turbine: 82,
      slope: 91,
    },
    dispatchRecords: [
      { time: '05-04 14:30', action: '3号泄洪闸关闭，结束本轮泄洪' },
      { time: '05-03 08:00', action: '开启3号泄洪闸，泄洪量600m³/s' },
      { time: '05-01 10:00', action: '启动防汛IV级响应' },
      { time: '04-28 16:00', action: '完成季度闸门全面检查' },
    ],
    inspectionStats: { completed: 12, pending: 3, issues: 1 },
  };
}

export const aiSummaries = [
  '今日运行正常，库容85.2%，水位623.4m。关注：未来48h中等降雨预报，坝体渗流P12点数值微增（仍在正常范围）。建议：加强降雨监测，安排P12点复测。',
  '系统运行平稳。本周完成巡检12处，发现1处需关注（坝体渗流P12点）。3号机组轴承温度略偏高，已纳入跟踪观察清单。调度方面，本轮泄洪已于5月4日结束。',
  '当前风险等级：低。各项指标均在正常范围内。今日重点关注：① 气象预报降雨过程 ② 3号机组轴承温度趋势 ③ 下游水位传感器维修进度。',
  'AI态势分析：流域整体运行正常，古贤水库处于汛前蓄水期。基于当前来水趋势和历史同期数据对比，预计未来一周无需泄洪调度。工程健康度综合评分：89分（良好）。',
  '领导简报：古贤水库运行正常，库容38.6亿m³（85.2%），入库流量2850m³/s。AI巡检覆盖率达100%，智能预警系统7×24运行。上次泄洪调度已于5月4日安全结束。',
];
