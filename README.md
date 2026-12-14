# 星藏 STELLAR

个人明星档案收藏站。纯静态站点，浏览器端完成资料检索、解析、合并与存储，不依赖后端服务。

- 线上地址：https://37plzhwd7e68cdr5bpx.traesite.cn
- 代码仓库：https://github.com/TonyCandy/star-people-hub

---

## 1. 项目性质

这是一个**纯静态应用**：

| 能力 | 实现位置 | 说明 |
| --- | --- | --- |
| 页面渲染 | 浏览器 | 无服务端渲染 |
| 资料拉取 | 浏览器直接请求 Wikidata / Wikipedia | 需要访客网络可访问对应站点 |
| 字段解析与合并 | 浏览器 JS | 无云端计算 |
| 数据保存 | 浏览器 `localStorage` | 不写回服务器 |
| 数据备份 | 浏览器生成 JSON 文件 | 由用户手动导出 |

由此带来两个必须知道的结论：

1. **不同设备、不同浏览器之间数据不互通**，迁移靠导出/导入 JSON。
2. **修改 `data/stars.json` 不会影响已访问过的浏览器**，因为本地缓存优先；它只是首次访问时的种子数据。

---

## 2. 目录结构

```text
.
├── index.html      页面骨架、对话框、SVG 图标精灵
├── styles.css      全部样式（含响应式与深色适配）
├── app.js          全部逻辑：状态、渲染、筛选、导入、搜索、存储
├── data/
│   └── stars.json  示例档案（种子数据）
├── favicon.svg     站点图标
└── .gitignore      排除 .uploads/、系统文件与日志
```

### 文件职责

**index.html**

- 顶栏、Hero、数据概览、收藏区容器
- 收藏区三层结构：`#libraryTabs`（视图页签）、`#filterBar`（搜索 + 筛选）、`#filterGroups`（胶囊，由 JS 渲染）
- 三个视图容器：`#starsPane`、`#platformPane`、`#worksPane`
- 五个对话框：`#detailDialog`、`#importDialog`、`#editDialog`、`#searchDialog`、`#dataDialog`
- 顶部 `<svg>` 精灵提供 `#i-search`、`#i-star` 等图标

**styles.css**

- CSS 变量定义在 `:root`（纸张底色、墨色、强调色、衬线字体）
- 分区块：布局、Hero、数据条、页签、筛选、卡片、抽屉、对话框、集合页、移动端断点

**app.js**

| 模块 | 关键函数 | 作用 |
| --- | --- | --- |
| 数据规范化 | `normalizeStar`、`normalizeData`、`exportData` | 校验、裁切、补默认值 |
| 持久化 | `loadInitialData`、`persist`、`downloadData`、`applyJsonText` | localStorage 与文件读写 |
| 列表渲染 | `renderMetrics`、`renderAll`、`renderLibrary`、`renderGrid`、`starCard` | 概览、视图切换、卡片 |
| 筛选 | `filteredStars`、`renderFilterBar`、`ageNumber`、`matchesAgeBand` | 职业/地区/年龄/关键词组合 |
| 集合页 | `renderPlatformCollection`、`renderWorksCollection` | 聚合所有明细的平台与作品 |
| 详情抽屉 | `openDetail`、`renderDetail`、`profileTab`、`platformsTab`、`searchTab`、`sourcesTab` | 四个内容页签 |
| 编辑 | `openEditor`、`saveEditor`、`renderWorkRows`、`parseWorks` | 逐行作品编辑与批量粘贴 |
| 公开资料 | `searchWikidata`、`loadEntity`、`buildImportedStar`、`confirmImport` | 检索、解析、预览、合并 |
| 聚合搜索 | `searchPanelMarkup`、`mountSearchPanel`、`runPanelSearch` | 多引擎链接生成与打开 |
| 站点数据 | `refreshDataPanel`、`resetData` | JSON 编辑、备份、恢复 |

---

## 3. 页面结构

### 3.1 顶栏 Header

品牌标识、站点副标题、「数据管理」按钮（打开 `#dataDialog`）。

### 3.2 Hero 区

展示当前主推明星的巨型首字母、收藏序号与两个入口：「添加档案」「导入公开资料」。

### 3.3 数据概览 Metrics

