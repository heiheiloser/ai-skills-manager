const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const inquirer = require('inquirer');
const { detectTools, getSkillsSourcePath, getAvailableSkills, ensureDir } = require('../utils');

/**
 * 注册 skills 到 AI 工具
 */
async function register(options) {
  console.log(chalk.blue('📦 注册 AI Skills\n'));

  // 1. 检查 skills 源目录是否存在
  const skillsSourcePath = getSkillsSourcePath();
  if (!fs.existsSync(skillsSourcePath)) {
    console.log(chalk.red('❌ Skills 目录不存在'));
    console.log(chalk.gray('   请先运行:'), chalk.cyan('ai-skills init'));
    return;
  }

  // 2. 检测 AI 工具
  const spinner = ora('正在检测已安装的 AI 工具...').start();
  const detectedTools = await detectTools();
  spinner.stop();

  if (detectedTools.length === 0) {
    console.log(chalk.red('❌ 未检测到支持的 AI 工具'));
    console.log(chalk.gray('\n支持的工具: Claude Code, Cursor, Cline, Windsurf'));
    return;
  }

  console.log(chalk.green(`✓ 检测到 ${detectedTools.length} 个 AI 工具:\n`));
  detectedTools.forEach((t, i) => {
    console.log(chalk.gray(`  ${i + 1}. ${t.displayName} (${t.path})`));
  });
  console.log();

  // 3. 选择要注册的工具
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
    // 交互式选择
    const { tools } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'tools',
        message: '选择要注册 skills 的工具:',
        choices: detectedTools.map(t => ({
          name: `${t.displayName} (${t.path})`,
          value: t.name,
          checked: true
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

  console.log(chalk.green(`✓ 已选择: ${selectedTools.map(t => t.displayName).join(', ')}\n`));

  // 4. 获取要注册的 skills
  const allSkills = getAvailableSkills();

  if (allSkills.length === 0) {
    console.log(chalk.red('❌ 没有可用的 skills'));
    return;
  }

  const skillsToRegister = options.skills
    ? options.skills.split(',').map(s => s.trim())
    : allSkills;

  // 验证指定的 skills 是否存在
  if (options.skills) {
    const invalidSkills = skillsToRegister.filter(s => !allSkills.includes(s));
    if (invalidSkills.length > 0) {
      console.log(chalk.red('❌ 以下 skills 不存在:'), invalidSkills.join(', '));
      return;
    }
  }

  // 5. 显示即将注册的 skills
  console.log(chalk.blue(`📦 准备注册 ${skillsToRegister.length} 个 skills:`));
  skillsToRegister.forEach(s => console.log(chalk.gray(`  - ${s}`)));
  console.log();

  // 6. 确认（除非使用 --yes 或 --dry-run）
  if (!options.yes && !options.dryRun) {
    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '确认注册这些 skills?',
        default: true
      }
    ]);

    if (!confirm) {
      console.log(chalk.gray('已取消'));
      return;
    }
  }

  if (options.dryRun) {
    console.log(chalk.yellow('🔍 预览模式（不会实际执行）\n'));
  }

  // 7. 执行注册
  for (const tool of selectedTools) {
    console.log(chalk.blue(`\n✓ 正在注册到 ${tool.displayName}...`));

    // 确保目标目录存在
    if (!options.dryRun) {
      ensureDir(tool.path);
    }

    let successCount = 0;
    let skipCount = 0;

    for (const skill of skillsToRegister) {
      const src = path.join(skillsSourcePath, skill);
      const dest = path.join(tool.path, skill);

      // 检查是否已存在
      if (fs.existsSync(dest)) {
        const stats = fs.lstatSync(dest);

        if (stats.isSymbolicLink()) {
          if (options.force) {
            if (!options.dryRun) {
              fs.unlinkSync(dest);
            }
            console.log(chalk.gray(`  ↻ 覆盖: ${skill}`));
          } else {
            console.log(chalk.gray(`  ⏭  已存在（软链接）: ${skill}`));
            skipCount++;
            continue;
          }
        } else {
          // 真实文件夹，跳过以保护用户的本地 skill
          console.log(chalk.yellow(`  ⏭  跳过（本地 skill）: ${skill}`));
          skipCount++;
          continue;
        }
      }

      // 创建软链接
      if (!options.dryRun) {
        try {
          fs.symlinkSync(src, dest);
          successCount++;
        } catch (error) {
          console.log(chalk.red(`  ✗ 失败: ${skill} - ${error.message}`));
        }
      } else {
        console.log(chalk.gray(`  → ${skill}`));
        successCount++;
      }
    }

    if (!options.dryRun) {
      console.log(chalk.green(`  ✓ 已注册 ${successCount} 个 skills${skipCount > 0 ? `，跳过 ${skipCount} 个` : ''}`));
    }
  }

  if (!options.dryRun) {
    console.log(chalk.green(`\n🎉 完成! 已成功注册到 ${selectedTools.length} 个 AI 工具`));
  } else {
    console.log(chalk.yellow('\n🔍 预览完成'));
  }
}

module.exports = register;
