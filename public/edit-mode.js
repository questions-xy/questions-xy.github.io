// 所见即所得编辑模式：只有浏览器里存有密钥的站长能看到开关并保存。
(function () {
  var token = localStorage.getItem('pichhome_token');
  if (!token) return;
  var API = 'https://api.github.com/repos/questions-xy/questions-xy.github.io';
  var editing = false;
  var dirtySite = {}, dirtyWorks = {}, dirtyPosts = {}, dirtyNotes = {}; // slug -> {field:value}

  var style = document.createElement('style');
  style.textContent =
    '#edit-bar{position:fixed;right:18px;bottom:18px;z-index:9999;display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #e8dfd2;border-radius:999px;padding:8px 10px;box-shadow:0 10px 30px rgba(61,74,99,.18);font-family:"Noto Sans SC",sans-serif}' +
    '#edit-bar button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:8px 16px;cursor:pointer;background:#f49ac1;color:#fff}' +
    '#edit-bar button.ghost{background:#fff;color:#3d4a63;border:1px solid #e8dfd2}' +
    '#edit-bar .hint{font-size:.85rem;color:#7a8699;padding:0 4px}' +
    'body.editing [data-edit-site],body.editing [data-edit-work],body.editing [data-edit-post],body.editing [data-edit-note]{outline:2px dashed #f49ac1;outline-offset:3px;border-radius:6px;cursor:text;min-width:20px}' +
    'body.editing [data-edit-site-image],body.editing [data-edit-work-image]{outline:3px dashed #7ec3e8;outline-offset:3px;cursor:pointer}' +
    'body.editing [data-edit-md]{outline:2px dashed #7ec3e8;outline-offset:6px;cursor:pointer}' +
    'body.editing [data-edit-md]:hover{background:rgba(126,195,232,.06)}' +
    '.add-card{display:none}' +
    'body.editing .add-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:220px;border:2px dashed #f49ac1;border-radius:20px;background:rgba(244,154,193,.07);color:#e56b9f;font-weight:900;font-size:1.1rem;cursor:pointer;font-family:inherit}' +
    'body.editing .add-card:hover{background:rgba(244,154,193,.15)}' +
    '.add-card .plus{font-size:2.4rem;line-height:1}' +
    '.add-tag{display:none}' +
    'body.editing .add-tag{display:inline-flex;align-items:center;border:2px dashed #f49ac1;color:#e56b9f;background:rgba(244,154,193,.07);border-radius:999px;padding:2px 12px;font-weight:700;cursor:pointer;font-family:inherit}' +
    '.del-btn{display:none}' +
    'body.editing .del-btn{display:flex;position:absolute;top:10px;right:10px;z-index:5;width:34px;height:34px;border-radius:50%;border:2px solid #fff;background:#e56b9f;color:#fff;font-size:1rem;font-weight:900;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(229,107,159,.45)}' +
    'body.editing .del-btn:hover{background:#d14d85}' +
    '.tag-x{display:none}' +
    'body.editing .tag-x{display:inline;margin-left:5px;color:#e56b9f;font-weight:900;cursor:pointer}' +
    '#md-modal{position:fixed;inset:0;z-index:10000;background:rgba(61,74,99,.45);display:flex;align-items:center;justify-content:center;padding:18px}' +
    '#md-box{background:#fdfaf4;border-radius:20px;max-width:1100px;width:100%;max-height:92vh;overflow:auto;padding:22px;font-family:"Noto Sans SC",sans-serif;color:#3d4a63}' +
    '#md-box textarea{width:100%;min-height:320px;font-family:ui-monospace,Consolas,monospace;font-size:.95rem;line-height:1.7;padding:12px;border:1px solid #e8dfd2;border-radius:12px;background:#fffdf8}' +
    '#md-box .row{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}' +
    '#md-box button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:9px 18px;cursor:pointer;background:#f49ac1;color:#fff}' +
    '#md-box button.ghost{background:#fff;color:#3d4a63;border:1px solid #e8dfd2}' +
    '#md-preview{border:1px dashed #e8dfd2;border-radius:14px;padding:16px 20px;background:#fffdf8;line-height:1.8}' +
    '#md-preview img,#md-preview video{max-width:100%;border-radius:12px}';
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.id = 'edit-bar';
  bar.innerHTML = '<span class="hint" id="edit-hint"></span><button class="ghost" id="edit-private" title="秘密空间">🔒 秘密空间</button><button class="ghost" id="edit-toggle">✏️ 编辑此页</button><button id="edit-save" style="display:none">保存修改</button>';
  bar.querySelector('#edit-private').onclick = function () { location.href = '/private/'; };
  document.body.appendChild(bar);
  var toggle = bar.querySelector('#edit-toggle'), saveBtn = bar.querySelector('#edit-save'), hint = bar.querySelector('#edit-hint');

  function b64encode(str) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(str))); }
  function b64decode(b) { var bin = atob(b.replace(/\n/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); })); }
  function gh(path, opts) {
    opts = opts || {};
    return fetch(API + path, Object.assign({}, opts, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }
    })).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error('GitHub ' + r.status + ' ' + (j.message || '')); });
      return r.status === 204 ? null : r.json();
    });
  }
  function getFile(p) { return gh('/contents/' + p + '?ref=main'); }
  function putFile(p, content, msg, sha) {
    var body = { message: msg, content: content, branch: 'main' };
    if (sha) body.sha = sha;
    return gh('/contents/' + p, { method: 'PUT', body: JSON.stringify(body) });
  }
  function uploadImage(file) {
    var ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    var name = 'img-' + Date.now() + '.' + ext;
    return file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf), bin = '';
      for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return putFile('public/images/' + name, btoa(bin), 'upload: ' + name).then(function () { return '/images/' + name; });
    });
  }
  function pickImage(cb) {
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = function () { if (input.files[0]) cb(input.files[0]); };
    input.click();
  }

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle('editing', on);
    toggle.textContent = on ? '退出编辑' : '✏️ 编辑此页';
    saveBtn.style.display = on ? '' : 'none';
    hint.textContent = on ? '点文字直接改 · 点图片换图 · 点正文区域改 Markdown' : '';
    document.querySelectorAll('[data-edit-site],[data-edit-work],[data-edit-post],[data-edit-note]').forEach(function (el) {
      el.contentEditable = on ? 'true' : 'false';
      el.spellcheck = false;
    });
  }
  toggle.onclick = function () { setEditing(!editing); };

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!editing) return;
    if (el.dataset && el.dataset.editSite) dirtySite[el.dataset.editSite] = el.innerText.trim();
    if (el.dataset && el.dataset.editWork) {
      var parts = el.dataset.editWork.split(':');
      dirtyWorks[parts[0]] = dirtyWorks[parts[0]] || {};
      dirtyWorks[parts[0]][parts[1]] = el.innerText.trim();
    }
    if (el.dataset && el.dataset.editPost) {
      var pp = el.dataset.editPost.split(':');
      dirtyPosts[pp[0]] = dirtyPosts[pp[0]] || {};
      dirtyPosts[pp[0]][pp[1]] = el.innerText.trim();
    }
    if (el.dataset && el.dataset.editNote) {
      var np = el.dataset.editNote.split(':');
      dirtyNotes[np[0]] = dirtyNotes[np[0]] || {};
      dirtyNotes[np[0]][np[1]] = el.innerText.trim();
    }
  });
  document.addEventListener('click', function (e) {
    if (!editing) return;
    var imgSite = e.target.closest('[data-edit-site-image]');
    var imgWork = e.target.closest('[data-edit-work-image]');
    var md = e.target.closest('[data-edit-md]');
    if (imgSite || imgWork) {
      e.preventDefault(); e.stopPropagation();
      pickImage(function (file) {
        hint.textContent = '图片上传中……';
        uploadImage(file).then(function (url) {
          var el = imgSite || imgWork;
          if (el.tagName === 'IMG') el.src = URL.createObjectURL(file);
          if (imgSite) dirtySite[imgSite.dataset.editSiteImage] = url;
          if (imgWork) {
            var slug = imgWork.dataset.editWorkImage;
            dirtyWorks[slug] = dirtyWorks[slug] || {};
            dirtyWorks[slug].cover = url;
          }
          hint.textContent = '图片已上传，点「保存修改」生效';
        }).catch(function (err) { hint.textContent = '上传失败：' + err.message; });
      });
      return;
    }
    if (md && !e.target.closest('a')) { e.preventDefault(); openMdEditor(md.dataset.editMd); }
    if (e.target.closest('[data-edit-work] a') || e.target.closest('[data-edit-post] a') || e.target.closest('[data-edit-note] a')) e.preventDefault();
  }, true);

  function setPath(obj, path, value) {
    var parts = path.split('.'), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) cur = cur[parts[i]] = cur[parts[i]] || {};
    cur[parts[parts.length - 1]] = value;
  }
  saveBtn.onclick = function () {
    var jobs = [];
    if (Object.keys(dirtySite).length) {
      jobs.push(getFile('src/data/site.json').then(function (f) {
        var data = JSON.parse(b64decode(f.content));
        Object.keys(dirtySite).forEach(function (k) { setPath(data, k, dirtySite[k]); });
        return putFile('src/data/site.json', b64encode(JSON.stringify(data, null, 2) + '\n'), 'edit site (inline)', f.sha);
      }));
    }
    Object.keys(dirtyWorks).forEach(function (slug) {
      var fields = dirtyWorks[slug], path = 'src/content/works/' + slug + '.md';
      jobs.push(getFile(path).then(function (f) {
        var text = b64decode(f.content);
        Object.keys(fields).forEach(function (field) {
          var re = new RegExp('^' + field + ':.*$', 'm');
          var line = field + ': ' + JSON.stringify(fields[field]);
          text = re.test(text) ? text.replace(re, line) : text.replace(/^---\n/, '---\n' + line + '\n');
        });
        return putFile(path, b64encode(text), 'edit work (inline): ' + slug, f.sha);
      }));
    });
    Object.keys(dirtyPosts).forEach(function (slug) {
      var fields = dirtyPosts[slug], path = 'src/content/blog/' + slug + '.md';
      jobs.push(getFile(path).then(function (f) {
        var text = b64decode(f.content);
        Object.keys(fields).forEach(function (field) {
          var re = new RegExp('^' + field + ':.*$', 'm');
          var line = field + ': ' + JSON.stringify(fields[field]);
          text = re.test(text) ? text.replace(re, line) : text.replace(/^---\n/, '---\n' + line + '\n');
        });
        return putFile(path, b64encode(text), 'edit post (inline): ' + slug, f.sha);
      }));
    });
    Object.keys(dirtyNotes).forEach(function (slug) {
      var fields = dirtyNotes[slug], path = 'src/content/game-notes/' + slug + '.md';
      jobs.push(getFile(path).then(function (f) {
        var text = b64decode(f.content);
        Object.keys(fields).forEach(function (field) {
          var re = new RegExp('^' + field + ':.*$', 'm');
          var line = field + ': ' + JSON.stringify(fields[field]);
          text = re.test(text) ? text.replace(re, line) : text.replace(/^---\n/, '---\n' + line + '\n');
        });
        return putFile(path, b64encode(text), 'edit game note (inline): ' + slug, f.sha);
      }));
    });
    if (!jobs.length) { hint.textContent = '还没有改动'; return; }
    saveBtn.disabled = true; hint.textContent = '保存中……';
    Promise.all(jobs).then(function () {
      dirtySite = {}; dirtyWorks = {}; dirtyPosts = {}; dirtyNotes = {};
      hint.textContent = '已保存，约 1–2 分钟后刷新生效';
    }).catch(function (err) { hint.textContent = '保存失败：' + err.message; })
      .finally(function () { saveBtn.disabled = false; });
  };


  // 新增按钮：融入各板块网格/标签行，仅编辑状态显示
  function addCard(grid, label, onclick) {
    if (!grid) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'add-card';
    b.innerHTML = '<span class="plus">＋</span><span>' + label + '</span>';
    b.onclick = onclick;
    grid.appendChild(b);
  }
  function createWork() {
    var title = prompt('新作品标题', '');
    if (!title || !title.trim()) return;
    var slug = 'work-' + Date.now();
    var content = '---\ntitle: ' + JSON.stringify(title.trim()) + '\ncategory: "游戏"\ncategories: ["游戏"]\nstatus: "开发中"\ncover: ""\ncoverAlt: ""\ndescription: "一句话介绍这个作品"\nyear: "' + new Date().getFullYear() + '"\ntags: []\naccent: "pink"\nfeatured: true\norder: 99\n---\n\n## 这是什么\n\n在这里写详情，可以放图片和视频。\n';
    hint.textContent = '创建中……';
    putFile('src/content/works/' + slug + '.md', b64encode(content), 'add work (inline): ' + title.trim())
      .then(function () { hint.textContent = '作品已新增，约 1–2 分钟后刷新就能看到，再点它编辑详情'; })
      .catch(function (err) { hint.textContent = '新增失败：' + err.message; });
  }
  function createPost() {
    var title = prompt('新手账标题', '');
    if (!title || !title.trim()) return;
    var slug = 'post-' + Date.now();
    var today = new Date().toISOString().slice(0, 10);
    var content = '---\ntitle: ' + JSON.stringify(title.trim()) + '\ndescription: "一句话摘要"\npubDate: ' + today + '\ntags: []\ncategory: "随记"\n---\n\n正文写在这里，支持 Markdown、图片和视频。\n';
    hint.textContent = '创建中……';
    putFile('src/content/blog/' + slug + '.md', b64encode(content), 'add post (inline): ' + title.trim())
      .then(function () { hint.textContent = '手账已新增，约 1–2 分钟后刷新就能看到，再点它编辑正文'; })
      .catch(function (err) { hint.textContent = '新增失败：' + err.message; });
  }
  function createNote() {
    var title = prompt('新游戏资料标题', '');
    if (!title || !title.trim()) return;
    var cat = prompt('分类（美术 / 玩法 / 游戏性设计 / 数值）', '玩法');
    if (['美术','玩法','游戏性设计','数值'].indexOf((cat||'').trim()) < 0) cat = '玩法';
    var slug = 'note-' + Date.now();
    var today = new Date().toISOString().slice(0, 10);
    var content = '---\ntitle: ' + JSON.stringify(title.trim()) + '\ndescription: "一句话简介"\npubDate: ' + today + '\ncategory: ' + JSON.stringify(cat.trim()) + '\ntags: ["模拟经营"]\ngame: ""\nsource: ""\n---\n\n正文写在这里，支持 Markdown、表格、图片和视频。\n';
    hint.textContent = '创建中……';
    putFile('src/content/game-notes/' + slug + '.md', b64encode(content), 'add game note (inline): ' + title.trim())
      .then(function () { hint.textContent = '资料已新增，约 1–2 分钟后刷新就能看到，再点它编辑正文'; })
      .catch(function (err) { hint.textContent = '新增失败：' + err.message; });
  }
  document.querySelectorAll('.work-grid').forEach(function (g) { addCard(g, '新增作品', createWork); });
  document.querySelectorAll('.note-grid').forEach(function (g) { addCard(g, '新增游戏资料', createNote); });
  document.querySelectorAll('.post-grid').forEach(function (g) { addCard(g, '新增手账', createPost); });

  function addTagButton(container, kind, key) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'add-tag'; b.textContent = '＋ 标签';
    b.onclick = function () {
      var tag = prompt('新标签名字', '');
      if (!tag || !tag.trim()) return;
      tag = tag.trim().replace(/^#/, '');
      var chip = document.createElement('span');
      chip.className = 'chip pink'; chip.textContent = '#' + tag;
      container.insertBefore(chip, b);
      hint.textContent = '保存中……';
      var job;
      if (kind === 'site') {
        job = getFile('src/data/site.json').then(function (f) {
          var data = JSON.parse(b64decode(f.content));
          data[key] = data[key] || [];
          if (!data[key].includes(tag)) data[key].push(tag);
          return putFile('src/data/site.json', b64encode(JSON.stringify(data, null, 2) + '\n'), 'add tag (inline)', f.sha);
        });
      } else {
        var path = (kind === 'work' ? 'src/content/works/' : kind === 'note' ? 'src/content/game-notes/' : 'src/content/blog/') + key + '.md';
        job = getFile(path).then(function (f) {
          var text = b64decode(f.content);
          var m = text.match(/^tags: \[(.*)\]$/m);
          var tags = m && m[1].trim() ? m[1].split(',').map(function (x) { return x.trim().replace(/^"|"$/g, ''); }) : [];
          if (!tags.includes(tag)) tags.push(tag);
          var line = 'tags: [' + tags.map(function (t) { return JSON.stringify(t); }).join(', ') + ']';
          text = m ? text.replace(/^tags: .*$/m, line) : text.replace(/^---\n/, '---\n' + line + '\n');
          return putFile(path, b64encode(text), 'add tag (inline)', f.sha);
        });
      }
      job.then(function () { hint.textContent = '标签已新增，约 1–2 分钟后刷新生效'; })
        .catch(function (err) { hint.textContent = '新增标签失败：' + err.message; });
    };
    container.appendChild(b);
  }
  document.querySelectorAll('[data-add-tags-site]').forEach(function (c) { addTagButton(c, 'site', c.dataset.addTagsSite); });
  document.querySelectorAll('[data-add-tags-work]').forEach(function (c) { addTagButton(c, 'work', c.dataset.addTagsWork); });
  document.querySelectorAll('[data-add-tags-post]').forEach(function (c) { addTagButton(c, 'post', c.dataset.addTagsPost); });
  document.querySelectorAll('[data-add-tags-note]').forEach(function (c) { addTagButton(c, 'note', c.dataset.addTagsNote); });


  // 删除：作品/手账卡片右上角 ×，标签上的 ×，仅编辑状态显示
  function deleteFile(path, label, el) {
    if (!confirm('确定删除' + label + '吗？删掉后约 1–2 分钟网站更新，此操作不可撤销。')) return;
    hint.textContent = '删除中……';
    getFile(path).then(function (f) {
      return gh('/contents/' + path, { method: 'DELETE', body: JSON.stringify({ message: 'delete (inline): ' + path, sha: f.sha, branch: 'main' }) });
    }).then(function () {
      if (el) el.style.opacity = '.35';
      hint.textContent = '已删除，约 1–2 分钟后刷新生效';
    }).catch(function (err) { hint.textContent = '删除失败：' + err.message; });
  }
  document.querySelectorAll('.work-card,.post-card,.note-card').forEach(function (card) {
    var isWork = card.classList.contains('work-card');
    var isNote = card.classList.contains('note-card');
    var marker = card.querySelector(isWork ? '[data-edit-work]' : isNote ? '[data-edit-note]' : '[data-edit-post]');
    if (!marker) return;
    var slug = (isWork ? marker.dataset.editWork : isNote ? marker.dataset.editNote : marker.dataset.editPost).split(':')[0];
    var titleEl = card.querySelector('h3');
    card.style.position = 'relative';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'del-btn'; b.textContent = '✕';
    b.title = isWork ? '删除这个作品' : isNote ? '删除这篇游戏资料' : '删除这篇手账';
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      deleteFile((isWork ? 'src/content/works/' : isNote ? 'src/content/game-notes/' : 'src/content/blog/') + slug + '.md',
        (isWork ? '作品「' : isNote ? '游戏资料「' : '手账「') + (titleEl ? titleEl.innerText.trim() : slug) + '」', card);
    };
    card.appendChild(b);
  });
  function removeTag(container, kind, key, tag, chip) {
    if (!confirm('删除标签「' + tag + '」吗？')) return;
    chip.style.opacity = '.35';
    hint.textContent = '删除标签中……';
    var job;
    if (kind === 'site') {
      job = getFile('src/data/site.json').then(function (f) {
        var data = JSON.parse(b64decode(f.content));
        data[key] = (data[key] || []).filter(function (t) { return t !== tag; });
        return putFile('src/data/site.json', b64encode(JSON.stringify(data, null, 2) + '\n'), 'remove tag (inline)', f.sha);
      });
    } else {
      var path = (kind === 'work' ? 'src/content/works/' : kind === 'note' ? 'src/content/game-notes/' : 'src/content/blog/') + key + '.md';
      job = getFile(path).then(function (f) {
        var text = b64decode(f.content);
        var m = text.match(/^tags: \[(.*)\]$/m);
        var tags = m && m[1].trim() ? m[1].split(',').map(function (x) { return x.trim().replace(/^"|"$/g, ''); }) : [];
        tags = tags.filter(function (t) { return t !== tag; });
        var line = 'tags: [' + tags.map(function (t) { return JSON.stringify(t); }).join(', ') + ']';
        text = m ? text.replace(/^tags: .*$/m, line) : text;
        return putFile(path, b64encode(text), 'remove tag (inline)', f.sha);
      });
    }
    job.then(function () { hint.textContent = '标签已删除，约 1–2 分钟后刷新生效'; })
      .catch(function (err) { hint.textContent = '删除标签失败：' + err.message; });
  }
  [['[data-add-tags-site]', 'site', 'addTagsSite'], ['[data-add-tags-work]', 'work', 'addTagsWork'], ['[data-add-tags-post]', 'post', 'addTagsPost'], ['[data-add-tags-note]', 'note', 'addTagsNote']]
    .forEach(function (cfg) {
      document.querySelectorAll(cfg[0]).forEach(function (container) {
        container.querySelectorAll('.chip').forEach(function (chip) {
          var tag = chip.textContent.trim().replace(/^#/, '');
          var x = document.createElement('span');
          x.className = 'tag-x'; x.textContent = '✕';
          x.onclick = function (e) { e.preventDefault(); e.stopPropagation(); removeTag(container, cfg[1], container.dataset[cfg[2]], tag, chip); };
          chip.appendChild(x);
        });
      });
    });

  // Markdown 正文编辑弹窗
  function loadMarked() {
    if (window.marked) return Promise.resolve();
    return new Promise(function (res) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/marked@12/marked.min.js';
      s.onload = res; s.onerror = res;
      document.head.appendChild(s);
    });
  }
  function openMdEditor(path) {
    Promise.all([getFile(path), loadMarked()]).then(function (r) {
      var f = r[0], text = b64decode(f.content);
      var m = text.match(/^---\n[\s\S]*?\n---\n?/);
      var fm = m ? m[0] : '', body = text.slice(fm.length).replace(/^\n+/, '');
      var modal = document.createElement('div');
      modal.id = 'md-modal';
      modal.innerHTML = '<div id="md-box"><b>编辑正文（Markdown）</b>' +
        '<div class="row"><button class="ghost" id="md-img">插入图片</button><button class="ghost" id="md-video">插入视频</button></div>' +
        '<textarea id="md-text"></textarea><p><b>预览</b></p><div id="md-preview"></div>' +
        '<div class="row"><button id="md-save">保存正文</button><button class="ghost" id="md-cancel">取消</button><span id="md-msg"></span></div></div>';
      document.body.appendChild(modal);
      var ta = modal.querySelector('#md-text'), prev = modal.querySelector('#md-preview'), msgEl = modal.querySelector('#md-msg');
      ta.value = body;
      function render() { prev.innerHTML = window.marked ? marked.parse(ta.value) : ta.value; }
      ta.addEventListener('input', render); render();
      modal.querySelector('#md-cancel').onclick = function () { modal.remove(); };
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
      modal.querySelector('#md-img').onclick = function () {
        pickImage(function (file) {
          msgEl.textContent = '上传中……';
          uploadImage(file).then(function (url) {
            ta.value = ta.value.slice(0, ta.selectionStart) + '\n![](' + url + ')\n' + ta.value.slice(ta.selectionStart);
            render(); msgEl.textContent = '图片已插入';
          }).catch(function (err) { msgEl.textContent = '上传失败：' + err.message; });
        });
      };
      modal.querySelector('#md-video').onclick = function () {
        var url = prompt('粘贴视频网址插入；留空则上传视频文件（50MB 内）', '');
        if (url) { ta.value += '\n<video controls src="' + url.trim() + '"></video>\n'; render(); return; }
        if (url !== '') return;
        var input = document.createElement('input');
        input.type = 'file'; input.accept = 'video/*';
        input.onchange = function () {
          var file = input.files[0]; if (!file) return;
          if (file.size > 50 * 1024 * 1024) { msgEl.textContent = '视频超过 50MB，请压缩或用网址插入'; return; }
          msgEl.textContent = '视频上传中……';
          uploadImage(file).then(function (u) {
            ta.value += '\n<video controls src="' + u + '"></video>\n'; render(); msgEl.textContent = '视频已插入';
          }).catch(function (err) { msgEl.textContent = '上传失败：' + err.message; });
        };
        input.click();
      };
      modal.querySelector('#md-save').onclick = function () {
        msgEl.textContent = '保存中……';
        getFile(path).then(function (fresh) {
          return putFile(path, b64encode(fm + '\n' + ta.value.trim() + '\n'), 'edit body (inline): ' + path, fresh.sha);
        }).then(function () {
          modal.remove();
          hint.textContent = '正文已保存，约 1–2 分钟后刷新生效';
        }).catch(function (err) { msgEl.textContent = '保存失败：' + err.message; });
      };
    }).catch(function (err) { hint.textContent = '打开失败：' + err.message; });
  }
})();