四格统计：档案数、作品数、平台数、平均完整度（`completeness` 按 10 个字段加权）。

### 3.4 收藏区 Library

三个页签共用同一份数据：

| 页签 | 容器 | 说明 |
| --- | --- | --- |
| 收藏 | `#starsPane` | 卡片网格 / 列表视图 |
| 活跃平台 | `#platformPane` | 按明星分组的全部平台主页，可按平台类型筛选 |
| 作品集 | `#worksPane` | 全部作品按年份倒序，可按作品类型筛选 |

### 3.5 筛选区 Filter Bar

- 第一行：搜索框（左）、排序与视图切换（右）
- 下方三组自动生成的胶囊：职业、地区、年龄
- 有筛选时显示「筛选出 X / Y 位」与「清除筛选」

筛选关系为 **AND**：职业（含「特别关注」）、地区、年龄、关键词需同时满足。

- 职业匹配使用 `occupations.some(item => item.includes(职业))`，因此「歌手」可命中「男歌手」
- 年龄由 `birthday` 实时计算，不存字段；分为 20 岁以下、20–29、30–39、40–49、50 岁及以上、生日未知
- 胶囊数量随档案变化自动增减，选中的值失效时自动回落到「全部」

### 3.6 详情抽屉 Detail Drawer

打开单个档案后，头部为肖像与操作按钮（编辑、同步资料、全网搜索、删除），下方四个页签：

| 页签 | 内容 |
| --- | --- |
| 人物档案 | 基本资料、简介、代表作品（含链接）、私人注脚与标签 |
| 活跃平台 | 公开主页链接，显示账号或域名 |
| 全网搜索 | 关键词 + 多引擎聚合搜索 |
| 来源与记录 | 公开资料来源、收藏与更新时间、Wikidata ID、完整度 |

### 3.7 对话框

| 对话框 | 触发 | 用途 |
| --- | --- | --- |
| 导入公开资料 | 「添加档案」「关联资料」 | 搜索 Wikidata → 预览 → 合并或新建 |
| 编辑档案 | 「编辑档案」「手动建档」 | 全字段编辑、逐行作品、平台链接 |
| 作品搜索 | 作品行「搜索填入」 | 搜索作品页并回填 URL |
| 数据管理 | 顶栏「数据管理」 | 查看/编辑 JSON、导出、导入、复制、恢复示例 |

### 3.8 全局交互

- `⌘/Ctrl + K` 聚焦搜索框
- 操作结果通过右下角 toast 提示
- 头像加载失败自动回退为首字母

---

## 4. 数据模型

### 4.1 顶层结构

```json
{
  "version": 1,
  "updatedAt": "2026-12-14T00:00:00.000Z",
  "stars": []
}
```

### 4.2 单条档案

```json
{
  "id": "jay-chou-a1b2c3d4",
  "name": "周杰伦",
  "englishName": "Jay Chou",
  "birthday": "1979-01-18",
  "birthplace": "台湾省新北市",
  "nationality": "中国台湾",
  "occupations": ["歌手", "音乐制作人"],
  "avatar": "https://...",
  "color": "lime",
  "bio": "人物简介",
  "works": [
    { "year": "2003", "type": "专辑", "title": "叶惠美", "url": "https://..." }
  ],
  "platforms": [
    { "type": "instagram", "label": "Instagram", "url": "https://...", "handle": "@jaychou" }
  ],
  "sources": [
    { "type": "wikidata", "title": "Wikidata", "url": "https://www.wikidata.org/wiki/Q...", "retrievedAt": "2026-12-14" }
  ],
  "tags": ["长期关注"],
  "note": "私人笔记",
  "favorite": true,
  "wikidataId": "Q...",
  "addedAt": "2026-12-01T00:00:00.000Z",
  "updatedAt": "2026-12-14T00:00:00.000Z"
}
```

### 4.3 字段约束

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `id` | string | 缺失时按姓名生成并加随机后缀 |
| `name` | string | 必填，≤100 字符，否则整条丢弃 |
| `birthday` | string | 必须匹配 `YYYY-MM-DD`，否则清空 |
| `occupations` / `tags` | string[] | 最多 40 项，自动去空 |
| `bio` | string | ≤1800 字符 |
| `note` | string | ≤2000 字符 |
| `works` | object[] | 最多 100 条，需有 `title`；`url` 仅接受 http/https |
| `platforms` | object[] | 最多 30 条，需有合法 `url`；`type` 必须属于平台目录 |
| `sources` | object[] | 最多 50 条，需有合法 `url` |
| `color` | string | 必须是六个预设色之一 |

