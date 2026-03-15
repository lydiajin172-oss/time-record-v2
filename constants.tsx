
import { Category, Activity, AppSettings } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: '日常生活', themeColor: '#3b82f6' }, // 蓝色
  { id: 'cat-2', name: '工作', themeColor: '#0891b2' }, // 青色
  { id: 'cat-3', name: '找工作', themeColor: '#9333ea' }, // 紫色
  { id: 'cat-4', name: '个人提升-投资相关', themeColor: '#16a34a' }, // 绿色
  { id: 'cat-5', name: '自媒体', themeColor: '#db2777' }, // 粉色
  { id: 'cat-6', name: 'AI 学习', themeColor: '#4f46e5' }, // 靛蓝色
  { id: 'cat-7', name: '思考写作总结', themeColor: '#d97706' }, // 琥珀色
  { id: 'cat-8', name: '身体健康', themeColor: '#ea580c' }, // 橙色
  { id: 'cat-9', name: '娱乐', themeColor: '#e11d48' }, // 玫瑰红
  { id: 'cat-10', name: '社会关系', themeColor: '#7c3aed' }, // 紫罗兰
  { id: 'cat-11', name: '其他', themeColor: '#4b5563' }, // 灰色
];

export const DEFAULT_ACTIVITIES: Activity[] = [
  // 1. 日常生活
  { id: 'act-1-1', categoryId: 'cat-1', name: '睡觉', color: '#1e40af' },
  { id: 'act-1-2', categoryId: 'cat-1', name: '照顾自己（洗漱、吃饭等）', color: '#3b82f6' },
  { id: 'act-1-3', categoryId: 'cat-1', name: '家务', color: '#60a5fa' },
  { id: 'act-1-4', categoryId: 'cat-1', name: '照顾小满', color: '#93c5fd' },
  { id: 'act-1-5', categoryId: 'cat-1', name: '通勤', color: '#bfdbfe' },

  // 2. 工作
  { id: 'act-2-1', categoryId: 'cat-2', name: '流程工作', color: '#0e7490' },
  { id: 'act-2-2', categoryId: 'cat-2', name: '深度工作', color: '#06b6d4' },
  { id: 'act-2-3', categoryId: 'cat-2', name: '摸鱼', color: '#a5f3fc' },

  // 3. 找工作
  { id: 'act-3-1', categoryId: 'cat-3', name: '简历', color: '#7e22ce' },
  { id: 'act-3-2', categoryId: 'cat-3', name: '笔面试', color: '#9333ea' },
  { id: 'act-3-3', categoryId: 'cat-3', name: '面试复盘', color: '#c084fc' },

  // 4. 个人提升-投资相关
  { id: 'act-4-1', categoryId: 'cat-4', name: '盯盘投资', color: '#15803d' },
  { id: 'act-4-2', categoryId: 'cat-4', name: '交易复盘', color: '#16a34a' },
  { id: 'act-4-3', categoryId: 'cat-4', name: '知识学习', color: '#4ade80' },
  { id: 'act-4-4', categoryId: 'cat-4', name: '输出报告', color: '#bbf7d0' },

  // 5. 自媒体
  { id: 'act-5-1', categoryId: 'cat-5', name: '自媒体相关', color: '#db2777' },

  // 6. AI 学习
  { id: 'act-6-1', categoryId: 'cat-6', name: 'AI 学习', color: '#4f46e5' },

  // 7. 思考写作总结
  { id: 'act-7-1', categoryId: 'cat-7', name: '记录', color: '#b45309' },
  { id: 'act-7-2', categoryId: 'cat-7', name: '冥想', color: '#d97706' },
  { id: 'act-7-3', categoryId: 'cat-7', name: '读书-工具书', color: '#f59e0b' },
  { id: 'act-7-4', categoryId: 'cat-7', name: '写作', color: '#fbbf24' },
  { id: 'act-7-5', categoryId: 'cat-7', name: '复盘总结', color: '#fef3c7' },

  // 8. 身体健康
  { id: 'act-8-1', categoryId: 'cat-8', name: '散步', color: '#c2410c' },
  { id: 'act-8-2', categoryId: 'cat-8', name: '专业运动', color: '#ea580c' },
  { id: 'act-8-3', categoryId: 'cat-8', name: '看病', color: '#fdba74' },

  // 9. 娱乐
  { id: 'act-9-1', categoryId: 'cat-9', name: '刷手机', color: '#be123c' },
  { id: 'act-9-2', categoryId: 'cat-9', name: '看电视', color: '#e11d48' },
  { id: 'act-9-3', categoryId: 'cat-9', name: '看书 娱乐向', color: '#fb7185' },
  { id: 'act-9-4', categoryId: 'cat-9', name: '出门玩', color: '#fda4af' },
  { id: 'act-9-5', categoryId: 'cat-9', name: '旅行', color: '#fff1f2' },

  // 10. 社会关系
  { id: 'act-10-1', categoryId: 'cat-10', name: '和小满玩', color: '#6d28d9' },
  { id: 'act-10-2', categoryId: 'cat-10', name: '和家人聊天', color: '#7c3aed' },
  { id: 'act-10-3', categoryId: 'cat-10', name: '同业及其他交流', color: '#8b5cf6' },
  { id: 'act-10-4', categoryId: 'cat-10', name: '和朋友交流，玩', color: '#a78bfa' },
  { id: 'act-10-5', categoryId: 'cat-10', name: '和ds聊天', color: '#ddd6fe' },

  // 11. 其他
  { id: 'act-11-1', categoryId: 'cat-11', name: '其他事项', color: '#4b5563' },
];

export const INITIAL_SETTINGS: AppSettings = {
  interval: 30,
  startHour: 0,
  endHour: 23,
  remindersEnabled: true,
  reminderInterval: 120, // 2 hours
  showLegend: true,
  isSingleColumnMode: false,
};
