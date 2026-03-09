const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * 检测已安装的 AI 工具
 */
async function detectTools() {
  const tools = [];

  const candidates = [
    {
      name: 'claude',
      displayName: 'Claude Code',
      path: path.join(os.homedir(), '.claude', 'skills'),
      checkPath: path.join(os.homedir(), '.claude')
    },
    {
      name: 'cursor',
      displayName: 'Cursor',
      path: path.join(os.homedir(), '.cursor', 'skills'),
      checkPath: path.join(os.homedir(), '.cursor')
    },
    {
      name: 'codex',
      displayName: 'CodeX',
      path: path.join(os.homedir(), '.codex', 'skills'),
      checkPath: path.join(os.homedir(), '.codex')
    },
    {
      name: 'opencode',
      displayName: 'OpenCode',
      path: path.join(os.homedir(), '.opencode', 'skills'),
      checkPath: path.join(os.homedir(), '.opencode')
    },
    {
      name: 'gemini',
      displayName: 'Gemini Code',
      path: path.join(os.homedir(), '.gemini', 'skills'),
      checkPath: path.join(os.homedir(), '.gemini')
    },
    {
      name: 'glm',
      displayName: 'GLM (智谱AI)',
      path: path.join(os.homedir(), '.glm', 'skills'),
      checkPath: path.join(os.homedir(), '.glm')
    },
    {
      name: 'cline',
      displayName: 'Cline',
      path: path.join(os.homedir(), '.cline', 'skills'),
      checkPath: path.join(os.homedir(), '.cline')
    },
    {
      name: 'windsurf',
      displayName: 'Windsurf',
      path: path.join(os.homedir(), '.windsurf', 'skills'),
      checkPath: path.join(os.homedir(), '.windsurf')
    },
    {
      name: 'aider',
      displayName: 'Aider',
      path: path.join(os.homedir(), '.aider', 'skills'),
      checkPath: path.join(os.homedir(), '.aider')
    },
    {
      name: 'continue',
      displayName: 'Continue',
      path: path.join(os.homedir(), '.continue', 'skills'),
      checkPath: path.join(os.homedir(), '.continue')
    },
    {
      name: 'copilot',
      displayName: 'GitHub Copilot',
      path: path.join(os.homedir(), '.copilot', 'skills'),
      checkPath: path.join(os.homedir(), '.copilot')
    },
    {
      name: 'tabnine',
      displayName: 'Tabnine',
      path: path.join(os.homedir(), '.tabnine', 'skills'),
      checkPath: path.join(os.homedir(), '.tabnine')
    }
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate.checkPath)) {
      tools.push(candidate);
    }
  }

  return tools;
}

/**
 * 获取 skills 源目录
 */
function getSkillsSourcePath() {
  return path.join(os.homedir(), '.agents', 'skills');
}

/**
 * 获取所有可用的 skills
 */
function getAvailableSkills() {
  const skillsPath = getSkillsSourcePath();

  if (!fs.existsSync(skillsPath)) {
    return [];
  }

  return fs.readdirSync(skillsPath)
    .filter(f => {
      const fullPath = path.join(skillsPath, f);
      return fs.statSync(fullPath).isDirectory() && !f.startsWith('.');
    });
}

/**
 * 确保目录存在
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

module.exports = {
  detectTools,
  getSkillsSourcePath,
  getAvailableSkills,
  ensureDir
};
