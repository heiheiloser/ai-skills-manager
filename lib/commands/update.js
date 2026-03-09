const chalk = require('chalk');
const ora = require('ora');
const inquirer = require('inquirer');
const { detectTools, getSkillsSourcePath, getAvailableSkills } = require('../utils');
const fs = require('fs');
const path = require('path');

/**
 * 更新已注册的 skills
 */
async function update(options = {}) {
  const spinner = ora();

  // 检查 skills 源目录
  const skillsSourcePath = getSkillsSourcePath();
  if (!fs.existsSync(skillsSourcePath)) {
    console.log(chalk.red('❌ Skills 源目录不存在'));
    console.log(chalk.gray('   请先运行:'), chalk.cyan('ai-skills init'));
    return;
  }

  // 检测已安装的 AI 工具
  spinner.start('检测已安装的 AI 工具...');
  const tools = await detectTools();
  spinner.succeed(`检测到 ${tools.length} 个 AI 工具`);

  if (tools.length === 0) {
    console.log(chalk.yellow('\n⚠️  未检测到已安装的 AI 工具'));
    return;
  }

  // 过滤出已注册的工具
  const registeredTools = tools.filter(tool => {
    if (!fs.existsSync(tool.path)) return false;
    const files = fs.readdirSync(tool.path);
    const symlinks = files.filter(f => {
      const fullPath = path.join(tool.path, f);
      try {
        return fs.lstatSync(fullPath).isSymbolicLink();
      } catch {
        return false;
      }
    });
    return symlinks.length > 0;
  });

  if (registeredTools.length === 0) {
    console.log(chalk.yellow('\n⚠️  没有已注册的工具'));
    console.log(chalk.gray('   使用'), chalk.cyan('ai-skills register'), chalk.gray('注册 skills'));
    return;
  }

  // 确定要更新的工具
  let targetTools = registeredTools;

  if (options.tools) {
    const toolNames = options.tools.split(',').map(t => t.trim());
    targetTools = registeredTools.filter(t => toolNames.includes(t.name));

    if (targetTools.length === 0) {
      console.log(chalk.red('\n❌ 指定的工具未注册或不存在'));
      return;
    }
  } else if (!options.all) {
    // 交互式选择
    const { selectedTools } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'selectedTools',
        message: '选择要更新的工具:',
        choices: registeredTools.map(t => ({
          name: `${t.displayName} (${t.path})`,
          value: t.name,
          checked: true
        }))
      }
    ]);

    if (selectedTools.length === 0) {
      console.log(chalk.yellow('\n⚠️  未选择任何工具'));
      return;
    }

    targetTools = registeredTools.filter(t => selectedTools.includes(t.name));
  }

  // 确认更新
  if (!options.yes && !options.checkOnly) {
    console.log(chalk.blue('\n📋 将更新以下工具的 skills:\n'));
    targetTools.forEach(tool => {
      console.log(chalk.cyan(`  • ${tool.displayName}`));
      console.log(chalk.gray(`    ${tool.path}`));
    });

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: '确认更新？',
        default: true
      }
    ]);

    if (!confirm) {
      console.log(chalk.yellow('\n⚠️  已取消更新'));
      return;
    }
  }

  // 执行更新
  console.log();
  const availableSkills = getAvailableSkills();
  let totalUpdated = 0;
  let totalErrors = 0;

  for (const tool of targetTools) {
    spinner.start(`更新 ${tool.displayName}...`);

    try {
      // 确保目录存在
      if (!fs.existsSync(tool.path)) {
        fs.mkdirSync(tool.path, { recursive: true });
      }

      // 获取当前已注册的 skills
      const existingFiles = fs.readdirSync(tool.path);
      const existingSymlinks = existingFiles.filter(f => {
        const fullPath = path.join(tool.path, f);
        try {
          return fs.lstatSync(fullPath).isSymbolicLink();
        } catch {
          return false;
        }
      });

      let updated = 0;
      let errors = 0;

      // 更新每个已注册的 skill
      for (const skillName of existingSymlinks) {
        const linkPath = path.join(tool.path, skillName);
        const targetPath = path.join(skillsSourcePath, skillName);

        // 检查源 skill 是否存在
        if (!fs.existsSync(targetPath)) {
          spinner.warn(`${tool.displayName}: ${skillName} 源文件不存在，跳过`);
          errors++;
          continue;
        }

        try {
          // 删除旧的软链接
          if (fs.existsSync(linkPath)) {
            fs.unlinkSync(linkPath);
          }

          // 创建新的软链接
          fs.symlinkSync(targetPath, linkPath, 'dir');
          updated++;
        } catch (error) {
          spinner.warn(`${tool.displayName}: 更新 ${skillName} 失败 - ${error.message}`);
          errors++;
        }
      }

      totalUpdated += updated;
      totalErrors += errors;

      if (errors === 0) {
        spinner.succeed(`${tool.displayName}: 更新了 ${updated} 个 skills`);
      } else {
        spinner.warn(`${tool.displayName}: 更新了 ${updated} 个 skills，${errors} 个失败`);
      }
    } catch (error) {
      spinner.fail(`${tool.displayName}: 更新失败 - ${error.message}`);
      totalErrors++;
    }
  }

  // 总结
  console.log();
  if (totalErrors === 0) {
    console.log(chalk.green('✅ 更新完成！'));
    console.log(chalk.gray(`   共更新 ${totalUpdated} 个 skills`));
  } else {
    console.log(chalk.yellow('⚠️  更新完成，但有部分失败'));
    console.log(chalk.gray(`   成功: ${totalUpdated} 个`));
    console.log(chalk.gray(`   失败: ${totalErrors} 个`));
  }

  console.log();
  console.log(chalk.gray('💡 提示: 请重启 AI 工具以使更新生效'));
}

module.exports = update;
