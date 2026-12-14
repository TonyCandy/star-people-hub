(() => {
  'use strict';

  const STORAGE_KEY = 'stellar-archive-v1';
  const SEARCH_PREFS_KEY = 'stellar-search-preferences-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const dialogs = {
    detail: $('#detailDialog'),
    import: $('#importDialog'),
    edit: $('#editDialog'),
    search: $('#searchDialog'),
    data: $('#dataDialog')
  };
  const platformCatalog = {
    website: { label: '官方网站', short: '官', placeholder: 'https://example.com' },
    weibo: { label: '微博', short: '微', placeholder: 'https://weibo.com/…' },
    instagram: { label: 'Instagram', short: 'Ig', placeholder: 'https://instagram.com/…' },
    x: { label: 'X / Twitter', short: 'X', placeholder: 'https://x.com/…' },
    youtube: { label: 'YouTube', short: 'Yt', placeholder: 'https://youtube.com/…' },
    douyin: { label: '抖音', short: '抖', placeholder: 'https://douyin.com/user/…' },
    bilibili: { label: '哔哩哔哩', short: 'B', placeholder: 'https://space.bilibili.com/…' },
    facebook: { label: 'Facebook', short: 'Fb', placeholder: 'https://facebook.com/…' },
    tiktok: { label: 'TikTok', short: 'Tk', placeholder: 'https://tiktok.com/@…' }
  };
  const SEARCH_ENGINES = [
    { id: 'baidu', name: '百度', group: '综合', template: 'https://www.baidu.com/s?wd={query}' },
    { id: 'bing', name: 'Bing', group: '综合', template: 'https://www.bing.com/search?q={query}' },
    { id: 'google', name: 'Google', group: '综合', template: 'https://www.google.com/search?q={query}' },
    { id: 'duckduckgo', name: 'DuckDuckGo', group: '综合', template: 'https://duckduckgo.com/?q={query}' },
    { id: 'weibo', name: '微博', group: '社交', template: 'https://s.weibo.com/weibo?q={query}' },
    { id: 'bilibili', name: '哔哩哔哩', group: '视频', template: 'https://search.bilibili.com/all?keyword={query}' },
    { id: 'youtube', name: 'YouTube', group: '视频', template: 'https://www.youtube.com/results?search_query={query}' },
    { id: 'douban', name: '豆瓣', group: '作品', template: 'https://www.douban.com/search?q={query}' },
    { id: 'imdb', name: 'IMDb', group: '作品', template: 'https://www.imdb.com/find/?q={query}' },
    { id: 'st', name: 'ST', group: '录播/直播', template: 'https://zh.stripchat.com/{query}' },
    { id: 'camch', name: 'camCH', group: '录播/直播', template: 'https://candyrips.com/model/chaturbate/{query}' },
    { id: 'camst', name: 'camST', group: '录播/直播', template: 'https://candyrips.com/model/stripchat/{query}' },
    { id: 'cams', name: 'camS', group: '录播/直播', template: 'https://camshowarchive.com/model/{query}/' },
    { id: 'webc', name: 'webC', group: '录播/直播', template: 'https://www.webcamrecordings.com/modelSearch/{query}' },
    { id: 'bestc', name: 'bestC', group: '录播/直播', template: 'https://bestcamrips.com/search?q={query}' },
    { id: 'ons', name: 'ons', group: '录播/直播', template: 'https://www.onscreens.me/search?q={query}' },
    { id: 'camw', name: 'camW', group: '录播/直播', template: 'https://www.camwhoresbay.com/search/?q={query}' },
    { id: 'recu', name: 'recu', group: '录播/直播', template: 'https://recu.me/performer/{query}' },
    { id: 'p', name: 'P站', group: '成人视频', template: 'https://cn.pornhub.com/video/search?search={query}' },
    { id: 'xxxm', name: 'xxxM', group: '成人视频', template: 'https://noodlemagazine.com/video/{query}' },
    { id: 'nudev', name: 'NudeV', group: '成人视频', template: 'https://www.nudevista.com/?q={query}' },
    { id: 'babe', name: 'Babe', group: '成人档案', template: 'https://www.babepedia.com/babe/{query}' },
    { id: 'xham', name: 'xham', group: '成人视频', template: 'https://xhamster.com/search/{query}' },
    { id: 'iafd', name: 'IAFD', group: '成人档案', template: 'https://www.iafd.com/results.asp?searchtype=comprehensive&searchstring={query}' },
    { id: 'freeones', name: 'Freeones', group: '成人档案', template: 'https://www.freeones.com/search?q={query}' },
    { id: 'theporndb', name: 'ThePornDB', group: '成人档案', template: 'https://theporndb.net/search?q={query}' },
  ];
  const SEARCH_TEMPLATES = [
    { id: 'general', label: '综合信息', suffix: '' },
    { id: 'latest', label: '最新动态', suffix: '最新动态' },
    { id: 'interview', label: '采访', suffix: '采访' },
    { id: 'works', label: '代表作品', suffix: '代表作品' },
    { id: 'official', label: '官方账号', suffix: '官方账号' },
    { id: 'photos', label: '高清图片', suffix: '高清图片' }
  ];
  const colors = ['lime', 'lavender', 'coral', 'sky', 'gold', 'rose'];
  const state = { stars: [], profession: '全部', onlyFavorite: false, query: '', sort: 'updated', view: 'grid', detailId: null, detailTab: 'profile', libraryTab: 'stars', nationality: '全部', ageBand: 'all', platformType: '全部', workType: '全部' };
  const AGE_BANDS = [
    { id: 'all', label: '全部年龄' },
    { id: 'u20', label: '20 岁以下', min: 0, max: 19 },
    { id: '20', label: '20–29 岁', min: 20, max: 29 },
    { id: '30', label: '30–39 岁', min: 30, max: 39 },
    { id: '40', label: '40–49 岁', min: 40, max: 49 },
    { id: '50', label: '50 岁及以上', min: 50, max: 200 },
    { id: 'unknown', label: '生日未知' }
  ];
  let seedSnapshot = null;
  let pendingImport = null;
  let lastSearchResults = [];
  let importRequest = 0;
  let workDrafts = [];
  let searchPrefs = { selectedEngineIds: ['baidu', 'bing', 'google'], template: 'general', customEngines: [] };

  function escapeHTML(value = '') {
    return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  }

  function cleanUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value.trim());
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }

  function urlHost(value) {
    try { return new URL(value).hostname.replace(/^www\./, ''); }
    catch { return ''; }
  }

  function text(value, max = 2000) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  function stringList(value) {
    return Array.isArray(value) ? value.filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean).slice(0, 40) : [];
  }

  function makeId(name = 'star') {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 35);
    const suffix = globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10);
    return `${slug || 'star'}-${suffix}`;
  }

  function now() { return new Date().toISOString(); }
  function today() { return now().slice(0, 10); }

  function normalizeStar(raw, index = 0) {
    if (!raw || typeof raw !== 'object' || !text(raw.name, 100)) return null;
    const works = Array.isArray(raw.works) ? raw.works.filter(item => item && typeof item === 'object' && text(item.title, 200)).map(item => ({
      year: text(item.year, 20), type: text(item.type, 50) || '作品', title: text(item.title, 200), url: cleanUrl(item.url)
    })).slice(0, 100) : [];
    const platforms = Array.isArray(raw.platforms) ? raw.platforms.filter(item => item && typeof item === 'object' && cleanUrl(item.url)).map(item => {
      const type = platformCatalog[item.type] ? item.type : 'website';
      return { type, label: text(item.label, 60) || platformCatalog[type].label, url: cleanUrl(item.url), handle: text(item.handle, 150) };
    }).slice(0, 30) : [];
    const sources = Array.isArray(raw.sources) ? raw.sources.filter(item => item && typeof item === 'object' && cleanUrl(item.url)).map(item => ({
      type: text(item.type, 40) || 'other', title: text(item.title, 100) || '公开来源', url: cleanUrl(item.url), retrievedAt: text(item.retrievedAt, 30) || today()
    })).slice(0, 50) : [];
    return {
      id: text(raw.id, 100) || makeId(raw.name),
      name: text(raw.name, 100),
      englishName: text(raw.englishName, 200),
      birthday: /^\d{4}-\d{2}-\d{2}$/.test(raw.birthday) ? raw.birthday : '',
      birthplace: text(raw.birthplace, 180),
      nationality: text(raw.nationality, 120),
      occupations: stringList(raw.occupations),
      avatar: cleanUrl(raw.avatar),
      color: colors.includes(raw.color) ? raw.color : colors[index % colors.length],
      bio: text(raw.bio, 1800),
      works, platforms, sources,
      tags: stringList(raw.tags),
      note: text(raw.note, 2000),
      favorite: Boolean(raw.favorite),
      wikidataId: /^Q\d+$/.test(raw.wikidataId) ? raw.wikidataId : '',
      addedAt: text(raw.addedAt, 40) || now(),
      updatedAt: text(raw.updatedAt, 40) || now()
    };
  }

  function normalizeData(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.stars)) throw new Error('文件需要包含 stars 数组');
    const usedIds = new Set();
    const stars = raw.stars.map((item, index) => normalizeStar(item, index)).filter(Boolean).map(star => {
      if (usedIds.has(star.id)) star.id = makeId(star.name);
      usedIds.add(star.id);
      return star;
    });
    if (raw.stars.length > 0 && stars.length === 0) throw new Error('没有找到包含姓名的有效档案');
    return { version: 1, updatedAt: text(raw.updatedAt, 40) || now(), stars };
  }

  function exportData() {
    return { version: 1, updatedAt: now(), stars: state.stars };
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exportData()));
      return true;
    } catch {
      toast('浏览器未能保存修改，请立即导出 JSON 备份', true);
      return false;
    }
  }

  async function loadInitialData() {
    const response = await fetch('data/stars.json');
    if (!response.ok) throw new Error('示例数据加载失败');
    const seed = normalizeData(await response.json());
    seedSnapshot = JSON.parse(JSON.stringify(seed));
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      return cached ? normalizeData(JSON.parse(cached)) : seed;
    } catch { return seed; }
  }

  function initialFor(star) {
    const value = star.name.trim();
    if (/^[a-z]/i.test(value)) {
      const parts = value.split(/\s+/);
      return parts.length > 1 ? `${parts[0][0]}${parts.at(-1)[0]}`.toUpperCase() : value[0].toUpperCase();
    }
    return [...value][0] || '星';
  }

  function formatDate(value, fallback = '待补充') {
    if (!value) return fallback;
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  }

  function shortDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  }

  function ageFrom(birthday) {
    if (!birthday) return '';
    const birth = new Date(`${birthday}T00:00:00`);
    const current = new Date();
    let age = current.getFullYear() - birth.getFullYear();
    if (current < new Date(current.getFullYear(), birth.getMonth(), birth.getDate())) age -= 1;
    return age >= 0 && age < 150 ? `${age} 岁` : '';
  }

  function ageNumber(star) {
    if (!star.birthday) return null;
    const birth = new Date(`${star.birthday}T00:00:00`);
    if (Number.isNaN(birth.getTime())) return null;
    const current = new Date();
    let age = current.getFullYear() - birth.getFullYear();
    if (current < new Date(current.getFullYear(), birth.getMonth(), birth.getDate())) age -= 1;
    return age >= 0 && age < 150 ? age : null;
  }

  function matchesAgeBand(age, bandId) {
    if (bandId === 'all') return true;
    if (bandId === 'unknown') return age === null;
    const band = AGE_BANDS.find(item => item.id === bandId);
    return band ? age !== null && age >= band.min && age <= band.max : true;
  }

  function avatarMarkup(star, className = '') {
    return `<div class="${className}" data-avatar-wrap>${star.avatar ? `<span>${escapeHTML(initialFor(star))}</span><img src="${escapeHTML(star.avatar)}" alt="${escapeHTML(star.name)}" data-avatar loading="lazy">` : escapeHTML(initialFor(star))}</div>`;
  }

  function completeness(star) {
    const checks = [star.birthday, star.birthplace, star.nationality, star.occupations.length, star.bio, star.avatar, star.works.length, star.platforms.length, star.note, star.sources.length];
    return Math.round(checks.filter(Boolean).length / checks.length * 100);
  }

  function renderMetrics() {
    const totalWorks = state.stars.reduce((sum, star) => sum + star.works.length, 0);
    const totalPlatforms = state.stars.reduce((sum, star) => sum + star.platforms.length, 0);
    const average = state.stars.length ? Math.round(state.stars.reduce((sum, star) => sum + completeness(star), 0) / state.stars.length) : 0;
    $('#metricStars').textContent = String(state.stars.length).padStart(2, '0');
    $('#metricWorks').textContent = String(totalWorks).padStart(2, '0');
    $('#metricPlatforms').textContent = String(totalPlatforms).padStart(2, '0');
    $('#metricCompleteness').textContent = `${average}%`;
    $('#completenessBar').style.width = `${average}%`;
    $('#collectionCount').textContent = String(state.stars.length).padStart(2, '0');
    const featured = state.stars.find(star => star.favorite) || state.stars[0];
    if (featured) {
      $('#heroLetter').textContent = initialFor(featured);
      $('#orbitInitial').textContent = initialFor(featured);
      $('#heroIndex').textContent = String(state.stars.indexOf(featured) + 1).padStart(3, '0');
    }
  }

  function filteredStars() {
    const query = state.query.toLocaleLowerCase().trim();
    const stars = state.stars.filter(star => {
      const matchesFilter = state.onlyFavorite ? star.favorite : (state.profession === '全部' || star.occupations.some(item => item.includes(state.profession)));
      const matchesNationality = state.nationality === '全部' || star.nationality === state.nationality;
      const matchesAge = matchesAgeBand(ageNumber(star), state.ageBand);
      const haystack = [star.name, star.englishName, star.birthplace, star.nationality, star.bio, ...star.occupations, ...star.tags, ...star.works.map(work => work.title)].join(' ').toLocaleLowerCase();
      return matchesFilter && matchesNationality && matchesAge && (!query || haystack.includes(query));
    });
    return stars.sort((a, b) => {
      if (state.sort === 'name') return a.name.localeCompare(b.name, 'zh-CN');
      if (state.sort === 'birthday') return (a.birthday || '9999').localeCompare(b.birthday || '9999');
      if (state.sort === 'added') return b.addedAt.localeCompare(a.addedAt);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }

  function platformShort(platform) {
    return platformCatalog[platform.type]?.short || platform.label.slice(0, 2);
  }

  function starCard(star, index) {
    const sourceCount = star.sources.length;
    const occupation = star.occupations.slice(0, 2).join(' · ') || '待补充职业';
    const platforms = star.platforms.slice(0, 4).map(platform => `<span class="mini-platform" title="${escapeHTML(platform.label)}">${escapeHTML(platformShort(platform))}</span>`).join('');
    const more = star.platforms.length > 4 ? `<span class="mini-platform more">+${star.platforms.length - 4}</span>` : '';
    return `<article class="star-card" style="animation-delay:${Math.min(index * 45, 250)}ms">
      <div class="star-portrait portrait-${star.color}">
        ${star.avatar ? `<img class="portrait-image" src="${escapeHTML(star.avatar)}" alt="" data-avatar loading="lazy">` : ''}
        <span class="portrait-initial">${escapeHTML(initialFor(star))}</span>
        <span class="portrait-code">STELLAR / ${escapeHTML(star.id.slice(0, 12).toUpperCase())}</span>
        <span class="portrait-number">${String(index + 1).padStart(2, '0')}</span>
        <span class="portrait-name-overlay">${escapeHTML(star.name)}</span>
        <span class="portrait-coordinate">IN MY UNIVERSE</span>
        <button class="card-open" data-open="${escapeHTML(star.id)}" type="button" aria-label="查看 ${escapeHTML(star.name)} 的完整档案"></button>
        <button class="favorite-button ${star.favorite ? 'active' : ''}" data-favorite="${escapeHTML(star.id)}" type="button" aria-label="${star.favorite ? '取消' : '设为'}特别关注" aria-pressed="${star.favorite}"><svg><use href="#i-star"/></svg></button>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${escapeHTML(occupation)}</span><span class="card-source">${sourceCount ? `${sourceCount} 个公开来源` : '私人档案'}</span></div>
        <div class="card-title-row"><h3>${escapeHTML(star.name)}</h3><span>${star.birthday ? escapeHTML(star.birthday.slice(0, 4)) : '—'}</span></div>
        <p class="card-english">${escapeHTML(star.englishName || star.birthplace || 'PERSONAL ARCHIVE')}</p>
        <div class="card-bottom"><div class="mini-platforms">${platforms || '<span class="platform-empty">待添加活跃平台</span>'}${more}</div><div class="card-tags">${star.tags.slice(0, 1).map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div></div>
      </div>
    </article>`;
  }

  function renderGrid() {
    const stars = filteredStars();
    const grid = $('#starGrid');
    grid.classList.toggle('list-view', state.view === 'list');
    grid.innerHTML = stars.map(starCard).join('');
    $('#emptyState').hidden = stars.length > 0;
    grid.hidden = stars.length === 0;
    const labels = [];
    if (state.onlyFavorite) labels.push('特别关注');
    else if (state.profession !== '全部') labels.push(state.profession);
    if (state.nationality !== '全部') labels.push(state.nationality);
    const band = AGE_BANDS.find(item => item.id === state.ageBand);
    if (band && band.id !== 'all') labels.push(band.label);
    if (state.query) labels.push(`“${state.query}”`);
    $('#activeQuery').hidden = labels.length === 0;
    if (labels.length) $('#activeQuery').textContent = `找到 ${stars.length} 份档案 · ${labels.join(' · ')}`;
  }

  function filterChip(label, count, attribute, active, icon = false) {
    return `<button class="chip${icon ? ' chip-favorite' : ''}${active ? ' active' : ''}" ${attribute} type="button">${icon ? '<svg><use href="#i-star"/></svg>' : ''}${escapeHTML(label)}${count === null ? '' : `<b>${count}</b>`}</button>`;
  }

  function renderFilterBar() {
    const bar = $('#filterGroups');
    if (!bar) return;
    const occupationCounts = new Map();
    const regionCounts = new Map();
    const ageCounts = new Map();
    let favoriteCount = 0;
    state.stars.forEach(star => {
      star.occupations.forEach(name => occupationCounts.set(name, (occupationCounts.get(name) || 0) + 1));
      if (star.nationality) regionCounts.set(star.nationality, (regionCounts.get(star.nationality) || 0) + 1);
      if (star.favorite) favoriteCount += 1;
      const age = ageNumber(star);
      const band = age === null ? 'unknown' : AGE_BANDS.find(item => item.min !== undefined && age >= item.min && age <= item.max)?.id;
      if (band) ageCounts.set(band, (ageCounts.get(band) || 0) + 1);
    });
    if (state.profession !== '全部' && !occupationCounts.has(state.profession)) state.profession = '全部';
    if (state.nationality !== '全部' && !regionCounts.has(state.nationality)) state.nationality = '全部';
    if (state.ageBand !== 'all' && !ageCounts.has(state.ageBand)) state.ageBand = 'all';
    const byCount = map => [...map.entries()].sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0], 'zh-CN'));
    const occupations = byCount(occupationCounts);
    const regions = byCount(regionCounts);
    const ageOrder = AGE_BANDS.map(band => band.id);
    const ages = AGE_BANDS.filter(band => band.id !== 'all' && ageCounts.has(band.id)).sort((a, b) => ageOrder.indexOf(a.id) - ageOrder.indexOf(b.id));
    const active = Boolean(state.query) || state.onlyFavorite || state.profession !== '全部' || state.nationality !== '全部' || state.ageBand !== 'all';
    bar.innerHTML = `<div class="filter-group"><span class="filter-label">职业</span><div class="filter-chips">${filterChip('全部', state.stars.length, 'data-profession="全部"', state.profession === '全部' && !state.onlyFavorite)}${occupations.map(([name, count]) => filterChip(name, count, `data-profession="${escapeHTML(name)}"`, state.profession === name && !state.onlyFavorite)).join('')}${filterChip('特别关注', favoriteCount, 'data-favorite="1"', state.onlyFavorite, true)}</div></div>${regions.length ? `<div class="filter-group"><span class="filter-label">地区</span><div class="filter-chips">${filterChip('全部地区', null, 'data-region="全部"', state.nationality === '全部')}${regions.map(([name, count]) => filterChip(name, count, `data-region="${escapeHTML(name)}"`, state.nationality === name)).join('')}</div></div>` : ''}${ages.length ? `<div class="filter-group"><span class="filter-label">年龄</span><div class="filter-chips">${filterChip('全部年龄', null, 'data-age="all"', state.ageBand === 'all')}${ages.map(band => filterChip(band.label, ageCounts.get(band.id), `data-age="${band.id}"`, state.ageBand === band.id)).join('')}</div></div>` : ''}${active ? `<div class="filter-status"><span>筛选出 ${filteredStars().length} / ${state.stars.length} 位</span><button class="text-button" data-clear-filters type="button">清除筛选</button></div>` : ''}`;
  }

  function renderLibraryTabs() {
    const platformCount = state.stars.reduce((sum, star) => sum + star.platforms.length, 0);
    const workCount = state.stars.reduce((sum, star) => sum + star.works.length, 0);
    $('#tabCountStars').textContent = String(state.stars.length).padStart(2, '0');
    $('#tabCountPlatforms').textContent = String(platformCount);
    $('#tabCountWorks').textContent = String(workCount);
    $$('[data-library-tab]').forEach(button => button.classList.toggle('active', button.dataset.libraryTab === state.libraryTab));
    $('#starsPane').hidden = state.libraryTab !== 'stars';
    $('#platformPane').hidden = state.libraryTab !== 'platforms';
    $('#worksPane').hidden = state.libraryTab !== 'works';
  }

  function collectionChips(items, current, attribute) {
    return items.map(([key, label, count]) => `<button class="chip ${current === key ? 'active' : ''}" data-${attribute}="${escapeHTML(key)}" type="button">${escapeHTML(label)}<b>${count}</b></button>`).join('');
  }

  function renderPlatformCollection() {
    const pane = $('#platformPane');
    const rows = [];
    state.stars.forEach(star => star.platforms.forEach(platform => rows.push({ star, platform })));
    if (!rows.length) {
      pane.innerHTML = '<div class="detail-empty">还没有收录公开活跃平台。<br>打开任意明星档案，在“编辑档案”中添加主页链接。</div>';
      return;
    }
    const counts = new Map();
    rows.forEach(({ platform }) => counts.set(platform.type, (counts.get(platform.type) || 0) + 1));
    const types = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const visible = state.platformType === '全部' ? rows : rows.filter(({ platform }) => platform.type === state.platformType);
    const grouped = new Map();
    visible.forEach(row => {
      if (!grouped.has(row.star.id)) grouped.set(row.star.id, { star: row.star, platforms: [] });
      grouped.get(row.star.id).platforms.push(row.platform);
    });
    pane.innerHTML = `<div class="collection-head"><div><h3>公开活跃平台</h3><p>共 ${rows.length} 个主页，覆盖 ${grouped.size} 位明星、${counts.size} 种平台</p></div></div>
      <div class="collection-chips">${collectionChips([['全部', '全部', rows.length], ...types.map(([type, count]) => [type, platformCatalog[type]?.label || type, count])], state.platformType, 'platform-type')}</div>
      ${grouped.size ? `<div class="collection-grid">${[...grouped.values()].map(({ star, platforms }) => `<article class="collection-card">
        <header><span class="collection-avatar">${star.avatar ? `<img src="${escapeHTML(star.avatar)}" alt="" data-avatar loading="lazy">` : escapeHTML(initialFor(star))}</span><div><strong>${escapeHTML(star.name)}</strong><small>${escapeHTML(star.occupations.slice(0, 2).join(' / ') || '待补充职业')}</small></div><button class="text-button" data-open="${escapeHTML(star.id)}" type="button">档案 ↗</button></header>
        <div class="collection-links">${platforms.map(platform => `<a class="collection-link" href="${escapeHTML(platform.url)}" target="_blank" rel="noopener noreferrer"><span class="platform-icon">${escapeHTML(platformShort(platform))}</span><span><strong>${escapeHTML(platform.label)}</strong><small>${escapeHTML(platformHandle(platform))}</small></span><svg><use href="#i-arrow"/></svg></a>`).join('')}</div>
      </article>`).join('')}</div>` : '<div class="detail-empty">该平台类型下暂无记录。</div>'}`;
  }

  function renderWorksCollection() {
    const pane = $('#worksPane');
    const rows = [];
    state.stars.forEach(star => star.works.forEach(work => rows.push({ star, work })));
    if (!rows.length) {
      pane.innerHTML = '<div class="detail-empty">还没有收录任何作品。<br>打开明星档案，在“编辑档案”中逐行添加代表作。</div>';
      return;
    }
    const counts = new Map();
    rows.forEach(({ work }) => counts.set(work.type, (counts.get(work.type) || 0) + 1));
    const types = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const linked = rows.filter(({ work }) => work.url).length;
    const visible = (state.workType === '全部' ? rows : rows.filter(({ work }) => work.type === state.workType))
      .slice().sort((a, b) => (parseInt(b.work.year, 10) || 0) - (parseInt(a.work.year, 10) || 0));
    pane.innerHTML = `<div class="collection-head"><div><h3>作品集合</h3><p>共 ${rows.length} 部作品，${linked} 部已附链接，按年份从新到旧排列</p></div></div>
      <div class="collection-chips">${collectionChips([['全部', '全部', rows.length], ...types.map(([type, count]) => [type, type, count])], state.workType, 'work-type')}</div>
      ${visible.length ? `<div class="work-table">${visible.map(({ star, work }) => `<div class="work-row"><time>${escapeHTML(work.year || '—')}</time><span class="work-type">${escapeHTML(work.type)}</span><div class="work-title"><span>${escapeHTML(work.title)}</span>${work.url ? `<a class="work-open" href="${escapeHTML(work.url)}" target="_blank" rel="noopener noreferrer" aria-label="打开 ${escapeHTML(work.title)} 的链接"><svg><use href="#i-arrow"/></svg></a>` : ''}</div><button class="work-star" data-open="${escapeHTML(star.id)}" type="button">${escapeHTML(star.name)} ↗</button></div>`).join('')}</div>` : '<div class="detail-empty">该类型下暂无作品记录。</div>'}`;
  }

  function renderLibrary() {
    renderLibraryTabs();
    if (state.libraryTab === 'platforms') renderPlatformCollection();
    else if (state.libraryTab === 'works') renderWorksCollection();
    else { renderFilterBar(); renderGrid(); }
  }

  function renderAll() { renderMetrics(); renderLibrary(); }

  function toast(message, isError = false) {
    const element = document.createElement('div');
    element.className = `toast${isError ? ' error' : ''}`;
    element.innerHTML = `<svg><use href="#${isError ? 'i-close' : 'i-check'}"/></svg><span>${escapeHTML(message)}</span>`;
    $('#toastRegion').append(element);
    setTimeout(() => element.remove(), 3600);
  }

  function showDialog(dialog) {
    if (!dialog.open) dialog.showModal();
  }

  function openDetail(id, tab = 'profile') {
    const star = state.stars.find(item => item.id === id);
    if (!star) return;
    state.detailId = id;
    state.detailTab = tab;
    renderDetail();
    showDialog(dialogs.detail);
  }

  function renderDetail() {
    const star = state.stars.find(item => item.id === state.detailId);
    if (!star) { dialogs.detail.close(); return; }
    const tab = state.detailTab;
    $('#detailContent').innerHTML = `<section class="detail-hero portrait-${star.color}">
      <div class="detail-top"><span>ARCHIVE NO. ${String(state.stars.indexOf(star) + 1).padStart(3, '0')} / STELLAR</span><button class="icon-button" data-action="close-detail" type="button" aria-label="关闭"><svg><use href="#i-close"/></svg></button></div>
      <div class="detail-profile">${avatarMarkup(star, 'detail-avatar')}<div class="detail-name"><p class="eyebrow">${escapeHTML(star.occupations.join(' / ') || 'PERSONAL ARCHIVE')}</p><h2>${escapeHTML(star.name)}</h2><p>${escapeHTML(star.englishName || '我的私人收藏')}</p><button class="favorite-button ${star.favorite ? 'active' : ''}" data-favorite="${escapeHTML(star.id)}" type="button" aria-label="切换特别关注" style="position:static"><svg><use href="#i-star"/></svg></button></div></div>
      <div class="detail-actions"><button class="button button-dark" data-action="edit-detail" type="button"><svg><use href="#i-edit"/></svg>编辑档案</button><button class="button button-ghost" data-action="sync-detail" type="button"><svg><use href="#i-refresh"/></svg>${star.wikidataId ? '同步资料' : '关联资料'}</button><button class="button button-ghost" data-detail-tab="search" type="button"><svg><use href="#i-search"/></svg>全网搜索</button><button class="icon-button" data-action="delete-detail" type="button" aria-label="删除档案"><svg><use href="#i-trash"/></svg></button></div>
    </section>
    <nav class="detail-tabs" aria-label="档案内容"><button class="detail-tab ${tab === 'profile' ? 'active' : ''}" data-detail-tab="profile" type="button">人物档案</button><button class="detail-tab ${tab === 'platforms' ? 'active' : ''}" data-detail-tab="platforms" type="button">活跃平台 <span>${star.platforms.length}</span></button><button class="detail-tab ${tab === 'search' ? 'active' : ''}" data-detail-tab="search" type="button">全网搜索</button><button class="detail-tab ${tab === 'sources' ? 'active' : ''}" data-detail-tab="sources" type="button">来源与记录 <span>${star.sources.length}</span></button></nav>
    <div class="detail-body">${tab === 'profile' ? profileTab(star) : tab === 'platforms' ? platformsTab(star) : tab === 'search' ? searchTab(star) : sourcesTab(star)}</div>`;
    if (tab === 'search') mountSearchPanel($('#detailContent'), { star: { id: star.id, name: star.name, englishName: star.englishName }, workIndex: null });
  }

  function profileTab(star) {
    const works = star.works.length ? `<div class="work-list">${star.works.map(work => `<div class="work-item"><time>${escapeHTML(work.year || '—')}</time><span>${escapeHTML(work.type)}</span><div class="work-name"><strong>${escapeHTML(work.title)}</strong>${work.url ? `<a class="work-open" href="${escapeHTML(work.url)}" target="_blank" rel="noopener noreferrer" aria-label="打开 ${escapeHTML(work.title)} 的作品链接"><svg><use href="#i-arrow"/></svg></a><small>${escapeHTML(urlHost(work.url))}</small>` : ''}</div></div>`).join('')}</div>` : '<div class="detail-empty">还没有代表作品。点击“编辑档案”，记下你最珍爱的那一部。</div>';
    return `<section class="detail-section"><div class="detail-section-heading"><h3>基本资料</h3><span>PUBLIC PROFILE</span></div><div class="fact-grid"><div class="fact"><span>出生日期</span><strong>${formatDate(star.birthday)}${star.birthday && ageFrom(star.birthday) ? ` · ${ageFrom(star.birthday)}` : ''}</strong></div><div class="fact"><span>出生地</span><strong>${escapeHTML(star.birthplace || '待补充')}</strong></div><div class="fact"><span>国籍 / 地区</span><strong>${escapeHTML(star.nationality || '待补充')}</strong></div><div class="fact"><span>职业</span><strong>${escapeHTML(star.occupations.join(' / ') || '待补充')}</strong></div></div></section>
      <section class="detail-section"><div class="detail-section-heading"><h3>人物简介</h3><span>INTRODUCTION</span></div><p class="detail-bio">${escapeHTML(star.bio || '暂未填写人物简介。可以通过公开百科导入，或手动补充。')}</p></section>
      <section class="detail-section"><div class="detail-section-heading"><h3>代表作品</h3><span>${star.works.length} WORKS · ${star.works.filter(work => work.url).length} LINKED</span></div>${works}</section>
      <section class="detail-section"><div class="detail-section-heading"><h3>我的私人注脚</h3><span>PRIVATE NOTES</span></div><div class="note-card"><p class="${star.note ? '' : 'note-empty'}">${escapeHTML(star.note || '还没有写下收藏理由。每一次认真喜欢，都值得留一句话。')}</p></div><div class="detail-tags">${star.tags.map(tag => `<span># ${escapeHTML(tag)}</span>`).join('')}</div></section>`;
  }

  function platformHandle(platform) {
    if (platform.handle) return platform.handle;
    try {
      const url = new URL(platform.url);
      return `${url.hostname.replace(/^www\./, '')}${url.pathname === '/' ? '' : url.pathname}`;
    } catch { return platform.url; }
  }

  function platformsTab(star) {
    if (!star.platforms.length) return '<div class="detail-empty">尚未收录公开平台。<br>编辑档案即可添加官方网站、社交账号或视频主页。</div>';
    return `<section class="detail-section"><div class="detail-section-heading"><h3>公开活跃平台</h3><span>${star.platforms.length} DESTINATIONS</span></div><div class="platform-list">${star.platforms.map(platform => `<a class="platform-link" href="${escapeHTML(platform.url)}" target="_blank" rel="noopener noreferrer"><span class="platform-icon">${escapeHTML(platformShort(platform))}</span><span><strong>${escapeHTML(platform.label)}</strong><small>${escapeHTML(platformHandle(platform))}</small></span><svg><use href="#i-arrow"/></svg></a>`).join('')}</div></section><p class="detail-disclaimer">平台链接来自公开资料或手动维护，不代表账号实时活跃状态。访问前请核对主页信息，谨防仿冒账号。</p>`;
  }

  function sourcesTab(star) {
    const sources = star.sources.length ? `<div class="source-list">${star.sources.map(source => `<a class="source-link" href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHTML(source.title)} ↗</strong><span>记录于 ${escapeHTML(source.retrievedAt || '未知')}</span><p>${escapeHTML(source.url)}</p></a>`).join('')}</div>` : '<div class="detail-empty">这是一份私人档案，尚未关联公开资料来源。</div>';
    return `<section class="detail-section"><div class="detail-section-heading"><h3>公开资料来源</h3><span>SOURCE TRACEABILITY</span></div>${sources}</section><section class="detail-section"><div class="fact-grid"><div class="fact"><span>首次收藏</span><strong>${shortDate(star.addedAt) || '未知'}</strong></div><div class="fact"><span>最近更新</span><strong>${shortDate(star.updatedAt) || '未知'}</strong></div><div class="fact"><span>Wikidata ID</span><strong>${escapeHTML(star.wikidataId || '未关联')}</strong></div><div class="fact"><span>档案完整度</span><strong>${completeness(star)}%</strong></div></div></section><p class="detail-disclaimer">公开资料用于个人整理，准确性与时效性请以原始来源为准。同步公开资料时，私人笔记、代表作品与收藏标签不会被自动改写。</p>`;
  }

  function renderPlatformFields(star = null) {
    $('#platformFields').innerHTML = Object.entries(platformCatalog).map(([type, item]) => {
      const current = star?.platforms.find(platform => platform.type === type);
      return `<label class="platform-field"><span>${escapeHTML(item.label)}</span><input type="url" data-platform="${type}" value="${escapeHTML(current?.url || '')}" placeholder="${escapeHTML(item.placeholder)}"></label>`;
    }).join('');
  }

  function openEditor(id = null) {
    if (dialogs.detail.open) dialogs.detail.close();
    if (dialogs.import.open) dialogs.import.close();
    const star = id ? state.stars.find(item => item.id === id) : null;
    $('#editForm').reset();
    $('#editId').value = star?.id || '';
    $('#editTitle').textContent = star ? `编辑 ${star.name} 的档案` : '建立明星档案';
    $('#editEyebrow').textContent = star ? 'EDIT ARCHIVE' : 'NEW ARCHIVE';
    $('#fieldName').value = star?.name || '';
    $('#fieldEnglishName').value = star?.englishName || '';
    $('#fieldBirthday').value = star?.birthday || '';
    $('#fieldBirthplace').value = star?.birthplace || '';
    $('#fieldNationality').value = star?.nationality || '';
    $('#fieldOccupations').value = star?.occupations.join('、') || '';
    $('#fieldAvatar').value = star?.avatar || '';
    $('#fieldBio').value = star?.bio || '';
    workDrafts = (star?.works || []).map(work => ({ ...work }));
    renderWorkRows();
    $('#bulkWorkPanel').hidden = true;
    $('#bulkWorksInput').value = '';
    $('#fieldTags').value = star?.tags.join('、') || '';
    $('#fieldNote').value = star?.note || '';
    $('#fieldFavorite').checked = star?.favorite || false;
    renderPlatformFields(star);
    showDialog(dialogs.edit);
    setTimeout(() => $('#fieldName').focus(), 80);
  }

  function splitList(value) { return value.split(/[,，、\n]/).map(item => item.trim()).filter(Boolean); }

  function extractUrl(value) {
    const match = String(value || '').match(/https?:\/\/[^\s<>"']+/i);
    return match ? cleanUrl(match[0].replace(/[，。；;]+$/, '')) : '';
  }

  function parseWorks(value) {
    return value.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const parts = line.split('|').map(part => part.trim());
      if (parts.length === 1) return { year: '', type: '作品', title: parts[0], url: '' };
      if (parts.length === 2) {
        const url = cleanUrl(parts[1]);
        return url ? { year: '', type: '作品', title: parts[0], url } : { year: '', type: parts[0] || '作品', title: parts[1], url: '' };
      }
      const url = cleanUrl(parts.at(-1));
      const title = parts.slice(2, url ? -1 : parts.length).join(' | ').trim();
      return { year: parts[0], type: parts[1] || '作品', title, url };
    }).filter(work => work.title).slice(0, 100);
  }

  function renderWorkRows() {
    const container = $('#workRows');
    if (!workDrafts.length) {
      container.innerHTML = '<div class="work-rows-empty">暂无作品。点击“添加作品”逐行录入，或使用“批量粘贴”。</div>';
      return;
    }
    container.innerHTML = workDrafts.map((work, index) => `<div class="work-editor-row" data-work-row="${index}"><span class="work-row-index">${String(index + 1).padStart(2, '0')}</span><div class="work-row-fields"><input data-work-year value="${escapeHTML(work.year || '')}" maxlength="20" placeholder="年份" aria-label="作品年份"><input data-work-type value="${escapeHTML(work.type || '')}" maxlength="50" placeholder="类型" aria-label="作品类型"><input data-work-title value="${escapeHTML(work.title || '')}" maxlength="200" placeholder="作品名称" aria-label="作品名称"><input data-work-url type="url" value="${escapeHTML(work.url || '')}" placeholder="作品链接 https://…" aria-label="作品链接"></div><div class="work-row-actions"><button class="text-button" data-work-search="${index}" type="button">搜索填入</button><button class="text-button" data-work-paste="${index}" type="button">粘贴链接</button><button class="icon-button" data-work-remove="${index}" type="button" aria-label="删除这部作品"><svg><use href="#i-trash"/></svg></button></div></div>`).join('');
  }

  function syncWorkDrafts() {
    workDrafts = $$('[data-work-row]', $('#workRows')).map(row => ({
      year: $('[data-work-year]', row).value,
      type: $('[data-work-type]', row).value,
      title: $('[data-work-title]', row).value,
      url: $('[data-work-url]', row).value
    }));
  }

  function addWorkRow() {
    syncWorkDrafts();
    workDrafts.push({ year: '', type: '', title: '', url: '' });
    renderWorkRows();
    const rows = $$('[data-work-row]', $('#workRows'));
    $('[data-work-title]', rows.at(-1)).focus();
  }

  function removeWorkRow(index) {
    syncWorkDrafts();
    workDrafts.splice(index, 1);
    renderWorkRows();
  }

  function appendBulkWorks() {
    const works = parseWorks($('#bulkWorksInput').value);
    if (!works.length) { toast('没有识别到有效作品，请检查粘贴格式', true); return; }
    syncWorkDrafts();
    workDrafts = [...workDrafts, ...works].slice(0, 100);
    renderWorkRows();
    $('#bulkWorksInput').value = '';
    $('#bulkWorkPanel').hidden = true;
    toast(`已追加 ${works.length} 部作品，保存档案后生效`);
  }

  async function readClipboardUrl() {
    try {
      if (!navigator.clipboard?.readText) throw new Error('clipboard unavailable');
      const url = extractUrl(await navigator.clipboard.readText());
      if (!url) { toast('剪贴板中没有找到有效的 http(s) 链接', true); return ''; }
      return url;
    } catch {
      toast('浏览器未允许读取剪贴板，请手动粘贴链接', true);
      return '';
    }
  }

  async function pasteWorkUrl(index) {
    const url = await readClipboardUrl();
    if (!url) return;
    syncWorkDrafts();
    if (!workDrafts[index]) return;
    workDrafts[index].url = url;
    renderWorkRows();
    toast('作品链接已粘贴，保存档案后生效');
  }

  function saveEditor(event) {
    event.preventDefault();
    const id = $('#editId').value;
    const existing = state.stars.find(star => star.id === id);
    const name = $('#fieldName').value.trim();
    if (!name) return;
    const platforms = $$('[data-platform]', $('#platformFields')).map(input => {
      const url = cleanUrl(input.value);
      if (!url) return null;
      const type = input.dataset.platform;
      return { type, label: platformCatalog[type].label, url, handle: existing?.platforms.find(item => item.type === type && item.url === url)?.handle || '' };
    }).filter(Boolean);
    syncWorkDrafts();
    const works = workDrafts.map(work => ({
      year: text(work.year, 20), type: text(work.type, 50) || '作品', title: text(work.title, 200), url: cleanUrl(work.url)
    })).filter(work => work.title).slice(0, 100);
    const star = {
      ...(existing || {}),
      id: existing?.id || makeId(name), name,
      englishName: $('#fieldEnglishName').value.trim(),
      birthday: $('#fieldBirthday').value,
      birthplace: $('#fieldBirthplace').value.trim(),
      nationality: $('#fieldNationality').value.trim(),
      occupations: splitList($('#fieldOccupations').value),
      avatar: cleanUrl($('#fieldAvatar').value),
      color: existing?.color || colors[state.stars.length % colors.length],
      bio: $('#fieldBio').value.trim(), platforms,
      works,
      tags: splitList($('#fieldTags').value),
      note: $('#fieldNote').value.trim(),
      favorite: $('#fieldFavorite').checked,
      wikidataId: existing?.wikidataId || '', sources: existing?.sources || [],
      addedAt: existing?.addedAt || now(), updatedAt: now()
    };
    if (existing) state.stars[state.stars.indexOf(existing)] = star;
    else state.stars.unshift(star);
    persist();
    dialogs.edit.close();
    renderAll();
    toast(existing ? '档案修改已保存' : `已把 ${name} 收进你的宇宙`);
    openDetail(star.id);
  }

  function deleteCurrent() {
    const star = state.stars.find(item => item.id === state.detailId);
    if (!star || !confirm(`确定删除“${star.name}”的整份档案吗？\n此操作可通过事先导出的 JSON 备份恢复。`)) return;
    state.stars = state.stars.filter(item => item.id !== star.id);
    persist();
    dialogs.detail.close();
    state.detailId = null;
    renderAll();
    toast('档案已删除');
  }

  function normalizeCustomEngine(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = text(raw.name, 30);
    const template = text(raw.template, 500);
    if (!name || !template.includes('{query}') || !cleanUrl(template.replaceAll('{query}', 'test'))) return null;
    let id = text(raw.id, 100) || `custom-${makeId(name)}`;
    if (SEARCH_ENGINES.some(engine => engine.id === id)) id = `custom-${makeId(name)}`;
    return { id, name, group: '自定义', template, custom: true };
  }

  function loadSearchPrefs() {
    const fallback = { selectedEngineIds: ['baidu', 'bing', 'google'], template: 'general', customEngines: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(SEARCH_PREFS_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return fallback;
      const customEngines = (Array.isArray(raw.customEngines) ? raw.customEngines : []).map(normalizeCustomEngine).filter(Boolean).slice(0, 20);
      const validIds = new Set([...SEARCH_ENGINES.map(engine => engine.id), ...customEngines.map(engine => engine.id)]);
      const selectedEngineIds = Array.isArray(raw.selectedEngineIds) ? [...new Set(raw.selectedEngineIds.filter(id => validIds.has(id)))] : fallback.selectedEngineIds;
      return {
        selectedEngineIds,
        template: SEARCH_TEMPLATES.some(template => template.id === raw.template) ? raw.template : 'general',
        customEngines
      };
    } catch { return fallback; }
  }

  function persistSearchPrefs() {
    try { localStorage.setItem(SEARCH_PREFS_KEY, JSON.stringify(searchPrefs)); }
    catch { toast('搜索偏好未能保存在浏览器中', true); }
  }

  function allSearchEngines() { return [...SEARCH_ENGINES, ...searchPrefs.customEngines]; }

  function searchNames(star) {
    return [...new Set([star.name, ...(star.englishName || '').split('/').map(item => item.trim())].filter(Boolean))];
  }

  function panelEl(panel, selector) { return panel.querySelector(selector); }
  function panelTemplate(panel) { return panel.dataset.template || 'general'; }

  function renderPanelTemplates(panel) {
    panelEl(panel, '[data-search-templates]').innerHTML = SEARCH_TEMPLATES.map(template => `<button class="chip ${panelTemplate(panel) === template.id ? 'active' : ''}" data-search-template="${template.id}" type="button">${escapeHTML(template.label)}</button>`).join('');
  }

  function updatePanelCount(panel) {
    const target = panelEl(panel, '[data-search-count]');
    if (target) target.textContent = `已选 ${panel.querySelectorAll('[data-engine-id]:checked').length} 个引擎`;
  }

  function renderPanelEngines(panel) {
    panelEl(panel, '[data-search-engines]').innerHTML = allSearchEngines().map(engine => {
      const example = cleanUrl(engine.template.replaceAll('{query}', 'star'));
      return `<div class="engine-card"><label><input type="checkbox" data-engine-id="${escapeHTML(engine.id)}" ${searchPrefs.selectedEngineIds.includes(engine.id) ? 'checked' : ''}><span><strong>${escapeHTML(engine.name)}</strong><small>${escapeHTML(engine.group)} · ${escapeHTML(urlHost(example))}</small></span></label>${engine.custom ? `<button class="icon-button" data-delete-engine="${escapeHTML(engine.id)}" type="button" aria-label="删除自定义引擎 ${escapeHTML(engine.name)}"><svg><use href="#i-trash"/></svg></button>` : ''}</div>`;
    }).join('');
    updatePanelCount(panel);
  }

  function panelBase(panel, ctx) {
    const select = panelEl(panel, '[data-search-name]');
    const base = select?.value || ctx.star.name;
    if (ctx.workIndex === null || ctx.workIndex === undefined) return base;
    return [base, ctx.workTitle, ctx.workYear].filter(Boolean).join(' ');
  }

  function updatePanelQuery(panel, ctx) {
    const template = SEARCH_TEMPLATES.find(item => item.id === panelTemplate(panel)) || SEARCH_TEMPLATES[0];
    panelEl(panel, '[data-search-query]').value = [panelBase(panel, ctx), template.suffix].filter(Boolean).join(' ');
    clearPanelResults(panel);
  }

  function clearPanelResults(panel) {
    const results = panelEl(panel, '[data-search-results]');
    if (results) results.innerHTML = '<p class="search-links-empty">点击上方按钮后，这里会保留本次全部搜索入口，可逐个打开或复制链接。</p>';
  }

  function collectSearchLinks(panel, ctx) {
    const query = panelEl(panel, '[data-search-query]').value.trim();
    if (!query) return [];
    const selected = new Set([...panel.querySelectorAll('[data-engine-id]:checked')].map(input => input.dataset.engineId));
    return allSearchEngines().filter(engine => selected.has(engine.id)).map(engine => ({
      name: engine.name,
      url: cleanUrl(engine.template.replaceAll('{query}', encodeURIComponent(query)))
    })).filter(link => link.url);
  }

  function renderPanelResults(panel, links, blocked = 0) {
    const results = panelEl(panel, '[data-search-results]');
    if (!results) return;
    if (!links.length) { clearPanelResults(panel); return; }
    const notice = blocked ? `<p class="search-blocked-note">浏览器拦截了 ${blocked} 个标签页：同一个按钮通常只放行 1 个。点击地址栏右侧的弹窗拦截图标，允许本站打开多个窗口后重试，或直接点击下面已生成的链接。</p>` : '';
    results.innerHTML = `${notice}<div class="search-results-heading"><strong>本次搜索入口</strong><span>${links.length} 个</span></div><div class="search-generated-links">${links.map(link => `<a href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer"><span><strong>${escapeHTML(link.name)}</strong><small>${escapeHTML(urlHost(link.url))}</small></span><svg><use href="#i-arrow"/></svg></a>`).join('')}</div>`;
  }

  function runPanelSearch(panel, ctx) {
    const links = collectSearchLinks(panel, ctx);
    if (!links.length) { toast('请先填写关键词，并至少选择一个搜索引擎', true); return; }
    let blocked = 0;
    links.forEach(link => {
      let win = null;
      try { win = window.open(link.url, '_blank'); } catch { win = null; }
      if (win) { try { win.opener = null; } catch { /* ignore */ } }
      else blocked += 1;
    });
    renderPanelResults(panel, links, blocked);
    if (!blocked) toast(`已在 ${links.length} 个搜索引擎中打开`);
    else if (blocked === links.length) toast('浏览器拦截了全部标签页，请允许本站弹出窗口后重试', true);
    else toast(`已打开 ${links.length - blocked} 个，${blocked} 个被浏览器拦截`, true);
  }

  async function copyPanelLinks(panel, ctx) {
    const links = collectSearchLinks(panel, ctx);
    if (!links.length) { toast('请先填写关键词并选择搜索引擎', true); return; }
    try {
      await navigator.clipboard.writeText(links.map(link => `${link.name}\t${link.url}`).join('\n'));
      toast(`已复制 ${links.length} 条搜索链接`);
    } catch { toast('复制失败，请在结果列表中逐个打开', true); }
  }

  function searchPanelMarkup(ctx, isWork) {
    const names = isWork ? [] : searchNames(ctx.star);
    return `<div class="search-panel" data-search-panel data-template="${escapeHTML(isWork ? 'general' : searchPrefs.template)}">
      <div class="search-action-bar">
        <div class="search-run-row">
          <label class="search-query-box"><svg><use href="#i-search"/></svg><input data-search-query maxlength="300" placeholder="明星名 + 关键词" aria-label="搜索关键词"></label>
          <button class="button button-accent search-run-button" data-search-run type="button"><svg><use href="#i-search"/></svg><span>一次打开全部</span></button>
        </div>
        <div class="search-helper-row"><span data-search-count></span>${isWork ? '' : `<label class="search-name-select"><span>使用姓名</span><select data-search-name>${names.map(name => `<option>${escapeHTML(name)}</option>`).join('')}</select></label>`}<button class="text-button" data-search-copy type="button">复制全部链接</button></div>
      </div>
      <div class="search-template-chips" data-search-templates></div>
      <div class="search-section-heading"><h3>搜索引擎</h3><span>设置对所有档案共用</span></div>
      <div class="engine-grid" data-search-engines></div>
      <details class="custom-engine-details"><summary>添加自定义搜索引擎 <span>所有档案共用 · 使用 {query} 占位符</span></summary><form data-search-custom><label class="field"><span>引擎名称</span><input name="engineName" required maxlength="30" placeholder="例如：知乎"></label><label class="field"><span>搜索 URL 模板</span><input name="engineTemplate" required maxlength="500" placeholder="https://example.com/search?q={query}"></label><button class="button button-ghost button-small" type="submit"><svg><use href="#i-plus"/></svg>添加引擎</button></form></details>
      ${isWork ? `<div class="work-return-panel"><strong>找到作品页面后，把链接回填到这部作品</strong><div><label><input data-work-return-url type="url" placeholder="粘贴作品详情页 URL"></label><button class="button button-ghost button-small" data-paste-work type="button">读取剪贴板</button><button class="button button-dark button-small" data-fill-work type="button">填入作品</button></div></div>` : ''}
      <div class="search-link-results" data-search-results aria-live="polite"></div>
      <p class="detail-disclaimer">只生成搜索链接，不抓取搜索引擎结果，也不写入档案。勾选的引擎、关键词模板与自定义引擎属于全站公共设置，所有档案共用。</p>
    </div>`;
  }

  function mountSearchPanel(root, ctx, isWork = false) {
    const panel = root.querySelector('[data-search-panel]');
    if (!panel) return;
    renderPanelTemplates(panel);
    renderPanelEngines(panel);
    updatePanelQuery(panel, ctx);
    const query = panelEl(panel, '[data-search-query]');
    query.addEventListener('input', () => clearPanelResults(panel));
    query.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      runPanelSearch(panel, ctx);
    });
    panelEl(panel, '[data-search-name]')?.addEventListener('change', () => updatePanelQuery(panel, ctx));
    panel.addEventListener('click', event => {
      const template = event.target.closest('[data-search-template]');
      if (template) {
        panel.dataset.template = template.dataset.searchTemplate;
        if (!isWork) { searchPrefs.template = template.dataset.searchTemplate; persistSearchPrefs(); }
        renderPanelTemplates(panel);
        updatePanelQuery(panel, ctx);
        return;
      }
      const remove = event.target.closest('[data-delete-engine]');
      if (remove) { deleteCustomEngine(remove.dataset.deleteEngine, panel); return; }
      if (event.target.closest('[data-search-run]')) runPanelSearch(panel, ctx);
      if (event.target.closest('[data-search-copy]')) copyPanelLinks(panel, ctx);
      if (event.target.closest('[data-fill-work]')) fillWorkLink(panel, ctx);
      if (event.target.closest('[data-paste-work]')) pasteWorkLink(panel);
    });
    panel.addEventListener('change', event => {
      if (!event.target.matches('[data-engine-id]')) return;
      searchPrefs.selectedEngineIds = [...panel.querySelectorAll('[data-engine-id]:checked')].map(input => input.dataset.engineId);
      persistSearchPrefs();
      updatePanelCount(panel);
      clearPanelResults(panel);
    });
    panel.addEventListener('submit', event => {
      if (!event.target.matches('[data-search-custom]')) return;
      event.preventDefault();
      addCustomEngine(event.target, panel);
    });
  }

  function searchTab(star) {
    return `<section class="detail-section"><div class="detail-section-heading"><h3>聚合搜索</h3><span>PUBLIC SEARCH LINKS</span></div>${searchPanelMarkup({ star, workIndex: null }, false)}</section>`;
  }

  function openWorkSearch(index) {
    syncWorkDrafts();
    const work = workDrafts[index];
    const name = $('#fieldName').value.trim();
    if (!name || !work?.title.trim()) { toast('请先填写明星姓名和作品名称', true); return; }
    const ctx = { star: { id: $('#editId').value, name, englishName: $('#fieldEnglishName').value.trim() }, workIndex: index, workTitle: work.title.trim(), workYear: work.year.trim() };
    $('#searchModalMount').innerHTML = searchPanelMarkup(ctx, true);
    mountSearchPanel($('#searchModalMount'), ctx, true);
    const urlInput = $('#searchModalMount [data-work-return-url]');
    if (urlInput) urlInput.value = work.url || '';
    showDialog(dialogs.search);
  }

  function fillWorkLink(panel, ctx) {
    const url = cleanUrl(panelEl(panel, '[data-work-return-url]')?.value || '');
    if (!url) { toast('请粘贴有效的作品详情页 URL', true); return; }
    syncWorkDrafts();
    if (!workDrafts[ctx.workIndex]) return;
    workDrafts[ctx.workIndex].url = url;
    renderWorkRows();
    dialogs.search.close();
    toast('作品链接已回填，保存档案后生效');
  }

  async function pasteWorkLink(panel) {
    const url = await readClipboardUrl();
    if (!url) return;
    const input = panelEl(panel, '[data-work-return-url]');
    if (input) input.value = url;
  }

  function addCustomEngine(form, panel) {
    const engine = normalizeCustomEngine({ id: `custom-${makeId(form.engineName.value)}`, name: form.engineName.value, template: form.engineTemplate.value });
    if (!engine) { toast('请输入名称和包含 {query} 的有效 http(s) URL 模板', true); return; }
    if (allSearchEngines().some(item => item.name.toLocaleLowerCase() === engine.name.toLocaleLowerCase())) { toast('已经存在同名搜索引擎', true); return; }
    searchPrefs.customEngines.push(engine);
    searchPrefs.selectedEngineIds = [...new Set([...searchPrefs.selectedEngineIds, engine.id])];
    persistSearchPrefs();
    form.reset();
    renderPanelEngines(panel);
    clearPanelResults(panel);
    const details = form.closest('details');
    if (details) details.open = false;
    toast(`已添加 ${engine.name}，所有档案共用`);
  }

  function deleteCustomEngine(id, panel) {
    const engine = searchPrefs.customEngines.find(item => item.id === id);
    if (!engine) return;
    searchPrefs.customEngines = searchPrefs.customEngines.filter(item => item.id !== id);
    searchPrefs.selectedEngineIds = searchPrefs.selectedEngineIds.filter(item => item !== id);
    persistSearchPrefs();
    renderPanelEngines(panel);
    clearPanelResults(panel);
    toast(`已移除 ${engine.name}`);
  }

  function refreshDataPanel() {
    const data = exportData();
    const json = JSON.stringify(data, null, 2);
    $('#jsonEditor').value = json;
    $('#dataSize').textContent = `${(new Blob([json]).size / 1024).toFixed(1)} KB`;
    $('#dataSummary').textContent = `${state.stars.length} 份档案 · ${state.stars.reduce((sum, star) => sum + star.sources.length, 0)} 条来源`;
  }

  function openDataPanel() { refreshDataPanel(); showDialog(dialogs.data); }

  function downloadData() {
    const json = JSON.stringify(exportData(), null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stellar-archive-${today()}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('JSON 档案文件已导出');
  }

  function applyJsonText(json, successMessage) {
    try {
      const data = normalizeData(JSON.parse(json));
      state.stars = data.stars;
      persist();
      renderAll();
      refreshDataPanel();
      toast(successMessage);
      return true;
    } catch (error) {
      toast(`JSON 未保存：${error.message}`, true);
      return false;
    }
  }

  async function copyData() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportData(), null, 2));
      toast('全部档案数据已复制');
    } catch {
      $('#jsonEditor').select();
      const copied = document.execCommand('copy');
      toast(copied ? '全部档案数据已复制' : '复制失败，请在编辑器中手动复制', !copied);
    }
  }

  function resetData() {
    if (!seedSnapshot || !confirm('恢复示例会替换当前浏览器中的全部档案。确定继续吗？\n建议先导出 JSON 备份。')) return;
    state.stars = JSON.parse(JSON.stringify(seedSnapshot.stars));
    persist(); renderAll(); refreshDataPanel();
    toast('已恢复初始示例档案');
  }

  function openImport(query = '') {
    if (dialogs.detail.open) dialogs.detail.close();
    pendingImport = null;
    $('#importQuery').value = query;
    $('#importResults').innerHTML = `<div class="import-welcome"><span>✦</span><h3>${query ? '准备搜索公开条目' : '先找到正确的公开条目'}</h3><p>支持中英文姓名搜索。选择条目后会生成资料预览，<br>确认无误再加入你的收藏。</p><div><span>生日与出生地</span><span>人物简介</span><span>公开社交账号</span></div></div>`;
    showDialog(dialogs.import);
    setTimeout(() => $('#importQuery').focus(), 80);
  }

  async function fetchJSON(url, timeout = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { signal: controller.signal, headers: { 'Accept': 'application/json' } });
      if (!response.ok) throw new Error(`公开资料服务返回 ${response.status}`);
      return await response.json();
    } finally { clearTimeout(timer); }
  }

  function wikidataApi(params) {
    const url = new URL('https://www.wikidata.org/w/api.php');
    Object.entries({ format: 'json', origin: '*', ...params }).forEach(([key, value]) => url.searchParams.set(key, value));
    return url.href;
  }

  function importLoading(message) {
    $('#importResults').innerHTML = `<div class="loading-state"><div><div class="loading-spinner"></div>${escapeHTML(message)}</div></div>`;
  }

  function importError(error) {
    const message = error.name === 'AbortError' ? '连接公共百科超时，请稍后重试。' : '暂时无法连接公共百科，请检查网络或稍后再试。';
    $('#importResults').innerHTML = `<div class="error-state"><strong>公开资料暂时没有回应</strong><p>${escapeHTML(message)}<br>你仍可以手动建立档案，之后再关联公开资料。</p><button class="button button-ghost" data-action="import-retry" type="button"><svg><use href="#i-refresh"/></svg>重新搜索</button></div>`;
  }

  async function searchWikidata(event) {
    event?.preventDefault();
    const query = $('#importQuery').value.trim();
    if (!query) return;
    const request = ++importRequest;
    importLoading('正在搜索 Wikidata 公开条目…');
    try {
      const data = await fetchJSON(wikidataApi({ action: 'wbsearchentities', search: query, language: 'zh', uselang: 'zh', type: 'item', limit: 8 }));
      if (request !== importRequest) return;
      lastSearchResults = Array.isArray(data.search) ? data.search.filter(item => /^Q\d+$/.test(item.id)) : [];
      renderSearchResults(query);
    } catch (error) { if (request === importRequest) importError(error); }
  }

  function renderSearchResults(query = $('#importQuery').value.trim()) {
    if (!lastSearchResults.length) {
      $('#importResults').innerHTML = `<div class="error-state"><strong>没有找到“${escapeHTML(query)}”的公开条目</strong><p>试试外文名、全名或其他常用译名。</p></div>`;
      return;
    }
    $('#importResults').innerHTML = lastSearchResults.map((item, index) => `<button class="search-result" data-entity="${escapeHTML(item.id)}" type="button"><span class="search-result-index">${String(index + 1).padStart(2, '0')}</span><span><strong>${escapeHTML(item.label || item.id)}</strong><p>${escapeHTML(item.description || '暂无条目描述')}</p></span><span class="search-result-meta"><small>${escapeHTML(item.id)}</small><svg><use href="#i-arrow"/></svg></span></button>`).join('');
  }

  function entityValues(entity, property) {
    return (entity.claims?.[property] || []).map(claim => claim.mainsnak?.datavalue?.value).filter(value => value !== undefined);
  }

  function localizedLabel(entity) {
    return entity?.labels?.zh?.value || entity?.labels?.en?.value || '';
  }

  function wikidataDate(entity, property) {
    const claim = (entity.claims?.[property] || [])[0]?.mainsnak?.datavalue?.value;
    if (!claim?.time || claim.precision < 9) return '';
    const match = claim.time.match(/^\+(\d{4})-(\d{2})-(\d{2})T/);
    return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
  }

  async function loadEntity(qid) {
    if (!/^Q\d+$/.test(qid)) return;
    const request = ++importRequest;
    importLoading(`正在整理 ${qid} 的公开资料…`);
    try {
      const data = await fetchJSON(wikidataApi({ action: 'wbgetentities', ids: qid, props: 'claims|sitelinks|labels|descriptions', languages: 'zh|en' }));
      const entity = data.entities?.[qid];
      if (!entity || entity.missing !== undefined) throw new Error('公开条目不存在');
      const referenceIds = [...new Set(['P19', 'P27', 'P106'].flatMap(property => entityValues(entity, property).filter(value => value.id && /^Q\d+$/.test(value.id)).map(value => value.id)))].slice(0, 30);
      let labelEntities = {};
      if (referenceIds.length) {
        const labelsData = await fetchJSON(wikidataApi({ action: 'wbgetentities', ids: referenceIds.join('|'), props: 'labels', languages: 'zh|en' }));
        labelEntities = labelsData.entities || {};
      }
      const sitelink = entity.sitelinks?.zhwiki || entity.sitelinks?.enwiki;
      const language = entity.sitelinks?.zhwiki ? 'zh' : entity.sitelinks?.enwiki ? 'en' : '';
      let summary = null;
      if (sitelink) {
        try { summary = await fetchJSON(`https://${language}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(sitelink.title.replace(/ /g, '_'))}`, 12000); } catch { summary = null; }
      }
      if (request !== importRequest) return;
      pendingImport = buildImportedStar(qid, entity, labelEntities, summary, sitelink, language);
      renderImportPreview();
    } catch (error) { if (request === importRequest) importError(error); }
  }

  function usernamePlatform(type, value, baseUrl) {
    const username = text(value, 200).replace(/^@/, '');
    if (!username) return null;
    return { type, label: platformCatalog[type].label, url: `${baseUrl}${encodeURIComponent(username)}`, handle: `@${username}` };
  }

  function buildImportedStar(qid, entity, labels, summary, sitelink, language) {
    const labelFor = property => entityValues(entity, property).map(value => localizedLabel(labels[value.id])).filter(Boolean);
    const occupations = labelFor('P106').slice(0, 6);
    const birthplace = labelFor('P19')[0] || '';
    const nationality = labelFor('P27').slice(0, 2).join(' / ');
    const imageFile = entityValues(entity, 'P18')[0];
    const avatar = cleanUrl(summary?.thumbnail?.source) || (imageFile ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(String(imageFile).replace(/ /g, '_'))}?width=1000` : '');
    const platforms = [];
    const official = cleanUrl(entityValues(entity, 'P856')[0]);
    if (official) platforms.push({ type: 'website', label: '官方网站', url: official, handle: '' });
    const mappings = [
      ['P2002', 'x', 'https://x.com/'], ['P2003', 'instagram', 'https://www.instagram.com/'],
      ['P2013', 'facebook', 'https://www.facebook.com/'], ['P7085', 'tiktok', 'https://www.tiktok.com/@'],
      ['P3579', 'weibo', 'https://weibo.com/u/']
    ];
    mappings.forEach(([property, type, base]) => {
      const platform = usernamePlatform(type, entityValues(entity, property)[0], base);
      if (platform) platforms.push(platform);
    });
    const youtube = text(entityValues(entity, 'P2397')[0], 200);
    if (youtube) platforms.push({ type: 'youtube', label: 'YouTube', url: `https://www.youtube.com/channel/${encodeURIComponent(youtube)}`, handle: '' });
    const sources = [{ type: 'wikidata', title: 'Wikidata', url: `https://www.wikidata.org/wiki/${qid}`, retrievedAt: today() }];
    if (sitelink) sources.push({ type: 'wikipedia', title: language === 'zh' ? '中文维基百科' : 'Wikipedia', url: cleanUrl(summary?.content_urls?.desktop?.page) || `https://${language}.wikipedia.org/wiki/${encodeURIComponent(sitelink.title.replace(/ /g, '_'))}`, retrievedAt: today() });
    const chineseName = localizedLabel(entity) || text(summary?.title, 100);
    const englishName = entity.labels?.en?.value || '';
    return normalizeStar({
      id: makeId(chineseName), name: chineseName, englishName: englishName === chineseName ? '' : englishName,
      birthday: wikidataDate(entity, 'P569'), birthplace, nationality, occupations, avatar,
      color: colors[state.stars.length % colors.length], bio: text(summary?.extract || entity.descriptions?.zh?.value || entity.descriptions?.en?.value, 1800),
      works: [], platforms, tags: [], note: '', favorite: false, wikidataId: qid, sources,
      addedAt: now(), updatedAt: now()
    }, state.stars.length);
  }

  function mergePlatforms(existing, imported) {
    const result = [...existing];
    imported.forEach(platform => {
      const index = result.findIndex(item => item.type === platform.type);
      if (index === -1) result.push(platform);
      else if (!result[index].url) result[index] = platform;
      else if (!result[index].handle && platform.handle) result[index].handle = platform.handle;
    });
    return result;
  }

  function renderImportPreview() {
    const star = pendingImport;
    if (!star) return;
    const existing = state.stars.find(item => (item.wikidataId && item.wikidataId === star.wikidataId) || item.name.toLocaleLowerCase() === star.name.toLocaleLowerCase());
    $('#importResults').innerHTML = `<div class="import-preview"><div class="preview-heading">${avatarMarkup(star, 'preview-avatar')}<div><h3>${escapeHTML(star.name)}</h3><p>${escapeHTML(star.englishName || star.wikidataId)}<br>${escapeHTML(star.occupations.join(' / ') || '公开人物条目')}</p></div></div><div class="preview-grid"><div class="preview-field"><span>出生日期</span><strong>${formatDate(star.birthday)}</strong></div><div class="preview-field"><span>出生地</span><strong>${escapeHTML(star.birthplace || '待补充')}</strong></div><div class="preview-field"><span>国籍 / 地区</span><strong>${escapeHTML(star.nationality || '待补充')}</strong></div><div class="preview-field"><span>公开平台</span><strong>${star.platforms.length ? star.platforms.map(item => item.label).join(' / ') : '未读取到公开账号'}</strong></div></div><div class="preview-field"><span>人物简介</span><div class="preview-bio">${escapeHTML(star.bio || '公开条目暂无简介')}</div></div>${existing ? '<div class="merge-note">将更新姓名、生日、职业、简介与来源等公开字段；你的私人笔记、标签、代表作品、特别关注状态及已有平台链接会保留。</div>' : '<div class="merge-note">导入后可继续补充代表作品、收藏标签、私人笔记与更多活跃平台。</div>'}<div class="preview-actions"><button class="button button-ghost" data-action="back-results" type="button">返回结果</button><button class="button button-dark" data-action="confirm-import" type="button"><svg><use href="#i-check"/></svg>${existing ? '更新这份公开档案' : '确认加入我的收藏'}</button></div></div>`;
  }

  function confirmImport() {
    if (!pendingImport) return;
    const imported = pendingImport;
    const existing = state.stars.find(item => (item.wikidataId && item.wikidataId === imported.wikidataId) || item.name.toLocaleLowerCase() === imported.name.toLocaleLowerCase());
    let id;
    if (existing) {
      const merged = {
        ...existing,
        name: imported.name || existing.name, englishName: imported.englishName || existing.englishName,
        birthday: imported.birthday || existing.birthday, birthplace: imported.birthplace || existing.birthplace,
        nationality: imported.nationality || existing.nationality,
        occupations: imported.occupations.length ? imported.occupations : existing.occupations,
        avatar: imported.avatar || existing.avatar, bio: imported.bio || existing.bio,
        wikidataId: imported.wikidataId, platforms: mergePlatforms(existing.platforms, imported.platforms),
        sources: [...imported.sources, ...existing.sources.filter(old => !imported.sources.some(item => item.url === old.url))],
        updatedAt: now()
      };
      state.stars[state.stars.indexOf(existing)] = merged;
      id = existing.id;
    } else {
      state.stars.unshift(imported);
      id = imported.id;
    }
    persist(); renderAll(); dialogs.import.close();
    toast(existing ? '公开资料已更新，私人内容已保留' : '公开档案已加入收藏');
    pendingImport = null;
    openDetail(id, 'sources');
  }

  function syncCurrentDetail() {
    const star = state.stars.find(item => item.id === state.detailId);
    if (!star) return;
    openImport(star.name);
    if (star.wikidataId) loadEntity(star.wikidataId);
  }

  function bindEvents() {
    $('#addStar').addEventListener('click', () => openImport());
    $('#manualFromHero').addEventListener('click', () => openEditor());
    $('#importFromHero').addEventListener('click', () => openImport());
    $('#emptyAdd').addEventListener('click', () => openEditor());
    $('#openData').addEventListener('click', openDataPanel);
    $('#libraryTabs').addEventListener('click', event => {
      const button = event.target.closest('[data-library-tab]');
      if (!button) return;
      state.libraryTab = button.dataset.libraryTab;
      renderLibrary();
    });
    $('#filterBar').addEventListener('click', event => {
      const profession = event.target.closest('[data-profession]');
      const favorite = event.target.closest('[data-favorite]');
      const region = event.target.closest('[data-region]');
      const age = event.target.closest('[data-age]');
      const clear = event.target.closest('[data-clear-filters]');
      if (!profession && !favorite && !region && !age && !clear) return;
      if (clear) {
        state.profession = '全部'; state.onlyFavorite = false; state.nationality = '全部'; state.ageBand = 'all'; state.query = '';
        $('#searchInput').value = '';
      } else if (profession) { state.profession = profession.dataset.profession; state.onlyFavorite = false; }
      else if (favorite) { state.onlyFavorite = true; state.profession = '全部'; }
      else if (region) state.nationality = region.dataset.region;
      else if (age) state.ageBand = age.dataset.age;
      renderFilterBar(); renderGrid();
    });
    $('#platformPane').addEventListener('click', event => {
      const chip = event.target.closest('[data-platform-type]');
      if (!chip) return;
      state.platformType = chip.dataset.platformType;
      renderPlatformCollection();
    });
    $('#worksPane').addEventListener('click', event => {
      const chip = event.target.closest('[data-work-type]');
      if (!chip) return;
      state.workType = chip.dataset.workType;
      renderWorksCollection();
    });
    $('#addWorkRow').addEventListener('click', addWorkRow);
    $('#toggleBulkWorks').addEventListener('click', () => {
      $('#bulkWorkPanel').hidden = !$('#bulkWorkPanel').hidden;
      if (!$('#bulkWorkPanel').hidden) $('#bulkWorksInput').focus();
    });
    $('#cancelBulkWorks').addEventListener('click', () => { $('#bulkWorkPanel').hidden = true; });
    $('#appendBulkWorks').addEventListener('click', appendBulkWorks);
    $('#workRows').addEventListener('click', event => {
      const search = event.target.closest('[data-work-search]');
      const paste = event.target.closest('[data-work-paste]');
      const remove = event.target.closest('[data-work-remove]');
      if (search) openWorkSearch(Number(search.dataset.workSearch));
      if (paste) pasteWorkUrl(Number(paste.dataset.workPaste));
      if (remove) removeWorkRow(Number(remove.dataset.workRemove));
    });
    $('#editForm').addEventListener('submit', saveEditor);
    $('#importSearchForm').addEventListener('submit', searchWikidata);
    $('#switchToManual').addEventListener('click', () => openEditor());
    $('#exportData').addEventListener('click', downloadData);
    $('#copyData').addEventListener('click', copyData);
    $('#formatJson').addEventListener('click', () => {
      try { $('#jsonEditor').value = JSON.stringify(JSON.parse($('#jsonEditor').value), null, 2); toast('JSON 已格式化'); }
      catch (error) { toast(`无法格式化：${error.message}`, true); }
    });
    $('#saveJson').addEventListener('click', () => applyJsonText($('#jsonEditor').value, 'JSON 修改已保存到浏览器'));
    $('#resetData').addEventListener('click', resetData);
    $('#importFile').addEventListener('change', async event => {
      const file = event.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast('请选择小于 5 MB 的 JSON 文件', true); return; }
      try {
        const data = normalizeData(JSON.parse(await file.text()));
        if (!confirm(`文件包含 ${data.stars.length} 份档案，将替换当前浏览器中的数据。继续吗？`)) return;
        state.stars = data.stars; persist(); renderAll(); refreshDataPanel();
        toast(`已导入 ${data.stars.length} 份档案`);
      } catch (error) { toast(`导入失败：${error.message}`, true); }
      finally { event.target.value = ''; }
    });
    $('#searchInput').addEventListener('input', event => { state.query = event.target.value; renderGrid(); });
    $('#sortSelect').addEventListener('change', event => { state.sort = event.target.value; renderGrid(); });
    $('.view-toggle').addEventListener('click', event => {
      const button = event.target.closest('[data-view]');
      if (!button) return;
      state.view = button.dataset.view;
      $$('[data-view]').forEach(item => item.classList.toggle('active', item === button));
      renderGrid();
    });
    document.addEventListener('click', event => {
      const close = event.target.closest('.close-dialog');
      if (close) { close.closest('dialog')?.close(); return; }
      const open = event.target.closest('[data-open]');
      if (open) { openDetail(open.dataset.open); return; }
      const favorite = event.target.closest('[data-favorite]');
      if (favorite) {
        const star = state.stars.find(item => item.id === favorite.dataset.favorite);
        if (!star) return;
        star.favorite = !star.favorite; star.updatedAt = now(); persist(); renderAll();
        if (dialogs.detail.open) renderDetail();
        toast(star.favorite ? '已设为特别关注' : '已取消特别关注');
        return;
      }
      const entity = event.target.closest('[data-entity]');
      if (entity) { loadEntity(entity.dataset.entity); return; }
      const detailTab = event.target.closest('[data-detail-tab]');
      if (detailTab) { state.detailTab = detailTab.dataset.detailTab; renderDetail(); return; }
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (!action) return;
      if (action === 'close-detail') dialogs.detail.close();
      if (action === 'edit-detail') openEditor(state.detailId);
      if (action === 'delete-detail') deleteCurrent();
      if (action === 'sync-detail') syncCurrentDetail();
      if (action === 'confirm-import') confirmImport();
      if (action === 'back-results') renderSearchResults();
      if (action === 'import-retry') searchWikidata();
    });
    Object.values(dialogs).forEach(dialog => dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }));
    dialogs.import.addEventListener('close', () => { importRequest += 1; });
    document.addEventListener('error', event => {
      if (event.target.matches?.('[data-avatar]')) event.target.style.display = 'none';
    }, true);
    document.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        Object.values(dialogs).forEach(dialog => { if (dialog.open) dialog.close(); });
        $('#searchInput').focus(); $('#searchInput').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  async function init() {
    searchPrefs = loadSearchPrefs();
    bindEvents();
    try {
      const data = await loadInitialData();
      state.stars = data.stars;
      renderAll();
    } catch {
      state.stars = [];
      renderAll();
      toast('示例档案未能加载，仍可手动建档或导入 JSON', true);
    }
  }

  init();
})();
