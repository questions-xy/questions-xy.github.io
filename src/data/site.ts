// ============================================================
// 站点资料集中放在这里，改文案时优先改这个文件。
// 作品在 src/content/works/*.md，可在站内 /admin/ 用 Markdown 编辑。
// ============================================================


import siteData from './site.json';

export const site = siteData;

export interface Work {
  slug?: string;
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


export const skills = siteData.skills;

export const interests = siteData.interests;
