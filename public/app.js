/* ============================================
   OhMyOpenAgent 配置编辑器 - 逻辑
   ============================================ */

// ---------- 状态 ----------
let state = {
  config: null,          // oh-my-openagent.json
  opencodeConfig: null,  // opencode.json
  providers: [],         // 可用 provider 模型列表
  zenModels: [],         // Zen 免费模型列表
  dirty: false,          // 是否有未保存修改
  currentTab: 'agents',
  savedAgentConfig: null, // 用于判断是否修改过
};

// ---------- API ----------
const API = {
  async getConfig() {
    const res = await fetch('/api/config');
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  },
  async saveConfig(config) {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    return data;
  },
  async getOpenCodeConfig() {
    const res = await fetch('/api/opencode-config');
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  },
  async saveOpenCodeConfig(config) {
    const res = await fetch('/api/opencode-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    return await res.json();
  },
  async getProviders() {
    const res = await fetch('/api/providers');
    const data = await res.json();
    return data.providers || [];
  },
  async getZenModels() {
    const res = await fetch('/api/zen-models');
    const data = await res.json();
    return data.models || [];
  }
};

// ---------- Toast ----------
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ---------- 初始化 ----------
async function init() {
  try {
    const [config, opencodeConfig, providers, zenModels] = await Promise.all([
      API.getConfig(),
      API.getOpenCodeConfig(),
      API.getProviders(),
      API.getZenModels(),
    ]);
    state.config = config;
    state.opencodeConfig = opencodeConfig;
    state.providers = providers;
    state.zenModels = zenModels;
    state.savedAgentConfig = JSON.stringify(config);
    renderTab(state.currentTab);
    document.getElementById('status-badge').textContent = '已就绪';
  } catch (err) {
    document.getElementById('status-badge').textContent = '加载失败';
    document.getElementById('status-badge').className = 'status-badge error';
    document.getElementById('main-content').innerHTML = `
      <div class="empty-state">
        <div class="icon">⚠️</div>
        <h3>配置加载失败</h3>
        <p>${err.message}</p>
        <button class="btn btn-primary" style="margin-top:16px" onclick="init()">重试</button>
      </div>
    `;
  }
}

// ---------- Tab 切换 ----------
function switchTab(name) {
  state.currentTab = name;
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.tab === name);
  });
  renderTab(name);
}

// ---------- 脏状态 ----------
function markDirty() {
  state.dirty = true;
  document.getElementById('status-badge').textContent = '未保存';
  document.getElementById('status-badge').className = 'status-badge dirty';
}

function markClean() {
  state.dirty = false;
  document.getElementById('status-badge').textContent = '已保存';
  document.getElementById('status-badge').className = 'status-badge';
  setTimeout(() => {
    document.getElementById('status-badge').textContent = '已就绪';
  }, 2000);
}

// ---------- 获取所有模型选项（provider + zen） ----------
function getAllModelOptions() {
  const options = [];
  for (const p of state.providers) {
    options.push({ id: p.id, label: p.id, group: p.provider });
  }
  for (const m of state.zenModels) {
    options.push({ id: m.id, label: `${m.id} (${m.cost})`, group: 'opencode' });
  }
  return options;
}

// ---------- 渲染 Tab ----------
function renderTab(name) {
  const container = document.getElementById('main-content');
  switch (name) {
    case 'agents': renderAgents(container); break;
    case 'categories': renderCategories(container); break;
    case 'opencode': renderOpenCode(container); break;
    case 'raw': renderRaw(container); break;
    case 'models': renderModels(container); break;
    case 'about': renderAbout(container); break;
    default: renderAgents(container);
  }
}