### 4.4 存储位置

| 键 | 内容 | 粒度 |
| --- | --- | --- |
| `stellar-archive-v1` | 全部档案 JSON | 每份档案独立 |
| `stellar-search-preferences-v1` | 勾选引擎、关键词模板、自定义引擎 | 全站共用一份 |

搜索引擎配置刻意不写进档案，避免每条明细重复存储。

---

## 5. 数据来源与解析

### 5.1 现有流程（Wikidata + Wikipedia）

1. `wbsearchentities`：按中英文姓名搜索条目，返回候选 QID
2. `wbgetentities`：读取 `claims|sitelinks|labels|descriptions`
3. 二次查询：解析 `P19`（出生地）、`P27`（国籍）、`P106`（职业）的 QID 标签
4. Wikipedia REST `page/summary`：取简介、缩略图、条目链接
5. `buildImportedStar` 归一化成内部结构 → 预览 → 用户确认后合并

请求均带 `origin=*` 以启用 CORS，超时 15 秒（摘要 12 秒）。任何一步失败都会提示「公开资料暂时没有回应」，不阻断手动建档。

### 5.2 属性映射

| 属性 | 含义 | 写入字段 |
| --- | --- | --- |
| `P569` | 出生日期 | `birthday` |
| `P19` | 出生地 | `birthplace` |
| `P27` | 国籍 | `nationality` |
| `P106` | 职业 | `occupations` |
| `P18` | 图像 | `avatar` |
| `P856` | 官方网站 | `platforms.website` |
| `P2002` | X / Twitter | `platforms.x` |
| `P2003` | Instagram | `platforms.instagram` |
| `P2013` | Facebook | `platforms.facebook` |
| `P7085` | TikTok | `platforms.tiktok` |
| `P3579` | 微博 | `platforms.weibo` |
| `P2397` | YouTube 频道 | `platforms.youtube` |

### 5.3 接入新站源的注意事项

**浏览器直连是硬约束。** 由于没有后端，新数据源必须满足其一：

- 接口支持 CORS（返回 `Access-Control-Allow-Origin`）
- 提供 JSONP
- 你愿意加一个代理服务（届时项目就不再是纯静态）

逐项确认：

| 检查项 | 说明 |
| --- | --- |
| CORS | 用浏览器直接打开接口地址验证，不能用 `curl` 的结果代替 |
| 鉴权 | 需要 API Key 的服务不要把密钥写进前端，公开仓库会直接泄露 |
| 限流 | 多数服务限制 QPS 或每日调用量，需在 UI 上做防抖与错误提示 |
| 条款 | 确认允许程序化读取；禁止抓取的站点不要接 |
| 稳定性 | 接口改版会导致解析失效，解析逻辑要能容错并降级 |
| 返回结构 | 尽量只依赖稳定字段，避免依赖页面布局 |
| 图片许可 | 优先使用原站允许外链的地址，必要时标注来源 |

常见数据源现状（接入前请复核）：

- **Wikidata / Wikipedia**：有官方 API 与 CORS，许可证 CC0 / CC BY-SA，需保留来源链接
- **MusicBrainz**：开放 API，但要求自定义 User-Agent 且限速约 1 次/秒
- **TMDB**：需 API Key，适合影视资料，密钥不能放前端
- **豆瓣**：无公开 API，反爬严格，不建议接入
- **百度百科**：无开放接口且不支持 CORS，无法直连

### 5.4 数据归纳规则

新增数据源时，必须把结果先转换成 4.2 的结构，再进入合并流程。统一按以下规则处理：

