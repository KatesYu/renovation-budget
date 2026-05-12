// 装修预算管家 - 服务器端
// 功能：REST API + Server-Sent Events 实时同步 + JSON 持久化 + 自动备份

const express = require('express');
const http = require('http');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const { createDefaultPhases } = require('./default-phases');

// ========= 配置 =========
const PORT = parseInt(process.env.PORT || '3000', 10);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'state.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const BACKUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24小时
const BACKUP_KEEP = 30; // 保留30份
const SSE_HEARTBEAT_MS = 25 * 1000; // 25秒心跳

// ========= 默认数据 =========
function genId() { return 'i_' + Math.random().toString(36).substring(2, 11); }
function genCatId() { return 'c_' + Math.random().toString(36).substring(2, 11); }
function genPhaseId() { return 'ph_' + Math.random().toString(36).substring(2, 11); }
function genTaskId() { return 'tk_' + Math.random().toString(36).substring(2, 11); }

const DEFAULT_STATE = {
  version: 1,
  budget: 200000,
  meta: '128㎡ · 2大2老1小 · 9月交付',
  lastModified: Date.now(),
  categories: [
    { id: 'c_h', name: '硬装', color: 'var(--cat-1)', open: true, items: [
      { id: genId(), name: '半包（人工+辅材+水电+防水）', planned: 50000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-05', note: '本地口碑装修队，128平常规价' },
      { id: genId(), name: '瓷砖全屋约100㎡', planned: 10000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '东鹏/马可波罗 大理石砖+仿木纹' },
      { id: genId(), name: '主卫洁具（考究）', planned: 10000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '智能马桶+好花洒+双台盆+淋浴房' },
      { id: genId(), name: '客卫洁具（基础）', planned: 8000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '九牧基础款+镜柜+玻璃隔断' },
      { id: genId(), name: '木门+门套 × 4樘', planned: 6000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: 'TATA/梦天工厂店中端款' },
      { id: genId(), name: '开关插座+五金', planned: 2500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '公牛装饰G07系列' },
      { id: genId(), name: '乳胶漆（约300㎡）', planned: 3000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '立邦净味120 或 多乐士金装' },
      { id: genId(), name: '吊顶+石膏线', planned: 2500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '厨卫铝扣板+客餐厅石膏线' }
    ]},
    { id: 'c_c', name: '全屋定制', color: 'var(--cat-2)', open: true, items: [
      { id: genId(), name: '主卧衣柜（2.2m宽）', planned: 10000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '爱格板，索菲亚/欧派工厂店' },
      { id: genId(), name: '儿童房衣柜（1.8m宽）', planned: 8000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '同主卧，预留成长空间' },
      { id: genId(), name: '橱柜（U型约5m）', planned: 11000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '石英石+爱格柜体+百隆五金' },
      { id: genId(), name: '玄关柜', planned: 3000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-07', note: '到顶鞋柜，中间留空' }
    ]},
    { id: 'c_f', name: '成品家具', color: 'var(--cat-3)', open: true, items: [
      { id: genId(), name: '布艺三人沙发', planned: 3500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '林氏木业/顾家 中端款' },
      { id: genId(), name: '岩板餐桌+4椅', planned: 2500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '源氏木语/全友' },
      { id: genId(), name: '主卧 1.8m 板床', planned: 1800, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '源氏木语原木色' },
      { id: genId(), name: '儿童床(带护栏)', planned: 1200, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '松堡王国/宜家' },
      { id: genId(), name: '客卧 1.5m 床', planned: 1500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '基础款即可' },
      { id: genId(), name: '主卧床垫（椰棕+独立袋弹簧）', planned: 2500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '喜临门净眠 或 金可儿基础款' },
      { id: genId(), name: '儿童床垫（全椰棕偏硬）', planned: 1500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '穗宝/雅兰儿童款' },
      { id: genId(), name: '客卧床垫', planned: 1500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '椰棕基础款' },
      { id: genId(), name: '电视柜+茶几套装', planned: 2000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '林氏/源氏木语原木色' },
      { id: genId(), name: '儿童安全配件', planned: 1000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-09', note: '圆角贴、插座防护等' }
    ]},
    { id: 'c_a', name: '家电', color: 'var(--cat-4)', open: true, items: [
      { id: genId(), name: '油烟机+燃气灶套装', planned: 3500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '华帝 JCW28 + JZT-i10126B（23m³/min）' },
      { id: genId(), name: '法式冰箱 500L+', planned: 4500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '容声 BCD-516 或 美的 BCD-508' },
      { id: genId(), name: '洗碗机 13套嵌入', planned: 3500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '美的 RX600' },
      { id: genId(), name: '反渗透净水器', planned: 1500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '安之星/沁园 500G' },
      { id: genId(), name: '客厅 3匹 柜机', planned: 5500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '美的酷金 KFR-72LW/N8HA1' },
      { id: genId(), name: '卧室 1.5匹挂机 × 3台', planned: 9000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '美的风酷 或 格力云佳' },
      { id: genId(), name: '洗衣机+热泵烘干机', planned: 8500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '小天鹅小乌金 10+9kg 套装' },
      { id: genId(), name: '燃气热水器 16L 零冷水', planned: 2500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-06', note: '万和 JSQ30-16 或 美的零冷水款' },
      { id: genId(), name: '电视 65寸 Mini LED', planned: 3500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '小米S Pro 65 或 海信E8K' },
      { id: genId(), name: '空气净化器 × 1（客厅）', planned: 1000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-09', note: 'IAM/352 中端款' },
      { id: genId(), name: '扫地机（自清洁基站）', planned: 2500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-09', note: '石头G20S 或 追觅X40' },
      { id: genId(), name: '小家电套装', planned: 1200, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-09', note: '电饭煲+破壁机+电水壶' }
    ]},
    { id: 'c_s', name: '软装', color: 'var(--cat-5)', open: true, items: [
      { id: genId(), name: '窗帘 × 5（遮光+纱帘）', planned: 3500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '建议找本地窗帘店定制' },
      { id: genId(), name: '灯具（吸顶+餐吊+儿童）', planned: 3000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-08', note: '雷士/欧普/NVC' },
      { id: genId(), name: '床品 × 3 套', planned: 1000, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-09', note: '水星/罗莱基础款' },
      { id: genId(), name: '装饰画+绿植', planned: 500, actual: null, status: 'pending', vendor: '', purchaseMonth: '2026-09', note: '少而精即可' }
    ]}
  ],
  phases: createDefaultPhases()
};

// ========= 状态管理 =========
let state = null;
let writeQueue = Promise.resolve();

async function loadState() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    state = JSON.parse(data);
    // 简单迁移: 确保必需字段存在
    if (!state.version) state.version = 1;
    if (!Array.isArray(state.categories)) throw new Error('数据格式错误');
    // 迁移：如果没有 phases 字段，自动补充默认施工流程
    if (!Array.isArray(state.phases)) {
      state.phases = createDefaultPhases();
      await persistState();
      console.log(`[${new Date().toISOString()}] 已自动补充施工进度数据`);
    }
    console.log(`[${new Date().toISOString()}] 已加载状态，${state.categories.length} 个分类，${state.phases.length} 个施工阶段`);
  } catch (e) {
    if (e.code === 'ENOENT') {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      await persistState();
      console.log(`[${new Date().toISOString()}] 使用默认状态初始化`);
    } else {
      console.error('加载状态失败:', e);
      throw e;
    }
  }
}

// 原子写入 + 串行化
async function persistState() {
  writeQueue = writeQueue.then(async () => {
    state.lastModified = Date.now();
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = DATA_FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(state, null, 2), 'utf8');
    await fs.rename(tmp, DATA_FILE);
  });
  return writeQueue;
}

// ========= 备份 =========
async function createBackup() {
  try {
    await fs.mkdir(BACKUP_DIR, { recursive: true });
    const ts = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const file = path.join(BACKUP_DIR, `backup-${ts}.json`);
    await fs.writeFile(file, JSON.stringify(state, null, 2), 'utf8');
    // 清理老备份
    const files = (await fs.readdir(BACKUP_DIR))
      .filter(f => f.startsWith('backup-') && f.endsWith('.json'))
      .sort();
    while (files.length > BACKUP_KEEP) {
      const old = files.shift();
      await fs.unlink(path.join(BACKUP_DIR, old)).catch(() => {});
    }
    console.log(`[${new Date().toISOString()}] 已创建备份 ${path.basename(file)}`);
  } catch (e) {
    console.error('备份失败:', e);
  }
}

// ========= SSE 管理 =========
const sseClients = new Set();
let clientIdCounter = 0;

function sseSend(client, event, data) {
  try {
    client.res.write(`event: ${event}\n`);
    client.res.write(`data: ${JSON.stringify(data)}\n\n`);
  } catch (e) {
    sseClients.delete(client);
  }
}

function sseBroadcast(event, data, exceptClientId) {
  for (const c of sseClients) {
    if (exceptClientId && c.clientId === exceptClientId) continue;
    sseSend(c, event, data);
  }
}

function broadcastClientCount() {
  const count = sseClients.size;
  for (const c of sseClients) {
    sseSend(c, 'clients', { count });
  }
}

// 心跳保活（反代可能关闭长连接）
setInterval(() => {
  for (const c of sseClients) {
    try { c.res.write(':heartbeat\n\n'); } catch(e) { sseClients.delete(c); }
  }
}, SSE_HEARTBEAT_MS);

// ========= 工具函数 =========
function findCat(catId) {
  return state.categories.find(c => c.id === catId);
}

function findItem(catId, itemId) {
  const cat = findCat(catId);
  if (!cat) return { cat: null, item: null };
  const item = cat.items.find(i => i.id === itemId);
  return { cat, item };
}

function findPhase(phaseId) {
  return state.phases.find(p => p.id === phaseId);
}

function findPhaseTask(phaseId, taskId) {
  const phase = findPhase(phaseId);
  if (!phase) return { phase: null, task: null };
  const task = phase.tasks.find(t => t.id === taskId);
  return { phase, task };
}

function getClientId(req) {
  return req.headers['x-client-id'] || 'anonymous';
}

function sanitizeString(s, maxLen = 500) {
  if (typeof s !== 'string') return '';
  return s.slice(0, maxLen);
}

function sanitizeNumber(n, min = 0, max = 100000000) {
  const num = Number(n);
  if (!Number.isFinite(num)) return 0;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeNullableNumber(n, min = 0, max = 100000000) {
  if (n === null || n === undefined || n === '') return null;
  return sanitizeNumber(n, min, max);
}

// ========= Express 应用 =========
const app = express();
app.use(express.json({ limit: '2mb' }));

// 静态文件
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1h',
  etag: true
}));

// 简单健康检查
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    clients: sseClients.size,
    categories: state.categories.length,
    items: state.categories.reduce((s, c) => s + c.items.length, 0),
    uptime: Math.floor(process.uptime()),
    lastModified: state.lastModified
  });
});

