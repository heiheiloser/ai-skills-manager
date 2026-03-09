#!/bin/bash

# AI Skills Manager 发布脚本

set -e

echo "📦 AI Skills Manager 发布脚本"
echo ""

# 检查是否已登录 npm
echo "🔍 检查 npm 登录状态..."
if ! npm whoami > /dev/null 2>&1; then
    echo "❌ 未登录 npm，请先登录："
    echo "   npm login"
    exit 1
fi

echo "✅ 已登录为: $(npm whoami)"
echo ""

# 检查包名是否可用
echo "🔍 检查包名是否可用..."
if npm view ai-skills-manager > /dev/null 2>&1; then
    echo "⚠️  包名 'ai-skills-manager' 已被占用"
    echo ""
    echo "请选择以下方案之一："
    echo "1. 使用 scoped package: @你的用户名/ai-skills-manager"
    echo "2. 更改包名"
    echo ""
    read -p "是否继续发布？(y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "✅ 包名可用"
fi

echo ""

# 显示将要发布的文件
echo "📋 将要发布的文件："
npm pack --dry-run
echo ""

# 确认发布
read -p "确认发布到 npm？(y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 取消发布"
    exit 1
fi

# 发布
echo ""
echo "🚀 正在发布..."
npm publish

echo ""
echo "✅ 发布成功！"
echo ""
echo "📦 查看包信息："
echo "   npm view ai-skills-manager"
echo ""
echo "🔧 全局安装测试："
echo "   npm install -g ai-skills-manager"
echo ""
echo "🎉 完成！"
