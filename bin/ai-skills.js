#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const init = require('../lib/commands/init');
const register = require('../lib/commands/register');
const unregister = require('../lib/commands/unregister');
const list = require('../lib/commands/list');
const status = require('../lib/commands/status');
const update = require('../lib/commands/update');

program
  .name('ai-skills')
  .description('AI Skills Manager - 管理跨 AI 工具的 skills')
  .version('1.0.0');

program
  .command('init')
  .description('初始化 ~/.agents/skills 目录')
  .action(async () => {
    try {
      await init();
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('register')
  .description('注册 skills 到 AI 工具')
  .option('-a, --all', '注册到所有检测到的 AI 工具')
  .option('-t, --tools <tools>', '指定要注册的工具（逗号分隔），如: claude,cursor')
  .option('-s, --skills <skills>', '指定要注册的 skills（逗号分隔）')
  .option('-y, --yes', '跳过确认提示')
  .option('--dry-run', '预览操作但不实际执行')
  .option('--force', '强制覆盖已存在的软链接')
  .action(async (options) => {
    try {
      await register(options);
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('update')
  .description('更新已注册的 skills')
  .option('-a, --all', '更新所有已注册的工具')
  .option('-t, --tools <tools>', '指定要更新的工具（逗号分隔）')
  .option('-y, --yes', '跳过确认提示')
  .option('--check-only', '只检查更新，不实际执行')
  .action(async (options) => {
    try {
      await update(options);
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('unregister')
  .description('取消注册 skills')
  .option('-t, --tools <tools>', '指定要取消注册的工具（逗号分隔）')
  .option('-a, --all', '从所有工具取消注册')
  .action(async (options) => {
    try {
      await unregister(options);
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('list')
  .description('列出所有可用的 skills')
  .option('-v, --verbose', '显示完整列表和详细信息')
  .action(async (options) => {
    try {
      await list(options);
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('查看当前注册状态')
  .action(async () => {
    try {
      await status();
    } catch (error) {
      console.error(chalk.red('错误:'), error.message);
      process.exit(1);
    }
  });

program.parse();
