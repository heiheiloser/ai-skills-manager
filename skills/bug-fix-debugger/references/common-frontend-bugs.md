# 常见前端 Bug 模式

## 1. JavaScript 运行时错误

### 1.1 Null/Undefined 访问
```javascript
// ❌ 常见错误
const user = null;
console.log(user.name); // TypeError: Cannot read property 'name' of null

// ✅ 修复方案
const user = null;
console.log(user?.name); // undefined（可选链）
// 或
if (user) {
  console.log(user.name);
}
```

**识别特征：**
- `Cannot read property 'xxx' of null`
- `Cannot read property 'xxx' of undefined`
- `xxx is not defined`

**常见场景：**
- API 数据未加载完成
- 组件 props 未传递
- 异步操作时序问题

### 1.2 异步时序问题
```javascript
// ❌ 常见错误
let data;
fetchData().then(res => data = res);
console.log(data.items); // undefined，数据还未返回

// ✅ 修复方案
const data = await fetchData();
console.log(data.items);
```

**识别特征：**
- 数据有时有，有时没有
- 刷新后正常，首次加载异常
- 控制台显示数据为 undefined

### 1.3 This 指向问题
```javascript
// ❌ 常见错误
class Component {
  handleClick() {
    console.log(this.state); // this 可能是 undefined
  }

  render() {
    return <button onClick={this.handleClick}>Click</button>;
  }
}

// ✅ 修复方案
class Component {
  handleClick = () => {
    console.log(this.state); // 箭头函数绑定 this
  }
}
```

## 2. Vue 特定问题

### 2.1 响应式丢失
```javascript
// ❌ 常见错误
const state = reactive({ items: [] });
state.items = newArray; // 直接赋值可能丢失响应式

// ✅ 修复方案
state.items.splice(0, state.items.length, ...newArray);
// 或使用 ref
const items = ref([]);
items.value = newArray;
```

### 2.2 生命周期时序
```javascript
// ❌ 常见错误
setup() {
  const el = ref(null);
  console.log(el.value); // null，DOM 还未挂载
}

// ✅ 修复方案
setup() {
  const el = ref(null);
  onMounted(() => {
    console.log(el.value); // 正确获取 DOM
  });
}
```

### 2.3 Watch 依赖问题
```javascript
// ❌ 常见错误
watch(obj, () => {
  // 不会触发，对象需要深度监听
});

// ✅ 修复方案
watch(obj, () => {}, { deep: true });
// 或监听具体属性
watch(() => obj.prop, () => {});
```

## 3. React 特定问题

### 3.1 状态更新不及时
```javascript
// ❌ 常见错误
const [count, setCount] = useState(0);
setCount(count + 1);
console.log(count); // 还是旧值

// ✅ 修复方案
setCount(prev => prev + 1);
// 或使用 useEffect
useEffect(() => {
  console.log(count); // 状态更新后执行
}, [count]);
```

### 3.2 闭包陷阱
```javascript
// ❌ 常见错误
const [count, setCount] = useState(0);
useEffect(() => {
  const timer = setInterval(() => {
    setCount(count + 1); // count 永远是 0
  }, 1000);
}, []);

// ✅ 修复方案
setCount(prev => prev + 1); // 使用函数式更新
```

### 3.3 依赖数组问题
```javascript
// ❌ 常见错误
useEffect(() => {
  fetchData(userId);
}, []); // userId 变化不会重新请求

// ✅ 修复方案
useEffect(() => {
  fetchData(userId);
}, [userId]); // 添加依赖
```

## 4. 样式问题

### 4.1 CSS 优先级
```css
/* 问题：样式不生效 */
.button { color: red; }
/* 被更高优先级覆盖 */
div .button { color: blue; }

/* 解决方案 */
.button.primary { color: red; } /* 提高优先级 */
```

### 4.2 布局问题
```css
/* 问题：子元素溢出 */
.container {
  width: 100px;
}
.child {
  width: 200px; /* 超出父容器 */
}

/* 解决方案 */
.child {
  max-width: 100%;
  overflow: hidden;
}
```

## 5. 网络请求问题

### 5.1 CORS 错误
```javascript
// 错误信息：Access-Control-Allow-Origin
// 原因：后端未设置 CORS 头
// 解决：配置代理或后端添加 CORS 头
```

### 5.2 请求超时
```javascript
// ❌ 常见错误
fetch(url); // 无超时控制

// ✅ 修复方案
const controller = new AbortController();
setTimeout(() => controller.abort(), 5000);
fetch(url, { signal: controller.signal });
```

### 5.3 错误处理缺失
```javascript
// ❌ 常见错误
const data = await fetch(url).then(r => r.json());

// ✅ 修复方案
try {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Request failed');
  const data = await response.json();
} catch (error) {
  console.error('Fetch error:', error);
  // 显示错误提示
}
```

## 6. 性能问题

### 6.1 内存泄漏
```javascript
// ❌ 常见错误
useEffect(() => {
  const timer = setInterval(() => {}, 1000);
  // 未清理定时器
}, []);

// ✅ 修复方案
useEffect(() => {
  const timer = setInterval(() => {}, 1000);
  return () => clearInterval(timer); // 清理
}, []);
```

### 6.2 无限循环
```javascript
// ❌ 常见错误
useEffect(() => {
  setState(newValue);
}, [state]); // state 变化触发 effect，effect 又改变 state

// ✅ 修复方案
useEffect(() => {
  if (shouldUpdate) {
    setState(newValue);
  }
}, [shouldUpdate]); // 使用条件判断
```

### 6.3 重复渲染
```javascript
// ❌ 常见错误
function Parent() {
  return <Child data={{ value: 1 }} />; // 每次渲染创建新对象
}

// ✅ 修复方案
const data = useMemo(() => ({ value: 1 }), []);
return <Child data={data} />;
```

## 7. 构建/依赖问题

### 7.1 模块解析失败
```
Error: Cannot find module 'xxx'
```
**原因：**
- 依赖未安装
- 路径错误
- 别名配置问题

**解决：**
```bash
npm install xxx
# 或检查 tsconfig.json / vite.config.ts 的路径配置
```

### 7.2 版本冲突
```
npm ERR! peer dependency conflict
```
**解决：**
```bash
npm install --legacy-peer-deps
# 或升级/降级依赖版本
```

## Bug 分析流程

1. **看错误信息** → 确定错误类型
2. **看堆栈** → 找到出错位置
3. **看代码** → 理解上下文
4. **看数据** → 检查数据状态
5. **看时序** → 确认执行顺序
6. **看环境** → 排查环境因素

## 快速定位技巧

1. **二分法** - 注释一半代码，缩小范围
2. **日志法** - 添加 console.log 追踪数据流
3. **断点法** - 使用 debugger 或浏览器断点
4. **对比法** - 对比正常和异常的差异
5. **回溯法** - 检查最近的代码改动
