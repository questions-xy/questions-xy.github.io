// ============================================================
// 站点资料集中放在这里，改文案时优先改这个文件。
// 作品列表在 works.json，可通过 Pages CMS 网页编辑。
// ============================================================

import worksData from './works.json';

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
    body: '小镇建造游戏开发中，建筑模型已经攒齐 15 栋啦。',
  },
};

export interface Work {
  title: string;
  category: string;
  categories: string[];
  cover: string;
  coverAlt: string;
  status: string;
  year: string;
  description: string;
  tags: string[];
  accent: 'pink' | 'blue' | 'mint' | 'peach';
  featured?: boolean;
  note?: string;
  link?: string;
  linkLabel?: string;
  link2?: string;
  link2Label?: string;
}

export const workCategories = ['全部', '游戏', '网页', '影像', '3D'];

export const works = worksData as Work[];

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
