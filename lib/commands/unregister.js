const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const inquirer = require('inquirer');
const { detectTools, getSkillsSourcePath } = require('../utils');

/**
 * 取消注册 skills
 */
async function unregister(options) {
  console.log(chalk.blue('🗑️  取消注册 AI Skills\n'));

  // 1. 检测 AI 工具
  const detectedTools = await detectTools();

  if (detectedTools.length === 0) {
    console.log(chalk.red('❌ 未检测到支持的 AI 工具'));
    return;
  }

  // 2. 选择要取消注册的工具
  let selectedTools;

  if (options.all) {
    selectedTools = detectedTools;
  } else if (options.tools) {
    const toolNames = options.tools.split(',').map(t => t.trim());
    selectedTools = detectedTools.filter(t => toolNames.includes(t.name));

    if (selectedTools.length === 0) {
      console.log(chalk.red('❌ 未找到指定的工具'));
      return;
    }
  } else {
    const { tools } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'tools',
        message: '选择要取消注册的工具:',
        choices: detectedTools.map(t => ({
          name: `${t.displayName} (${t.path})`,
          value: t.name
        })),
        validate: (answer) => {
          if (answer.length === 0) {
            return '请至少选择一个工具';
          }
          return true;
        }
      }
    ]);

    selectedTools = detectedTools.filter(t => tools.includes(t.name));
  }

  // 3. 确认
  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: `确认从 ${selectedTools.map(t => t.displayName).join(', ')} 取消注册?`,
      default: false
    }
  ]);

  if (!confirm) {
    console.log(chalk.gray('已取消'));
    return;
  }

  // 4. 执行取消注册
  const skillsSourcePath = getSkillsSourcePath();

  for (const tool of selectedTools) {
    console.log(chalk.blue(`\n✓ 正在从 ${tool.displayName} 取消注册...`));

    if (!fs.existsSync(tool.path)) {
      console.log(chalk.gray('  目录不存在，跳过'));
      continue;
    }

    const entries = fs.readdirSync(tool.path);
    let removeCount = 0;

    for (const entry of entries) {
      const entryPath = path.join(tool.path, entry);

      try {
        const stats = fs.lstatSync(entryPath);

        // 只删除指向 ~/.agents/skills 的软链接
        if (stats.isSymbolicLink()) {
          const linkTarget = fs.readlinkSync(entryPath);
          const resolvedTarget = path.resolve(path.dirname(entryPath), linkTarget);

          if (resolvedTarget.startsWith(skillsSourcePath)) {
            fs.unlinkSync(entryPath);
            console.log(chalk.gray(`  ✓ 已删除: ${entry}`));
            removeCount++;
          }
        }
      } catch (error) {
        console.log(chalk.red(`  ✗ 失败: ${entry} - ${error.message}`));
      }
    }

    console.log(chalk.green(`  ✓ 已删除 ${removeCount} 个软链接`));
  }

  console.log(chalk.green('\n✅ 完成!'));
}

module.exports = unregister;
