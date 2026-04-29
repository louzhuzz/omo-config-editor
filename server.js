const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3456;

// 配置文件路径
const CONFIG_DIR = path.join(process.env.HOME || process.env.USERPROFILE, '.config', 'opencode');
const OPENAGENT_CONFIG = path.join(CONFIG_DIR, 'oh-my-openagent.json');
const OPENCODE_CONFIG = path.join(CONFIG_DIR, 'opencode.json');

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// 读取 oh-my-openagent.json
app.get('/api/config', (req, res) => {
  try {
    if (!fs.existsSync(OPENAGENT_CONFIG)) {
      return res.status(404).json({ error: 'oh-my-openagent.json 未找到' });
    }
    const data = fs.readFileSync(OPENAGENT_CONFIG, 'utf-8');
    res.json({ success: true, data: JSON.parse(data) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 保存 oh-my-openagent.json
app.post('/api/config', (req, res) => {
  try {
    const data = JSON.stringify(req.body, null, 2);
    fs.writeFileSync(OPENAGENT_CONFIG, data, 'utf-8');
    res.json({ success: true, message: '配置已保存' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 读取 opencode.json
app.get('/api/opencode-config', (req, res) => {
  try {
    if (!fs.existsSync(OPENCODE_CONFIG)) {
      return res.status(404).json({ error: 'opencode.json 未找到' });
    }
    const data = fs.readFileSync(OPENCODE_CONFIG, 'utf-8');
    res.json({ success: true, data: JSON.parse(data) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 保存 opencode.json
app.post('/api/opencode-config', (req, res) => {
  try {
    const data = JSON.stringify(req.body, null, 2);
    fs.writeFileSync(OPENCODE_CONFIG, data, 'utf-8');
    res.json({ success: true, message: 'OpenCode 配置已保存' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取可用 provider 模型列表
app.get('/api/providers', (req, res) => {
  try {
    if (!fs.existsSync(OPENCODE_CONFIG)) {
      return res.json({ success: true, providers: [] });
    }
    const raw = fs.readFileSync(OPENCODE_CONFIG, 'utf-8');
    const config = JSON.parse(raw);
    const providers = [];

    if (config.provider) {
      for (const [providerName, providerConfig] of Object.entries(config.provider)) {
        if (providerConfig.models) {
          for (const modelName of Object.keys(providerConfig.models)) {
            providers.push({
              id: `${providerName}/${modelName}`,
              provider: providerName,
              model: modelName
            });
          }
        }
      }
    }
    res.json({ success: true, providers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 已知的 OpenCode Zen 免费模型列表
app.get('/api/zen-models', (req, res) => {
  const freeModels = [
    { id: 'opencode/big-pickle', name: 'Big Pickle', cost: '免费', desc: 'Stealth 模型' },
    { id: 'opencode/minimax-m2.5-free', name: 'MiniMax M2.5 Free', cost: '免费', desc: '限时免费' },
    { id: 'opencode/gpt-5-nano', name: 'GPT 5 Nano', cost: '免费', desc: '轻量模型' },
    { id: 'opencode/ling-2.6-flash', name: 'Ling 2.6 Flash Free', cost: '免费', desc: '限时免费' },
    { id: 'opencode/hy3-preview-free', name: 'Hy3 Preview Free', cost: '免费', desc: '限时免费' },
    { id: 'opencode/nemotron-3-super-free', name: 'Nemotron 3 Super Free', cost: '免费', desc: '尝试用途' }
  ];
  res.json({ success: true, models: freeModels });
});

app.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════╗`);
  console.log(`║  OhMyOpenAgent 配置编辑器                ║`);
  console.log(`║  已启动: http://localhost:${PORT}         ║`);
  console.log(`║  配置目录: ${CONFIG_DIR}   ║`);
  console.log(`╚══════════════════════════════════════════╝`);
});