// ============================
//   Agent 渲染
// ============================
function renderAgents(container) {
  const agents = state.config.agents || {};
  const agentIcons = {
    sisyphus: '🧠', hephaestus: '⚒️', oracle: '🔮', explore: '🔍',
    prometheus: '🔥', metis: '🔎', momus: '⚖️', atlas: '🌍',
    'multimodal-looker': '👁️', 'sisyphus-junior': '🤖'
  };
  const agentDescs = {
    sisyphus: '主编排器，分解任务并调度',
    hephaestus: '自主深度执行，给目标不给配方',
    oracle: '只读架构顾问，复杂问题诊断',
    explore: '快速代码库搜索',
    prometheus: '战略规划，面试式需求分析',
    metis: '缺口分析，捕获计划遗漏',
    momus: '计划评审，验证可执行性',
    atlas: '计划执行指挥',
    'multimodal-looker': '多模态分析',
    'sisyphus-junior': '专注任务执行'
  };

  container.innerHTML = `
    <div class="tab-content">
      <div class="tab-header">
        <h2>🤖 智能体配置</h2>
        <p>管理每个智能体的模型分配和降级策略</p>
      </div>
      <div class="agent-grid">
        ${Object.entries(agents).map(([name, agent]) => `
          <div class="card">
            <div class="card-header">
              <div class="card-title">
                ${agentIcons[name] || '🤖'}
                <span style="text-transform:capitalize">${name.replace('-', ' ')}</span>
                <code>${name}</code>
              </div>
            </div>
            <div class="card-subtitle" style="margin-top:-8px;margin-bottom:14px;color:var(--text-muted);font-size:12px">
              ${agentDescs[name] || ''}
            </div>
            <div class="form-group">
              <label class="form-label">主模型</label>
              ${modelSelect(name, 'model', agent.model)}
            </div>
            ${agent.variant ? `
            <div class="form-group">
              <label class="form-label">变体 (Variant)</label>
              ${variantSelect(name, agent.variant)}
            </div>` : ''}
            <div class="form-group">
              <label class="form-label">降级模型 (Fallback)</label>
              <div class="fallback-list" id="fallback-${name}">
                ${(agent.fallback_models || []).map((fb, i) => `
                  <span class="fallback-item">
                    ${modelSelect(name, `fallback_${i}`, fb.model)}
                    <button class="remove-btn" onclick="removeFallback('${name}', ${i})" title="移除">&times;</button>
                  </span>
                `).join('')}
                <button class="btn btn-secondary btn-sm" onclick="addFallback('${name}')">+ 添加</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ---------- Model 下拉 ----------
function modelSelect(agentName, field, current) {
  const allModels = getAllModelOptions();
  const groups = {};
  for (const m of allModels) {
    if (!groups[m.group]) groups[m.group] = [];
    groups[m.group].push(m);
  }

  let html = `<select class="form-select" onchange="updateAgentModel('${agentName}','${field}',this.value)">`;
  for (const [group, models] of Object.entries(groups)) {
    html += `<optgroup label="${group}">`;
    for (const m of models) {
      const sel = m.id === current ? 'selected' : '';
      html += `<option value="${m.id}" ${sel}>${m.label}</option>`;
    }
    html += `</optgroup>`;
  }
  // 允许自定义输入（非列表中的模型）
  if (current && !allModels.find(m => m.id === current)) {
    html += `<optgroup label="当前值">
      <option value="${current}" selected>${current}</option>
    </optgroup>`;
  }
  html += `</select>`;
  return html;
}

// ---------- Variant 下拉 ----------
function variantSelect(agentName, current) {
  const variants = ['', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
  let html = `<select class="form-select variant-select" onchange="updateAgentVariant('${agentName}',this.value)">`;
  html += `<option value="">-</option>`;
  for (const v of variants) {
    if (!v) continue;
    const sel = v === current ? 'selected' : '';
    html += `<option value="${v}" ${sel}>${v}</option>`;
  }
  html += `</select>`;
  return html;
}

// ---------- Agent 更新 ----------
function updateAgentModel(agentName, field, value) {
  if (field === 'model') {
    state.config.agents[agentName].model = value;
  } else if (field.startsWith('fallback_')) {
    const idx = parseInt(field.replace('fallback_', ''));
    if (state.config.agents[agentName].fallback_models) {
      state.config.agents[agentName].fallback_models[idx].model = value;
    }
  }
  markDirty();
}

function updateAgentVariant(agentName, value) {
  if (value) {
    state.config.agents[agentName].variant = value;
  } else {
    delete state.config.agents[agentName].variant;
  }
  markDirty();
}

function addFallback(agentName) {
  if (!state.config.agents[agentName].fallback_models) {
    state.config.agents[agentName].fallback_models = [];
  }
  state.config.agents[agentName].fallback_models.push({ model: 'opencode/big-pickle' });
  markDirty();
  renderTab(state.currentTab);
}

function removeFallback(agentName, idx) {
  state.config.agents[agentName].fallback_models.splice(idx, 1);
  markDirty();
  renderTab(state.currentTab);
}

// ============================
//   Categories 渲染
// ============================
function renderCategories(container) {
  const categories = state.config.categories || {};
  const catDescs = {
    'visual-engineering': '前端/UI/UX/设计/样式/动画',
    'ultrabrain': '硬核逻辑、架构决策',
    'deep': '自主问题解决，深入研究和执行',
    'artistry': '创意设计、非常规方案',
    'quick': '单文件修改、简单改动',
    'unspecified-low': '不匹配其他分类，低复杂度',
    'unspecified-high': '不匹配其他分类，高复杂度',
    'writing': '文档、散文、技术写作'
  };

  container.innerHTML = `
    <div class="tab-content">
      <div class="tab-header">
        <h2>📂 分类委托配置</h2>
        <p>按任务类型路由到不同的模型</p>
      </div>
      <div class="agent-grid">
        ${Object.entries(categories).map(([name, cat]) => `
          <div class="card">
            <div class="card-header">
              <div class="card-title">
                <code>${name}</code>
              </div>
            </div>
            <div class="card-subtitle" style="margin-top:-8px;margin-bottom:14px;color:var(--text-muted);font-size:12px">
              ${catDescs[name] || ''}
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">主模型</label>
                ${modelSelectForCategory(name, 'model', cat.model)}
              </div>
              ${cat.variant ? `
              <div class="form-group">
                <label class="form-label">变体</label>
                ${variantSelectForCategory(name, cat.variant)}
              </div>` : `
              <div class="form-group">
                <label class="form-label">变体</label>
                ${variantSelectForCategory(name, '')}
              </div>`}
            </div>
            <div class="form-group">
              <label class="form-label">降级模型</label>
              <div class="fallback-list" id="cat-fallback-${name}">
                ${(cat.fallback_models || []).map((fb, i) => `
                  <span class="fallback-item">
                    ${modelSelectForCategory(name, `fallback_${i}`, fb.model)}
                    <button class="remove-btn" onclick="removeCatFallback('${name}', ${i})" title="移除">&times;</button>
                  </span>
                `).join('')}
                <button class="btn btn-secondary btn-sm" onclick="addCatFallback('${name}')">+ 添加</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function modelSelectForCategory(catName, field, current) {
  const allModels = getAllModelOptions();
  const groups = {};
  for (const m of allModels) {
    if (!groups[m.group]) groups[m.group] = [];
    groups[m.group].push(m);
  }

  let html = `<select class="form-select" onchange="updateCatModel('${catName}','${field}',this.value)">`;
  for (const [group, models] of Object.entries(groups)) {
    html += `<optgroup label="${group}">`;
    for (const m of models) {
      const sel = m.id === current ? 'selected' : '';
      html += `<option value="${m.id}" ${sel}>${m.label}</option>`;
    }
    html += `</optgroup>`;
  }
  if (current && !allModels.find(m => m.id === current)) {
    html += `<optgroup label="当前值"><option value="${current}" selected>${current}</option></optgroup>`;
  }
  html += `</select>`;
  return html;
}

function variantSelectForCategory(catName, current) {
  const variants = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
  let html = `<select class="form-select variant-select" onchange="updateCatVariant('${catName}',this.value)">`;
  html += `<option value="">-</option>`;
  for (const v of variants) {
    const sel = v === current ? 'selected' : '';
    html += `<option value="${v}" ${sel}>${v}</option>`;
  }
  html += `</select>`;
  return html;
}

function updateCatModel(catName, field, value) {
  if (field === 'model') {
    state.config.categories[catName].model = value;
  } else if (field.startsWith('fallback_')) {
    const idx = parseInt(field.replace('fallback_', ''));
    if (state.config.categories[catName].fallback_models) {
      state.config.categories[catName].fallback_models[idx].model = value;
    }
  }
  markDirty();
}

function updateCatVariant(catName, value) {
  if (value) {
    state.config.categories[catName].variant = value;
  } else {
    delete state.config.categories[catName].variant;
  }
  markDirty();
}

function addCatFallback(catName) {
  if (!state.config.categories[catName].fallback_models) {
    state.config.categories[catName].fallback_models = [];
  }
  state.config.categories[catName].fallback_models.push({ model: 'opencode/big-pickle' });
  markDirty();
  renderTab(state.currentTab);
}

function removeCatFallback(catName, idx) {
  state.config.categories[catName].fallback_models.splice(idx, 1);
  markDirty();
  renderTab(state.currentTab);
}

// ============================
//   OpenCode 配置渲染
// ============================
function renderOpenCode(container) {
  const oc = state.opencodeConfig;
  container.innerHTML = `
    <div class="tab-content">
      <div class="tab-header">
        <h2>⚙️ OpenCode 配置</h2>
        <p>opencode.json - Provider 和插件设置</p>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">🔌 已注册插件</div>
        </div>
        <div class="fallback-list">
          ${(oc.plugin || []).map(p => `
            <span class="fallback-item">
              <code>${p}</code>
              <button class="remove-btn" onclick="removePlugin(${oc.plugin.indexOf(p)})" title="移除">&times;</button>
            </span>
          `).join('')}
          <button class="btn btn-secondary btn-sm" onclick="addPlugin()">+ 添加插件</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">🏭 Provider 配置</div>
        </div>
        ${oc.provider ? Object.entries(oc.provider).map(([name, prov]) => `
          <div class="collapse-header open" onclick="this.classList.toggle('open');this.nextElementSibling.classList.toggle('open')">
            <strong style="font-family:var(--font-mono)">${name}</strong>
            <span class="collapse-arrow">▶</span>
          </div>
          <div class="collapse-body">
            <div class="form-group">
              <label class="form-label">NPM 包</label>
              <input class="form-input" value="${prov.npm || ''}" disabled />
            </div>
            <div class="form-group">
              <label class="form-label">Base URL</label>
              <input class="form-input" value="${prov.options?.baseURL || ''}" disabled />
            </div>
            <div class="form-group">
              <label class="form-label">模型列表</label>
              ${prov.models ? Object.entries(prov.models).map(([mName, mConfig]) => `
                <div style="display:flex;align-items:center;gap:8px;padding:4px 0;font-family:var(--font-mono);font-size:12px">
                  <span class="tag tag-green">${name}/${mName}</span>
                  <span style="color:var(--text-muted)">→ ${mConfig.name || mName}</span>
                </div>
              `).join('') : '<span style="color:var(--text-muted)">无模型</span>'}
            </div>
          </div>
        `).join('') : '<span style="color:var(--text-muted)">未配置 Provider</span>'}
      </div>
    </div>
  `;
}

function removePlugin(idx) {
  state.opencodeConfig.plugin.splice(idx, 1);
  markDirty();
  renderTab('opencode');
  showToast('插件已移除，保存后生效', 'info');
}

function addPlugin() {
  const name = prompt('输入插件名称（如 oh-my-openagent@latest）：');
  if (name) {
    if (!state.opencodeConfig.plugin) state.opencodeConfig.plugin = [];
    state.opencodeConfig.plugin.push(name);
    markDirty();
    renderTab('opencode');
    showToast('插件已添加，保存后生效', 'info');
  }
}

// ============================
//   原始 JSON 渲染
// ============================
function renderRaw(container) {
  const json = JSON.stringify(state.config, null, 2);
  container.innerHTML = `
    <div class="tab-content">
      <div class="tab-header">
        <h2>📝 原始 JSON</h2>
        <p>直接编辑 oh-my-openagent.json</p>
      </div>
      <textarea class="json-editor" id="json-editor" oninput="onRawEdit()">${escapeHtml(json)}</textarea>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn btn-secondary" onclick="formatJson()">格式化</button>
        <button class="btn btn-secondary" onclick="renderTab('agents')">← 返回可视化编辑</button>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function onRawEdit() {
  markDirty();
}

function formatJson() {
  const editor = document.getElementById('json-editor');
  try {
    const parsed = JSON.parse(editor.value);
    editor.value = JSON.stringify(parsed, null, 2);
    state.config = parsed;
    showToast('JSON 格式化成功', 'success');
  } catch (e) {
    showToast('JSON 格式错误：' + e.message, 'error');
  }
}

// ============================
//   可用模型 渲染
// ============================
function renderModels(container) {
  const allModels = getAllModelOptions();
  const groups = {};
  for (const m of allModels) {
    const g = m.group === 'opencode' ? 'OpenCode Zen' : m.group;
    if (!groups[g]) groups[g] = [];
    groups[g].push(m);
  }

  const zenFree = state.zenModels;

  container.innerHTML = `
    <div class="tab-content">
      <div class="tab-header">
        <h2>🔌 可用模型</h2>
        <p>当前可用的 provider 模型和 OpenCode Zen 免费模型</p>
      </div>

      ${Object.entries(groups).map(([group, models]) => `
      <div class="card" style="margin-bottom:16px">
        <div class="card-header">
          <div class="card-title">${group === 'OpenCode Zen' ? '☁️' : '🏭'} ${group}</div>
          <span class="tag tag-blue">${models.length} 个模型</span>
        </div>
        <table class="model-table">
          <thead><tr>
            <th>模型 ID</th>
            <th>Provider</th>
          </tr></thead>
          <tbody>
            ${models.map(m => `
            <tr>
              <td><span class="model-id">${m.id}</span></td>
              <td><span class="model-provider">${m.group}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`).join('')}

      <div class="card">
        <div class="card-header">
          <div class="card-title">🆓 OpenCode Zen 免费模型</div>
        </div>
        <table class="model-table">
          <thead><tr>
            <th>模型 ID</th>
            <th>说明</th>
            <th>费用</th>
          </tr></thead>
          <tbody>
            ${zenFree.map(m => `
            <tr>
              <td><span class="model-id">${m.id}</span></td>
              <td>${m.desc}</td>
              <td><span class="tag tag-green">${m.cost}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ============================
//   关于 渲染
// ============================
function renderAbout(container) {
  container.innerHTML = `
    <div class="tab-content">
      <div class="tab-header">
        <h2>ℹ️ 关于</h2>
        <p>OhMyOpenAgent 配置编辑器</p>
      </div>
      <div class="card about-section">
        <div class="about-item">
          <span class="about-label">版本</span>
          <span class="about-value">1.0.0</span>
        </div>
        <div class="about-item">
          <span class="about-label">配置文件</span>
          <span class="about-value">oh-my-openagent.json</span>
        </div>
        <div class="about-item">
          <span class="about-label">配置文件路径</span>
          <span class="about-value">~/.config/opencode/</span>
        </div>
        <div class="about-item">
          <span class="about-label">已配置 Agent 数</span>
          <span class="about-value">${Object.keys(state.config.agents || {}).length}</span>
        </div>
        <div class="about-item">
          <span class="about-label">已配置 Category 数</span>
          <span class="about-value">${Object.keys(state.config.categories || {}).length}</span>
        </div>
        <div class="about-item">
          <span class="about-label">可用 Provider 模型</span>
          <span class="about-value">${state.providers.length}</span>
        </div>
        <div class="about-item">
          <span class="about-label">Zen 免费模型</span>
          <span class="about-value">${state.zenModels.length}</span>
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-header">
          <div class="card-title">⌨️ 快捷键</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px">
          <div><code style="background:var(--border)">Ctrl+S</code> 保存配置</div>
        </div>
      </div>
    </div>
  `;
}

// ============================
//   保存配置
// ============================
async function saveConfig() {
  // 如果当前在 raw tab，先解析编辑器内容
  if (state.currentTab === 'raw') {
    const editor = document.getElementById('json-editor');
    if (editor) {
      try {
        state.config = JSON.parse(editor.value);
      } catch (e) {
        showToast('JSON 格式错误，请修正后再保存', 'error');
        return;
      }
    }
  }

  try {
    // 保存 oh-my-openagent.json
    const result = await API.saveConfig(state.config);
    if (!result.success) throw new Error(result.error);

    // 如果有修改 opencode 配置
    if (state.opencodeConfig) {
      await API.saveOpenCodeConfig(state.opencodeConfig);
    }

    state.savedAgentConfig = JSON.stringify(state.config);
    markClean();
    showToast('✅ 配置已保存！重启 opencode 生效', 'success');
  } catch (err) {
    showToast('保存失败：' + err.message, 'error');
  }
}

// ---------- Ctrl+S 快捷键 ----------
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    saveConfig();
  }
});

// ---------- 启动 ----------
init();