1. **身份识别**：优先用外部稳定 ID（如 `wikidataId`）判断是否同一人；没有 ID 时才用姓名匹配，并提示「已存在同名档案」由用户确认。
2. **日期归一**：统一转为 `YYYY-MM-DD`；只有年份的条目不要臆造月日，宁可不填。
3. **地区统一**：使用同一个口径（本库用「国家/地区」），避免同时出现「中国」「中华人民共和国」「中国大陆」三种写法。
4. **职业收敛**：使用固定词表，避免「唱作人 / 创作歌手 / Singer-songwriter」并存导致筛选项爆炸。
5. **平台去重**：按 `type` 归并，一个平台保留一条；新来源只补充缺失的 URL 或 `handle`，不覆盖已有值。
6. **链接清洗**：只保留 http/https，去掉跟踪参数与短链。
7. **来源留痕**：每次导入都追加 `sources` 条目，含 `title`、`url`、`retrievedAt`，按 URL 去重。
8. **公私分离**：公开字段可被同步覆盖；`note`、`tags`、`works`、`favorite` 属于私人数据，任何同步都不得改动。
9. **冲突可回溯**：若新旧值不同，保留来源链接，便于人工核对。

现有 `confirmImport` 已实现第 5、7、8 条：公开字段覆盖，私人字段保留，平台按类型合并，来源按 URL 去重。

### 5.5 新增一个数据源的落地步骤

1. 新增适配函数，返回归一化后的档案片段，例如 `buildFromTMDB(entity)`
2. 复用 `normalizeStar` 做二次校验，确保字段合法
3. 在导入对话框增加来源选择，或增加「按外部 ID 同步」入口
4. 把来源写入 `sources`，`type` 用来源标识
5. 在 `platforms` 中只新增 `platformCatalog` 已登记的类型；新平台需先补充目录项
6. 手工验证：搜索 → 预览 → 合并 → 检查私人字段未丢失

---

## 6. 本地运行

无需构建，直接用任意静态服务器打开即可：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`。直接双击 `index.html` 也可打开，但 `fetch` 本地 JSON 会被 `file://` 协议拦截，示例数据将无法加载。

---

## 7. 部署

### 7.1 通用要求

- 纯静态，不需要 Node、PHP 或数据库
- 所有资源使用相对路径，可部署在域名根目录或子路径
- 必须保留 `data/` 目录层级
- 服务器需能正确返回 `application/json`，否则示例数据加载失败

### 7.2 当前托管

通过静态站点部署流程发布，每次部署会整体上传上述文件。

### 7.3 GitHub Pages

仓库为公开仓库，可在 `Settings → Pages` 选择 `main` 分支根目录发布，地址形如 `https://<用户名>.github.io/star-people-hub/`。GitHub Pages 自动提供 HTTPS。

### 7.4 免费虚拟主机（如 3v.do）

这类空间多为 IIS/ASP 环境，部署前注意：

| 问题 | 影响 | 处理 |
| --- | --- | --- |
| `.json` MIME 未登记 | `data/stars.json` 返回 404 | 在面板添加 `application/json`，或把种子数据改为 `data/stars.js` 用变量赋值 |
| 仅提供 http | 浏览器安全上下文限制，`navigator.clipboard` 读取失效 | 作品「粘贴链接」需手动粘贴；其余功能正常 |
| 底部广告 | 免费空间插入广告代码 | 按服务商说明去除 |
| 域名绑定 | 部分服务暂停免费绑定 | 只能使用分配的二级域名 |
| 容量 | 免费空间通常 100M 左右 | 本站约 160KB，够用 |

上传时把 `index.html`、`styles.css`、`app.js`、`favicon.svg` 与 `data/` 整体放入站点根目录（常见为 `wwwroot` 或 `htdocs`）。

### 7.5 迁移注意

`localStorage` 与域名绑定，更换域名等于换一个空数据库。迁移步骤：

1. 旧站打开「数据管理」→ 导出 JSON
2. 新站「数据管理」→ 选择文件导入
3. 检查档案数、作品数、平台数是否一致

### 7.6 提交前检查

- `node --check app.js` 通过
- 页面无重复 `id`
- 未把 `.uploads/`、令牌、个人数据文件提交进仓库

---

## 8. 已知限制

- 数据只在当前浏览器，不支持多设备同步
- 公开资料依赖第三方接口，网络不通时只能手动建档
- 一次点击打开多个搜索引擎标签页时，浏览器可能拦截，需要在地址栏允许本站弹出窗口
- 同名艺人可能被误判为同一人，合并前需人工确认
- 图片直接引用外链，来源站点失效时头像会回退为首字母
