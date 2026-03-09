const chalk = require('chalk');
const { getAvailableSkills, getSkillsSourcePath } = require('../utils');
const fs = require('fs');
const path = require('path');

/**
 * 从 SKILL.md 中提取 frontmatter 的 description
 */
function extractDescription(content) {
  // 匹配 frontmatter (--- 之间的内容)
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);

  if (frontmatterMatch) {
    const frontmatter = frontmatterMatch[1];
    // 提取 description 字段
    const descMatch = frontmatter.match(/description:\s*(.+)/);
    if (descMatch) {
      return descMatch[1].trim();
    }
  }

  return null;
}

/**
 * 列出所有可用的 skills
 */
async function list(options = {}) {
  const skillsSourcePath = getSkillsSourcePath();

  if (!fs.existsSync(skillsSourcePath)) {
    console.log(chalk.red('❌ Skills 目录不存在'));
    console.log(chalk.gray('   请先运行:'), chalk.cyan('ai-skills init'));
    return;
  }

  const skills = getAvailableSkills();

  if (skills.length === 0) {
    console.log(chalk.yellow('⚠️  没有可用的 skills'));
    return;
  }

  console.log(chalk.blue(`\n📦 可用的 Skills (${skills.length} 个):\n`));

  // 读取所有 skills 的信息
  const skillsInfo = [];
  for (const skill of skills) {
    const skillPath = path.join(skillsSourcePath, skill);
    const skillMdPath = path.join(skillPath, 'SKILL.md');

    let description = '暂无描述';

    if (fs.existsSync(skillMdPath)) {
      try {
        const content = fs.readFileSync(skillMdPath, 'utf-8');
        const desc = extractDescription(content);
        if (desc) {
          description = desc;
        }
      } catch (error) {
        // 忽略读取错误
      }
    }

    skillsInfo.push({ name: skill, description });
  }

  // 核心 skills（优先显示）
  const coreSkills = [
    'workflow-orchestrator',
    'coding-implementation',
    'code-quality-gate',
    'code-review',
    'frontend-testing'
  ];

  // 分类显示
  const coreSkillsInfo = skillsInfo.filter(s => coreSkills.includes(s.name));
  const otherSkillsInfo = skillsInfo.filter(s => !coreSkills.includes(s.name));

  // 显示核心 skills
  if (coreSkillsInfo.length > 0) {
    console.log(chalk.bold.cyan('  核心 Skills:\n'));
    coreSkillsInfo.forEach((skill, index) => {
      console.log(chalk.green(`  ${index + 1}. ${skill.name}`));
      console.log(chalk.gray(`     ${skill.description}\n`));
    });
  }

  // 显示其他 skills
  if (otherSkillsInfo.length > 0) {
    console.log(chalk.bold.cyan('  其他 Skills:\n'));

    if (options.verbose) {
      // 详细模式：显示所有
      otherSkillsInfo.forEach((skill, index) => {
        console.log(chalk.green(`  ${coreSkillsInfo.length + index + 1}. ${skill.name}`));
        console.log(chalk.gray(`     ${skill.description}\n`));
      });
    } else {
      // 简洁模式：只显示前 3 个
      const displayCount = Math.min(3, otherSkillsInfo.length);
      otherSkillsInfo.slice(0, displayCount).forEach((skill, index) => {
        console.log(chalk.green(`  ${coreSkillsInfo.length + index + 1}. ${skill.name}`));
        console.log(chalk.gray(`     ${skill.description}\n`));
      });

      if (otherSkillsInfo.length > displayCount) {
        console.log(chalk.gray(`     ... 还有 ${otherSkillsInfo.length - displayCount} 个\n`));
      }
    }
  }

  // 提示
  if (!options.verbose && otherSkillsInfo.length > 3) {
    console.log(chalk.gray('💡 使用'), chalk.cyan('ai-skills list --verbose'), chalk.gray('查看完整列表'));
  }
  console.log(chalk.gray('💡 使用'), chalk.cyan('ai-skills info <skill-name>'), chalk.gray('查看详细信息\n'));
}

module.exports = list;
