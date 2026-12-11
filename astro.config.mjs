// @ts-check
import { defineConfig } from 'astro/config';

// ============================================================
// ★ 站点网址只改这里 ★
// 知道 GitHub 用户名后，把下面一行改成你的网址，例如：
//   const SITE_URL = 'https://your-username.github.io';
// 绑定自定义域名后，改成 'https://你的域名' 即可。
// 在填好之前保持 undefined，本地开发和构建都不受影响。
// ============================================================
const SITE_URL = 'https://questions-xy.github.io';

export default defineConfig({
  site: SITE_URL,
  // 用户站点 <username>.github.io 部署在根路径，base 固定为 '/'
  base: '/',
});