// 获取完整状态
app.get('/api/state', (req, res) => {
  res.json(state);
});

// 完整覆盖（用于 JSON 导入 / 重置）
app.put('/api/state', async (req, res) => {
  try {
    const body = req.body;
    if (!body || !Array.isArray(body.categories)) {
      return res.status(400).json({ error: '数据格式错误' });
    }
    const clientId = getClientId(req);
    // 深度清洗
    state = {
      version: 1,
      budget: sanitizeNumber(body.budget || 0, 0, 100000000),
      meta: sanitizeString(body.meta || '', 200),
      lastModified: Date.now(),
      categories: body.categories.map(c => ({
        id: sanitizeString(c.id || genCatId(), 50),
        name: sanitizeString(c.name || '未命名', 50),
        color: sanitizeString(c.color || 'var(--cat-1)', 50),
        open: c.open !== false,
        items: (c.items || []).map(i => ({
          id: sanitizeString(i.id || genId(), 50),
          name: sanitizeString(i.name || '', 200),
          planned: sanitizeNumber(i.planned, 0),
          actual: sanitizeNullableNumber(i.actual),
          status: ['pending','ordered','arrived','done'].includes(i.status) ? i.status : 'pending',
          vendor: sanitizeString(i.vendor || '', 100),
          purchaseMonth: sanitizeString(i.purchaseMonth || '', 10),
          note: sanitizeString(i.note || '', 1000)
        }))
      })),
      phases: Array.isArray(body.phases) ? body.phases.map(p => ({
        id: sanitizeString(p.id || genPhaseId(), 50),
        name: sanitizeString(p.name || '未命名', 50),
        icon: sanitizeString(p.icon || '📋', 10),
        order: sanitizeNumber(p.order || 0, 0, 100),
        open: p.open !== false,
        tasks: (p.tasks || []).map(t => ({
          id: sanitizeString(t.id || genTaskId(), 50),
          name: sanitizeString(t.name || '', 200),
          status: ['pending','in_progress','done','skipped'].includes(t.status) ? t.status : 'pending',
          plannedStart: sanitizeString(t.plannedStart || '', 10),
          plannedEnd: sanitizeString(t.plannedEnd || '', 10),
          actualStart: t.actualStart ? sanitizeString(t.actualStart, 10) : null,
          actualEnd: t.actualEnd ? sanitizeString(t.actualEnd, 10) : null,
          duration: sanitizeString(t.duration || '', 20),
          linkedBudgetItems: Array.isArray(t.linkedBudgetItems) ? t.linkedBudgetItems.map(id => sanitizeString(id, 50)) : [],
          note: sanitizeString(t.note || '', 1000),
          checklist: Array.isArray(t.checklist) ? t.checklist.map(c => ({
            text: sanitizeString(c.text || '', 200),
            done: !!c.done
          })) : []
        }))
      })) : (state.phases || createDefaultPhases())
    };
    await persistState();
    sseBroadcast('state-changed', { clientId });
    res.json({ ok: true, lastModified: state.lastModified });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 更新 meta（预算、项目描述）
app.patch('/api/meta', async (req, res) => {
  try {
    const { budget, meta } = req.body;
    if (budget !== undefined) state.budget = sanitizeNumber(budget, 0);
    if (meta !== undefined) state.meta = sanitizeString(meta, 200);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 新增分类
app.post('/api/categories', async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name || typeof name !== 'string') return res.status(400).json({ error: '名称必填' });
    const colors = ['var(--cat-1)','var(--cat-2)','var(--cat-3)','var(--cat-4)','var(--cat-5)'];
    const newCat = {
      id: genCatId(),
      name: sanitizeString(name, 50),
      color: color && colors.includes(color) ? color : colors[state.categories.length % colors.length],
      open: true,
      items: []
    };
    state.categories.push(newCat);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true, category: newCat });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 更新分类（重命名、折叠状态）
app.patch('/api/categories/:catId', async (req, res) => {
  try {
    const cat = findCat(req.params.catId);
    if (!cat) return res.status(404).json({ error: '分类不存在' });
    if (req.body.name !== undefined) cat.name = sanitizeString(req.body.name, 50);
    if (req.body.open !== undefined) cat.open = !!req.body.open;
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 删除分类
app.delete('/api/categories/:catId', async (req, res) => {
  try {
    const idx = state.categories.findIndex(c => c.id === req.params.catId);
    if (idx < 0) return res.status(404).json({ error: '分类不存在' });
    state.categories.splice(idx, 1);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 新增项目
app.post('/api/categories/:catId/items', async (req, res) => {
  try {
    const cat = findCat(req.params.catId);
    if (!cat) return res.status(404).json({ error: '分类不存在' });
    const b = req.body || {};
    const newItem = {
      id: genId(),
      name: sanitizeString(b.name || '新项目', 200),
      planned: sanitizeNumber(b.planned, 0),
      actual: sanitizeNullableNumber(b.actual),
      status: ['pending','ordered','arrived','done'].includes(b.status) ? b.status : 'pending',
      vendor: sanitizeString(b.vendor || '', 100),
      purchaseMonth: sanitizeString(b.purchaseMonth || '', 10),
      note: sanitizeString(b.note || '', 1000)
    };
    cat.items.push(newItem);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true, item: newItem });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 更新项目（字段 patch）
app.patch('/api/categories/:catId/items/:itemId', async (req, res) => {
  try {
    const { cat, item } = findItem(req.params.catId, req.params.itemId);
    if (!item) return res.status(404).json({ error: '项目不存在' });
    const b = req.body || {};
    if (b.name !== undefined) item.name = sanitizeString(b.name, 200);
    if (b.planned !== undefined) item.planned = sanitizeNumber(b.planned, 0);
    if (b.actual !== undefined) item.actual = sanitizeNullableNumber(b.actual);
    if (b.status !== undefined && ['pending','ordered','arrived','done'].includes(b.status)) item.status = b.status;
    if (b.vendor !== undefined) item.vendor = sanitizeString(b.vendor, 100);
    if (b.purchaseMonth !== undefined) item.purchaseMonth = sanitizeString(b.purchaseMonth, 10);
    if (b.note !== undefined) item.note = sanitizeString(b.note, 1000);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true, item });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 删除项目
app.delete('/api/categories/:catId/items/:itemId', async (req, res) => {
  try {
    const cat = findCat(req.params.catId);
    if (!cat) return res.status(404).json({ error: '分类不存在' });
    const idx = cat.items.findIndex(i => i.id === req.params.itemId);
    if (idx < 0) return res.status(404).json({ error: '项目不存在' });
    cat.items.splice(idx, 1);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ========= 施工进度 API =========

// 新增阶段
app.post('/api/phases', async (req, res) => {
  try {
    const { name, icon } = req.body;
    if (!name) return res.status(400).json({ error: '名称必填' });
    const newPhase = {
      id: genPhaseId(),
      name: sanitizeString(name, 50),
      icon: sanitizeString(icon || '📋', 10),
      order: state.phases.length + 1,
      open: true,
      tasks: []
    };
    state.phases.push(newPhase);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true, phase: newPhase });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 更新阶段
app.patch('/api/phases/:phaseId', async (req, res) => {
  try {
    const phase = findPhase(req.params.phaseId);
    if (!phase) return res.status(404).json({ error: '阶段不存在' });
    if (req.body.name !== undefined) phase.name = sanitizeString(req.body.name, 50);
    if (req.body.icon !== undefined) phase.icon = sanitizeString(req.body.icon, 10);
    if (req.body.open !== undefined) phase.open = !!req.body.open;
    if (req.body.order !== undefined) phase.order = sanitizeNumber(req.body.order, 0, 100);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 删除阶段
app.delete('/api/phases/:phaseId', async (req, res) => {
  try {
    const idx = state.phases.findIndex(p => p.id === req.params.phaseId);
    if (idx < 0) return res.status(404).json({ error: '阶段不存在' });
    state.phases.splice(idx, 1);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 新增任务
app.post('/api/phases/:phaseId/tasks', async (req, res) => {
  try {
    const phase = findPhase(req.params.phaseId);
    if (!phase) return res.status(404).json({ error: '阶段不存在' });
    const b = req.body || {};
    const newTask = {
      id: genTaskId(),
      name: sanitizeString(b.name || '新任务', 200),
      status: 'pending',
      plannedStart: sanitizeString(b.plannedStart || '', 10),
      plannedEnd: sanitizeString(b.plannedEnd || '', 10),
      actualStart: null,
      actualEnd: null,
      duration: sanitizeString(b.duration || '', 20),
      linkedBudgetItems: [],
      note: sanitizeString(b.note || '', 1000),
      checklist: []
    };
    phase.tasks.push(newTask);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true, task: newTask });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 更新任务
app.patch('/api/phases/:phaseId/tasks/:taskId', async (req, res) => {
  try {
    const { phase, task } = findPhaseTask(req.params.phaseId, req.params.taskId);
    if (!task) return res.status(404).json({ error: '任务不存在' });
    const b = req.body || {};
    if (b.name !== undefined) task.name = sanitizeString(b.name, 200);
    if (b.status !== undefined && ['pending','in_progress','done','skipped'].includes(b.status)) task.status = b.status;
    if (b.plannedStart !== undefined) task.plannedStart = sanitizeString(b.plannedStart, 10);
    if (b.plannedEnd !== undefined) task.plannedEnd = sanitizeString(b.plannedEnd, 10);
    if (b.actualStart !== undefined) task.actualStart = b.actualStart ? sanitizeString(b.actualStart, 10) : null;
    if (b.actualEnd !== undefined) task.actualEnd = b.actualEnd ? sanitizeString(b.actualEnd, 10) : null;
    if (b.duration !== undefined) task.duration = sanitizeString(b.duration, 20);
    if (b.note !== undefined) task.note = sanitizeString(b.note, 1000);
    if (b.linkedBudgetItems !== undefined && Array.isArray(b.linkedBudgetItems)) {
      task.linkedBudgetItems = b.linkedBudgetItems.map(id => sanitizeString(id, 50));
    }
    if (b.checklist !== undefined && Array.isArray(b.checklist)) {
      task.checklist = b.checklist.map(c => ({
        text: sanitizeString(c.text || '', 200),
        done: !!c.done
      }));
    }
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true, task });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 删除任务
app.delete('/api/phases/:phaseId/tasks/:taskId', async (req, res) => {
  try {
    const phase = findPhase(req.params.phaseId);
    if (!phase) return res.status(404).json({ error: '阶段不存在' });
    const idx = phase.tasks.findIndex(t => t.id === req.params.taskId);
    if (idx < 0) return res.status(404).json({ error: '任务不存在' });
    phase.tasks.splice(idx, 1);
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 重置所有数据
app.post('/api/reset', async (req, res) => {
  try {
    // 先备份现状
    await createBackup();
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    state.phases = createDefaultPhases();
    await persistState();
    sseBroadcast('state-changed', { clientId: getClientId(req) });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 手动触发备份
app.post('/api/backup', async (req, res) => {
  try {
    await createBackup();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// SSE 端点 - 实时推送
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // nginx 不缓冲
  res.flushHeaders();

  const clientId = req.query.clientId || ('sse_' + (++clientIdCounter));
  const client = { clientId, res };
  sseClients.add(client);

  // 握手
  sseSend(client, 'connected', { clientId, serverTime: Date.now() });
  broadcastClientCount();

  req.on('close', () => {
    sseClients.delete(client);
    broadcastClientCount();
  });
});

// ========= 启动 =========
async function start() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await loadState();

  // 定时备份
  setInterval(createBackup, BACKUP_INTERVAL_MS);

  // 启动时先做一次备份（如果已有数据文件）
  if (fsSync.existsSync(DATA_FILE)) {
    await createBackup();
  }

  const server = http.createServer(app);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`╔════════════════════════════════════════╗`);
    console.log(`║  装修预算管家 服务已启动               ║`);
    console.log(`║  端口: ${String(PORT).padEnd(32)}║`);
    console.log(`║  数据目录: ${path.basename(DATA_DIR).padEnd(28)}║`);
    console.log(`╚════════════════════════════════════════╝`);
  });

  // 优雅退出
  const shutdown = async () => {
    console.log('\n正在关闭...');
    // 等待所有写入完成
    await writeQueue;
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch(e => {
  console.error('启动失败:', e);
  process.exit(1);
});
