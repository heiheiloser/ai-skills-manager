const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const { detectTools, getSkillsSourcePath, getAvailableSkills } = require('../utils');

/**
 * 查看当前注册状态
 */
async function status() {
  console.log(chalk.blue('\n📊 AI Skills Manager 状态\n'));

  // 1. Skills 源目录状态
  const skillsSourcePath = getSkillsSourcePath();

  if (!fs.existsSync(skillsSourcePath)) {
    console.log(chalk.red('❌ Skills 目录不存在'));
    console.log(chalk.gray('   请先运行:'), chalk.cyan('ai-skills init\n'));
    return;
  }

  const availableSkills = getAvailableSkills();
  console.log(chalk.green('✓ Skills 源目录:'), chalk.gray(skillsSourcePath));
  console.log(chalk.gray(`  可用 skills: ${availableSkills.length} 个\n`));

  // 2. 检测 AI 工具
  const detectedTools = await detectTools();

  if (detectedTools.length === 0) {
    console.log(chalk.yellow('⚠️  未检测到支持的 AI 工具\n'));
    return;
  }

  console.log(chalk.blue('🤖 已检测到的 AI 工具:\n'));

  // 3. 检查每个工具的注册状态
  for (const tool of detectedTools) {
    console.log(chalk.green(`  • ${tool.displayName}`));
    console.log(chalk.gray(`    路径: ${tool.path}`));

    if (!fs.existsSync(tool.path)) {
      console.log(chalk.gray('    状态: 目录不存在\n'));
      continue;
    }

    // 统计软链接
    const entries = fs.readdirSync(tool.path);
    const symlinks = [];
    const localSkills = [];

    for (const entry of entries) {
      if (entry.startsWith('.')) continue;

      const entryPath = path.join(tool.path, entry);

      try {
        const stats = fs.lstatSync(entryPath);

        if (stats.isSymbolicLink()) {
          const linkTarget = fs.readlinkSync(entryPath);
          const resolvedTarget = path.resolve(path.dirname(entryPath), linkTarget);

          // 检查是否指向 ~/.agents/skills
          if (resolvedTarget.startsWith(skillsSourcePath)) {
            symlinks.push(entry);
          }
        } else if (stats.isDirectory()) {
          localSkills.push(entry);
        }
      } catch (error) {
        // 忽略错误
      }
    }

    if (symlinks.length > 0) {
      console.log(chalk.green(`    已注册: ${symlinks.length} 个 skills`));
      if (symlinks.length <= 5) {
        symlinks.forEach(s => console.log(chalk.gray(`      - ${s}`)));
      } else {
        symlinks.slice(0, 3).forEach(s => console.log(chalk.gray(`      - ${s}`)));
        console.log(chalk.gray(`      ... 还有 ${symlinks.length - 3} 个`));
      }
    } else {
      console.log(chalk.gray('    已注册: 0 个 skills'));
    }

    if (localSkills.length > 0) {
      console.log(chalk.cyan(`    本地 skills: ${localSkills.length} 个`));
    }

    console.log();
  }
}

module.exports = status;
