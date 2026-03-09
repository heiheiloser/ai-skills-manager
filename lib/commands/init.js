const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const inquirer = require('inquirer');
const { getSkillsSourcePath, ensureDir } = require('../utils');

/**
 * 获取 CLI 自带的 skills 列表
 */
function getCliSkills() {
  const sourceSkillsPath = path.join(__dirname, '../../skills');
  return fs.readdirSync(sourceSkillsPath)
    .filter(f => fs.statSync(path.join(sourceSkillsPath, f)).isDirectory());
}

/**
 * 智能合并 skills（只更新 CLI skills，保留用户自定义）
 */
async function mergeSkills(targetPath, userSkills) {
  const sourceSkillsPath = path.join(__dirname, '../../skills');
  const cliSkills = getCliSkills();

  console.log(chalk.blue('\n📦 更新 CLI skills...'));

  let updatedCount = 0;
  for (const skill of cliSkills) {
    const src = path.join(sourceSkillsPath, skill);
    const dest = path.join(targetPath, skill);

    // 删除旧的 CLI skill（如果存在）
    if (fs.existsSync(dest)) {
      fs.rmSync(dest, { recursive: true, force: true });
    }

    // 复制新的
    copyDir(src, dest);
    console.log(chalk.gray(`  ✓ ${skill}`));
    updatedCount++;
  }

  console.log(chalk.green(`\n✅ 更新完成!`));
  console.log(chalk.cyan(`   更新了 ${updatedCount} 个 CLI skills`));
  if (userSkills.length > 0) {
    console.log(chalk.green(`   保留了 ${userSkills.length} 个用户自定义 skills`));
  }
  console.log(chalk.gray('\nSkills 目录:'), targetPath);
  console.log(chalk.gray('\n下一步: 运行'), chalk.cyan('ai-skills register'), chalk.gray('来注册 skills'));
}

/**
 * 完全覆盖（删除所有现有 skills）
 */
async function overwriteSkills(targetPath) {
  const sourceSkillsPath = path.join(__dirname, '../../skills');
  const skills = getCliSkills();

  // 删除整个目录
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  }

  // 重新创建
  const spinner = ora('创建目录...').start();
  ensureDir(targetPath);
  spinner.succeed('目录创建成功');

  // 复制 skills
  spinner.start(`复制 ${skills.length} 个 skills...`);

  for (const skill of skills) {
    const src = path.join(sourceSkillsPath, skill);
    const dest = path.join(targetPath, skill);
    copyDir(src, dest);
  }

  spinner.succeed(`已复制 ${skills.length} 个 skills`);

  console.log(chalk.green('\n✅ 初始化完成!\n'));
  console.log(chalk.gray('Skills 目录:'), targetPath);
  console.log(chalk.gray('\n下一步: 运行'), chalk.cyan('ai-skills register'), chalk.gray('来注册 skills'));
}

/**
 * 初始化 ~/.agents/skills 目录
 */
async function init() {
  const targetPath = getSkillsSourcePath();

  console.log(chalk.blue('🚀 初始化 AI Skills Manager\n'));

  // 检查是否已经初始化
  if (fs.existsSync(targetPath)) {
    const existingSkills = fs.readdirSync(targetPath)
      .filter(f => {
        const fullPath = path.join(targetPath, f);
        return fs.statSync(fullPath).isDirectory() && !f.startsWith('.');
      });

    if (existingSkills.length > 0) {
      console.log(chalk.yellow('⚠️  检测到已有 skills:\n'));

      // 区分 CLI skills 和用户自定义 skills
      const cliSkills = getCliSkills();
      const userSkills = existingSkills.filter(s => !cliSkills.includes(s));
      const conflictSkills = existingSkills.filter(s => cliSkills.includes(s));

      console.log(chalk.cyan(`   CLI skills: ${conflictSkills.length} 个`));
      if (conflictSkills.length > 0 && conflictSkills.length <= 5) {
        conflictSkills.forEach(s => console.log(chalk.gray(`     - ${s}`)));
      }

      console.log(chalk.green(`   用户自定义: ${userSkills.length} 个`));
      if (userSkills.length > 0) {
        userSkills.forEach(s => console.log(chalk.gray(`     - ${s}`)));
      }

      console.log(); // 空行

      // 询问用户如何处理
      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: '如何处理现有 skills?',
          choices: [
            {
              name: '更新 CLI skills，保留用户自定义 skills（推荐）',
              value: 'merge',
              short: '智能合并'
            },
            {
              name: '完全覆盖（会删除所有现有 skills，包括用户自定义）',
              value: 'overwrite',
              short: '完全覆盖'
            },
            {
              name: '取消',
              value: 'cancel',
              short: '取消'
            }
          ],
          default: 'merge'
        }
      ]);

      if (action === 'cancel') {
        console.log(chalk.gray('已取消初始化'));
        return;
      }

      if (action === 'merge') {
        await mergeSkills(targetPath, userSkills);
        return;
      }

      if (action === 'overwrite') {
        // 二次确认
        if (userSkills.length > 0) {
          const { confirm } = await inquirer.prompt([
            {
              type: 'confirm',
              name: 'confirm',
              message: chalk.red(`确认删除所有现有 skills（包括 ${userSkills.length} 个用户自定义）?`),
              default: false
            }
          ]);

          if (!confirm) {
            console.log(chalk.gray('已取消初始化'));
            return;
          }
        }

        await overwriteSkills(targetPath);
        return;
      }
    }
  }

  // 首次初始化（目录不存在或为空）
  await overwriteSkills(targetPath);
}

/**
 * 递归复制目录
 */
function copyDir(src, dest) {
  ensureDir(dest);

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

module.exports = init;
