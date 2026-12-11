// ============================================================
// 站点资料集中放在这里，改文案时优先改这个文件。
// ============================================================

export const site = {
  name: 'Pichint 的手账小站',
  shortName: 'Pichint',
  author: 'Pichint',
  description: '记录游戏开发、网站实验和影像创作的个人手账。',
  // 首页终端打字副标题会轮流显示这些句子
  typingPhrases: [
    '正在开发一座小镇……',
    '把想法做成游戏、网站和影像。',
    '今天也往手账里贴一页新的记录。',
  ],
  identity: {
    role: '游戏开发者 / 创作者',
    status: '小镇建造游戏开发中',
    motto: '先把东西做出来，再慢慢把它做好。',
    location: '（待填写）',
  },
  announcement: {
    title: '今日公告',
    body: '小站刚刚开张。这里会记录小镇建造游戏的开发进度，也会收纳做过的游戏、网站和影像作品。',
  },
};

export interface Work {
  title: string;
  category: string;
  status: string;
  year: string;
  description: string;
  tags: string[];
  accent: 'pink' | 'blue' | 'mint' | 'peach';
  featured?: boolean;
  note?: string;
}

export const workCategories = ['全部', '游戏', '网站', '影像'];

export const works: Work[] = [
  {
    title: '小镇建造游戏',
    category: '游戏',
    status: '开发中',
    year: '2026',
    description:
      '一款正在开发中的小镇建造游戏：规划道路与建筑，管理资源，让一座小镇慢慢运转起来。开发过程中的想法和改动会记录在博客里。',
    tags: ['建造', '模拟经营', '开发日志'],
    accent: 'mint',
    featured: true,
  },
  {
    title: 'Doodle Survivors / 涂鸦幸存者',
    category: '游戏',
    status: '已完成',
    year: '2026',
    description:
      '一款涂鸦风格的幸存者类小游戏，在手绘感的画面里躲避、走位、升级，活得越久越好。',
    tags: ['小游戏', '涂鸦风', '幸存者'],
    accent: 'pink',
    featured: true,
  },
  {
    title: 'Papertrails 纸上漫游',
    category: '网站',
    status: '学习作品',
    year: '2026',
    description:
      '一个可以漫游的纸艺立体书世界网页。复刻学习作品，原作来自 xikhar 的 Papertrails，这里仅作学习与展示。',
    tags: ['纸艺', '互动网页', '复刻学习'],
    accent: 'peach',
    featured: true,
    note: '原作：xikhar.github.io/papertrails',
  },
  {
    title: '三分钟舞蹈影像',
    category: '影像',
    status: '已完成',
    year: '2026',
    description:
      '一段三分钟的舞蹈影像作品，由多个片段拼接成完整的节奏与画面，是一次关于一致性和耐心的练习。',
    tags: ['影像', '舞蹈', 'AI 辅助创作'],
    accent: 'blue',
    featured: true,
  },
];

export const skills = [
  { name: '游戏开发', level: 80, note: '小镇建造游戏持续开发中' },
  { name: '网站与互动页面', level: 70, note: '喜欢把页面做成可以逛的地方' },
  { name: 'AI 辅助创作', level: 85, note: '用 AI 做游戏、网站、影像和 3D 模型' },
  { name: '3D 建模流程', level: 65, note: '四视图生成模型，再导入引擎使用' },
];

export const interests = [
  '游戏开发',
  '二次元手账风',
  '互动网页',
  '影像创作',
  '3D 模型',
  '把想法快速做成成品',
];
