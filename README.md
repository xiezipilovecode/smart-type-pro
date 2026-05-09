# SmartType Pro - 智能打字训练平台

SmartType Pro 是一个基于 Web 的现代化打字训练应用，旨在通过智能化的反馈和美观的界面帮助用户提升打字速度和准确率。

## 功能特点

### 核心功能
- **多语言支持**：中文和英文词库，覆盖初级到专家级难度
- **智能练习模式**：懒加载启动，直接打字即可开始计时
- **实时反馈**：WPM（每分钟字数）、准确率、进度实时显示
- **数据统计**：本地存储历史记录，可视化图表展示趋势

### 训练控制
| 按键 | 功能 |
|------|------|
| 任意键 | 开始打字 |
| Esc | 下一段 |
| Backspace | 智能纠错 |
| Tab | 快捷设置面板 |
| Enter | 确认/继续 |

### UI 风格
- **赛博朋克/霓虹风格**：深色模式护眼且具科技感
- **玻璃拟态 UI**：精致的卡片悬浮效果
- **打字音效**：沉浸式按键反馈（可开关）

## 技术栈

- 原生 JavaScript (ES6+)，无框架依赖
- CSS3 (Variables, Flexbox, Grid, Animations)
- IndexedDB 本地数据库存储
- Canvas API 图表绘制

## 项目结构

```
├── index.html          # 主页面
├── text-library.html   # 文本库管理
├── stats.html          # 统计数据
├── css/
│   └── styles.css      # 全局样式
├── js/
│   ├── app.js              # 应用入口
│   ├── typing.js           # 打字引擎
│   ├── database-enhanced.js # IndexedDB 数据库
│   ├── wordbank-enhanced.js # 词库数据
│   ├── stats-enhanced.js    # 统计分析
│   ├── text-library-manager.js # 文本库管理
│   ├── text-importer.js     # 文本导入
│   ├── diverse-text-library.js # 多样化文本
│   ├── database-cleaner.js  # 数据库清理
│   ├── utils.js            # 工具函数
│   └── database-debugger.js # 调试工具
└── README.md
```

## 快速开始

### 运行方式

1. **直接打开**：双击 `index.html` 在浏览器中打开

2. **本地服务器（推荐）**：
   ```bash
   npm install
   npm start
   ```
   访问 http://localhost:3000

## 数据库说明

### 数据表结构

| 表名 | 说明 |
|------|------|
| texts | 打字文本库 |
| history | 训练历史记录 |
| dailyStats | 每日统计数据 |
| settings | 用户设置 |
| achievements | 成就系统 |

### 难度等级

| 等级 | 分数范围 |
|------|----------|
| 初级 | 0-30分 |
| 中级 | 31-55分 |
| 高级 | 56-75分 |
| 专家 | 76-100分 |

## 代码规范

- **缩进**：4 空格
- **命名**：CamelCase (变量/函数), PascalCase (类)
- **引号**：单引号优先，模板字符串用反引号
- **变量**：const 优先，let 仅在需要重新赋值时使用

## 常见问题

### 文本库为空
1. 打开 `text-library.html`
2. 点击"导入文本"按钮
3. 等待导入完成

### 训练不使用数据库文本
确保数据库已初始化，刷新页面后查看控制台日志确认：
```
[Database] Initialized successfully (v2)
```

---
SmartType Pro © 2026
