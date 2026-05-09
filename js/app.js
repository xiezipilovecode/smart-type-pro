/**
 * SmartType Pro - 主应用程序
 */
/* global Utils, TypingTrainer, TextImporter, DiverseTextLibrary, EnhancedWordBank, db, StatsManager, ChartRenderer, WordBank, DatabaseCleaner, DatabaseDebugger, Chart */

class App {
    constructor() {
        this.typingTrainer = null;
        this.currentPage = 'train';
        
        // 导出到全局
        window.app = this;
        
        this.init();
    }
    
    async init() {
        // 首先初始化数据库
        if (typeof db !== 'undefined') {
            try {
                await db.init();

                // 首次使用：自动初始化文本库（训练页也需要文本数据）
                if (db.db && db.db.objectStoreNames.contains('texts')) {
                    var count = await new Promise(function (resolve, reject) {
                        var tx = db.db.transaction(['texts'], 'readonly');
                        var req = tx.objectStore('texts').count();
                        req.onsuccess = function () { resolve(req.result); };
                        req.onerror = function () { reject(req.error); };
                    });
                    if (count === 0 && typeof TextImporter !== 'undefined') {
                        console.log('[App] Auto-initializing text library...');
                        try {
                            await TextImporter.importFromWordBank();
                        } catch (e) {
                            console.warn('[App] Auto-import from WordBank failed:', e);
                        }
                    }
                }

                // 运行数据库调试检查
                if (typeof DatabaseDebugger !== 'undefined') {
                    setTimeout(() => DatabaseDebugger.checkDatabase(), 500);
                }
            } catch (error) {
                console.error('[App] Failed to initialize database:', error);
            }
        }

        this.initTypingTrainer();
        this.initNavigation();
        this.initModal();
        this.initCommandPalette();
        this.initSettings();
        this.initHistory();
        this.initStats();
        this.loadSavedSettings();
        this.initVisualEffects();
        this.initAccessibility();
    }
    
    /**
     * 显示 Toast 通知
     * @param {string} message - 通知消息
     * @param {string} type - 通知类型: 'success', 'info', 'warning'
     * @param {number} duration - 显示时长(毫秒)
     */
    showToast(message, type = 'info', duration = 2000) {
        // 创建或获取 toast 容器
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.style.cssText = `
                position: fixed;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%);
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
                pointer-events: none;
            `;
            document.body.appendChild(toastContainer);
        }
        
        // 创建 toast 元素
        const toast = document.createElement('div');
        const colors = {
            success: 'rgba(0, 255, 157, 0.9)',
            info: 'rgba(0, 212, 255, 0.9)',
            warning: 'rgba(255, 165, 2, 0.9)'
        };
        
        toast.style.cssText = `
            background: ${colors[type] || colors.info};
            color: #0a0a0f;
            padding: 12px 24px;
            border-radius: 8px;
            font-family: var(--font-display);
            font-size: 14px;
            font-weight: 600;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            animation: toast-in 0.3s ease, toast-out 0.3s ease ${duration - 300}ms;
            white-space: nowrap;
        `;
        toast.textContent = message;
        
        // 添加动画样式（如果还没有）
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                @keyframes toast-in {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes toast-out {
                    from { opacity: 1; transform: translateY(0); }
                    to { opacity: 0; transform: translateY(-20px); }
                }
            `;
            document.head.appendChild(style);
        }
        
        toastContainer.appendChild(toast);
        
        // 自动移除
        setTimeout(() => {
            toast.remove();
        }, duration);
    }

    /**
     * 初始化视觉效果
     */
    initVisualEffects() {
        // 添加光标跟随光晕效果
        this.initCursorGlow();
        
        // 添加滚动进度条
        this.initScrollProgress();
        
        // 添加页面可见性变化监听
        this.initVisibilityObserver();
    }
    
    /**
     * 光标跟随光晕效果
     */
    initCursorGlow() {
        // 检测是否为触摸设备
        if (window.matchMedia('(pointer: coarse)').matches) {
            return; // 触摸设备不启用
        }
        
        const glow = document.createElement('div');
        glow.className = 'cursor-glow';
        document.body.appendChild(glow);
        
        let mouseX = 0, mouseY = 0;
        let currentX = 0, currentY = 0;
        let rafId = null;
        let isActive = false;
        let inactivityTimeout = null;
        
        const updatePosition = () => {
            if (!isActive) return;
            
            // 平滑跟随
            currentX += (mouseX - currentX) * 0.1;
            currentY += (mouseY - currentY) * 0.1;
            
            glow.style.left = currentX + 'px';
            glow.style.top = currentY + 'px';
            
            rafId = requestAnimationFrame(updatePosition);
        };
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            if (!isActive) {
                isActive = true;
                glow.style.opacity = '1';
                updatePosition();
            }
            
            // 重置不活动计时器
            clearTimeout(inactivityTimeout);
            inactivityTimeout = setTimeout(() => {
                isActive = false;
                glow.style.opacity = '0';
                if (rafId) cancelAnimationFrame(rafId);
            }, 100);
        }, { passive: true });
        
        // 鼠标离开时隐藏
        document.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
        });
    }
    
    /**
     * 滚动进度条
     */
    initScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.width = '0%';
        document.body.appendChild(progressBar);
        
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrollTop = window.scrollY;
                    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                    const progress = (scrollTop / docHeight) * 100;
                    progressBar.style.width = progress + '%';
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }
    
    /**
     * 页面可见性观察器 - 性能优化
     */
    initVisibilityObserver() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // 页面不可见时暂停非必要动画
                document.body.classList.add('page-hidden');
            } else {
                document.body.classList.remove('page-hidden');
            }
        });
    }
    
    /**
     * 初始化无障碍支持
     */
    initAccessibility() {
        // 检测键盘导航
        let usingKeyboard = false;
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                usingKeyboard = true;
                document.body.classList.add('keyboard-focus');
            }
        });
        
        document.addEventListener('mousedown', () => {
            usingKeyboard = false;
            document.body.classList.remove('keyboard-focus');
        });
        
        // 跳过链接功能
        this.initSkipLink();
        
        // 减少动画偏好检测
        this.initReducedMotion();
    }
    
    /**
     * 添加跳过链接（无障碍）
     */
    initSkipLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = '跳转到主要内容';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 0;
            background: var(--accent-primary);
            color: var(--bg-primary);
            padding: 8px 16px;
            z-index: 10000;
            transition: top 0.3s;
            font-weight: 600;
            text-decoration: none;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // 为主内容添加 id
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.id = 'main-content';
        }
    }
    
    /**
     * 检测减少动画偏好
     */
    initReducedMotion() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (mediaQuery.matches) {
            document.documentElement.style.setProperty('--transition-fast', '0.01s');
            document.documentElement.style.setProperty('--transition-normal', '0.01s');
            document.documentElement.style.setProperty('--transition-slow', '0.01s');
        }
        
        mediaQuery.addEventListener('change', (e) => {
            if (e.matches) {
                document.documentElement.style.setProperty('--transition-fast', '0.01s');
                document.documentElement.style.setProperty('--transition-normal', '0.01s');
                document.documentElement.style.setProperty('--transition-slow', '0.01s');
            } else {
                document.documentElement.style.setProperty('--transition-fast', '0.2s');
                document.documentElement.style.setProperty('--transition-normal', '0.3s');
                document.documentElement.style.setProperty('--transition-slow', '0.5s');
            }
        });
    }
    
    initTypingTrainer() {
        this.typingTrainer = new TypingTrainer();
    }
    
    initNavigation() {
        const navBtns = document.querySelectorAll('.nav-btn');
        const pages = document.querySelectorAll('.page');
        
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = btn.dataset.page;
                
                // 如果按钮是链接（如统计、文本库），不处理SPA切换
                if (!targetPage || btn.tagName === 'A') {
                    return;
                }
                
                if (targetPage === this.currentPage) return;
                
                // 如果当前正在训练，暂停训练
                if (this.typingTrainer.isActive) {
                    this.typingTrainer.pause();
                }
                
                // 更新导航按钮状态
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 更新页面显示
                pages.forEach(page => {
                    page.classList.remove('active');
                    if (page.id === `${targetPage}-page`) {
                        page.classList.add('active');
                    }
                });
                
                this.currentPage = targetPage;
            });
        });
    }
    
    initModal() {
        const modal = document.getElementById('result-modal');
        const closeBtn = document.getElementById('modal-close');
        const nextSegmentBtn = document.getElementById('next-segment');
        const viewStatsBtn = document.getElementById('view-stats');
        
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
        
        if (nextSegmentBtn) {
            nextSegmentBtn.addEventListener('click', () => {
                modal.classList.remove('active');
                this.typingTrainer.next();
            });
        }
        
        viewStatsBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            // 跳转到统计页面
            window.location.href = 'stats.html';
        });
        
        // 弹窗快捷键支持
        document.addEventListener('keydown', (e) => {
            if (modal.classList.contains('active')) {
                // Enter：下一段
                if (e.key === 'Enter') {
                    e.preventDefault();
                    modal.classList.remove('active');
                    this.typingTrainer.next();
                }
                // Esc：重新训练当前段落
                else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopImmediatePropagation(); // 强制阻止其他监听器
                    modal.classList.remove('active');
                    this.typingTrainer.reset();
                }
            }
        });
    }
    
    initCommandPalette() {
        const palette = document.getElementById('command-palette');
        const modeBtns = document.querySelectorAll('#palette-modes .palette-btn');
        const diffBtns = document.querySelectorAll('#palette-diffs .palette-btn');
        
        if (!palette) return;
        
        // 切换显示状态
        const togglePalette = (show) => {
            if (show) {
                // 更新当前选中状态
                if (this.typingTrainer) {
                    modeBtns.forEach(btn => {
                        btn.classList.toggle('active', btn.dataset.value === this.typingTrainer.mode);
                    });
                    diffBtns.forEach(btn => {
                        btn.classList.toggle('active', btn.dataset.value === this.typingTrainer.difficulty);
                    });
                }
                
                // 如果正在训练，暂停
                if (this.typingTrainer && this.typingTrainer.isActive) {
                    this.typingTrainer.pause();
                }
                
                palette.classList.add('active');
            } else {
                palette.classList.remove('active');
            }
        };
        
        // 绑定全局 Tab 键
        document.addEventListener('keydown', (e) => {
            // 如果在输入框中（除了我们的hiddenInput），不拦截 Tab
            if (e.target.tagName === 'INPUT' && e.target.id !== 'hidden-input' && e.target.type !== 'range') return;
            
            // 如果是 Tab 键
            if (e.key === 'Tab') {
                e.preventDefault(); // 阻止默认的焦点切换
                
                // 如果结果弹窗打开着，不处理
                if (document.querySelector('#result-modal.active')) return;
                
                const isActive = palette.classList.contains('active');
                togglePalette(!isActive);
            }
            
            // 如果面板打开时的快捷键
            if (palette.classList.contains('active')) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    togglePalette(false);
                }
            }
        });
        
        // 选项点击处理
        const handleOptionClick = (type, value) => {
            if (!this.typingTrainer) return;
            
            if (type === 'mode') {
                this.typingTrainer.mode = value;
                Utils.localSet('lastMode', value);
                // 同步主界面的按钮
                document.querySelectorAll('.mode-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.mode === value);
                });
            } else if (type === 'diff') {
                this.typingTrainer.difficulty = value;
                Utils.localSet('lastDifficulty', value);
                // 同步主界面的按钮
                document.querySelectorAll('.diff-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.diff === value);
                });
            }
            
            // 重新加载文本并关闭面板
            this.typingTrainer.next();
            togglePalette(false);
        };
        
        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => handleOptionClick('mode', btn.dataset.value));
        });
        
        diffBtns.forEach(btn => {
            btn.addEventListener('click', () => handleOptionClick('diff', btn.dataset.value));
        });
        
        // 点击背景关闭
        palette.addEventListener('click', (e) => {
            if (e.target === palette) {
                togglePalette(false);
            }
        });
    }

    initSettings() {
        // 字体大小滑块
        const fontSizeSlider = document.getElementById('font-size');
        const fontSizeValue = document.getElementById('font-size-value');
        
        fontSizeSlider.addEventListener('input', (e) => {
            const size = e.target.value;
            fontSizeValue.textContent = `${size}px`;
            Utils.localSet('fontSize', size);
            this.typingTrainer.setFontSize(size);
        });
        
        // 音效开关
        const soundToggle = document.getElementById('sound-enabled');
        soundToggle.addEventListener('change', (e) => {
            Utils.localSet('soundEnabled', e.target.checked);
        });
        
        // 自动保存开关
        const autoSaveToggle = document.getElementById('auto-save');
        autoSaveToggle.addEventListener('change', (e) => {
            Utils.localSet('autoSave', e.target.checked);
        });
        
        // 默认语言设置
        const defaultLanguage = document.getElementById('default-language');
        defaultLanguage.addEventListener('change', (e) => {
            const newMode = e.target.value;
            Utils.localSet('defaultLanguage', newMode);
            // 同时更新 lastMode，确保训练页面同步
            Utils.localSet('lastMode', newMode);
            
            // 立即应用到训练器
            if (this.typingTrainer) {
                this.typingTrainer.mode = newMode;
                // 更新训练页面的按钮UI
                const modeBtns = document.querySelectorAll('.mode-btn');
                if (modeBtns) {
                    modeBtns.forEach(btn => {
                        btn.classList.toggle('active', btn.dataset.mode === newMode);
                    });
                }
                // 重新加载文本
                this.typingTrainer.loadNewText();
            }
        });
        
        // 默认难度设置
        const defaultDifficulty = document.getElementById('default-difficulty');
        if (defaultDifficulty) {
            defaultDifficulty.addEventListener('change', (e) => {
                const newDiff = e.target.value;
                Utils.localSet('defaultDifficulty', newDiff);
                // 同时更新 lastDifficulty
                Utils.localSet('lastDifficulty', newDiff);
                
                // 立即应用到训练器
                if (this.typingTrainer) {
                    this.typingTrainer.difficulty = newDiff;
                    // 更新训练页面的按钮UI
                    const diffBtns = document.querySelectorAll('.diff-btn');
                    if (diffBtns) {
                        diffBtns.forEach(btn => {
                            btn.classList.toggle('active', btn.dataset.diff === newDiff);
                        });
                    }
                    // 重新加载文本
                    this.typingTrainer.loadNewText();
                }
            });
        }
        
        // 快捷键面板折叠/展开 - 美化版
        const shortcutsToggle = document.getElementById('shortcuts-toggle');
        const shortcutsContent = document.getElementById('shortcuts-content');
        const shortcutsPanel = document.querySelector('.shortcuts-panel');
        
        if (shortcutsToggle && shortcutsContent) {
            shortcutsToggle.addEventListener('click', () => {
                const isCollapsed = shortcutsContent.classList.toggle('collapsed');
                shortcutsPanel.classList.toggle('collapsed', isCollapsed);
                
                // 更新按钮文本和图标
                const toggleText = shortcutsToggle.querySelector('.toggle-text');
                if (toggleText) {
                    toggleText.textContent = isCollapsed ? '展开' : '收起';
                }
                
                // 更新 aria 属性
                shortcutsToggle.setAttribute('aria-expanded', !isCollapsed);
                
                // 保存偏好设置
                Utils.localSet('shortcutsCollapsed', isCollapsed);
                
                // 添加动画效果
                if (!isCollapsed) {
                    shortcutsContent.style.animation = 'fadeIn 0.4s ease';
                }
            });
            
            // 加载偏好
            const savedCollapsed = Utils.localGet('shortcutsCollapsed', false);
            if (savedCollapsed) {
                shortcutsContent.classList.add('collapsed');
                shortcutsPanel.classList.add('collapsed');
                const toggleText = shortcutsToggle.querySelector('.toggle-text');
                if (toggleText) {
                    toggleText.textContent = '展开';
                }
                shortcutsToggle.setAttribute('aria-expanded', 'false');
            }
        }
        
        // 添加快捷键提示功能
        this.initShortcutHints();
        
        // 导出数据
        const exportBtn = document.getElementById('export-data');
        exportBtn.addEventListener('click', () => {
            this.exportData();
        });
        
        // 清除数据
        const clearBtn = document.getElementById('clear-data');
        clearBtn.addEventListener('click', () => {
            this.clearAllData();
        });
    }
    
    loadSavedSettings() {
        // 字体大小
        const fontSize = Utils.localGet('fontSize', 24);
        const fontSizeSlider = document.getElementById('font-size');
        const fontSizeValue = document.getElementById('font-size-value');
        if (fontSizeSlider) {
            fontSizeSlider.value = fontSize;
            fontSizeValue.textContent = `${fontSize}px`;
            this.typingTrainer.setFontSize(fontSize);
        }
        
        // 音效
        const soundEnabled = Utils.localGet('soundEnabled', true);
        const soundToggle = document.getElementById('sound-enabled');
        if (soundToggle) {
            soundToggle.checked = soundEnabled;
        }
        
        // 自动保存
        const autoSave = Utils.localGet('autoSave', true);
        const autoSaveToggle = document.getElementById('auto-save');
        if (autoSaveToggle) {
            autoSaveToggle.checked = autoSave;
        }
        
        // 默认语言
        const defaultLanguage = Utils.localGet('defaultLanguage', 'chinese');
        const languageSelect = document.getElementById('default-language');
        if (languageSelect) {
            languageSelect.value = defaultLanguage;
        }
        
        // 默认难度
        const defaultDifficulty = Utils.localGet('defaultDifficulty', 'beginner');
        const difficultySelect = document.getElementById('default-difficulty');
        if (difficultySelect) {
            difficultySelect.value = defaultDifficulty;
        }
    }
    
    /**
     * 初始化快捷键提示 - 高亮显示当前可使用的快捷键
     */
    initShortcutHints() {
        const shortcutItems = document.querySelectorAll('.shortcut-item');
        
        // 为每个快捷键项添加悬停效果
        shortcutItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.classList.add('shortcut-highlight');
            });
            
            item.addEventListener('mouseleave', () => {
                item.classList.remove('shortcut-highlight');
            });
        });
        
        // 监听键盘事件，高亮对应的快捷键（仅功能键，不与打字冲突）
        document.addEventListener('keydown', (e) => {
            // 如果模态框打开，不处理
            if (document.querySelector('.modal.active')) return;
            
            // 如果正在输入框中，不处理（避免与打字冲突）
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            let key = e.key.toLowerCase();
            
            // 映射功能键（不包含字母键和空格，避免与打字冲突）
            const keyMap = {
                'escape': 'esc',
                'backspace': 'backspace',
                'enter': 'enter',
                'tab': 'tab'
            };
            
            const mappedKey = keyMap[key];
            if (!mappedKey) return;
            
            // 查找并高亮对应的快捷键项
            const targetItem = document.querySelector(`.shortcut-item[data-key="${mappedKey}"]`);
            if (targetItem) {
                // 添加临时高亮效果
                targetItem.style.animation = 'shortcut-pulse 0.6s ease';
                targetItem.style.borderColor = 'rgba(0, 255, 157, 0.5)';
                
                setTimeout(() => {
                    targetItem.style.animation = '';
                    targetItem.style.borderColor = '';
                }, 600);
            }
        });
    }
    
    /**
     * 显示快捷键指南（从页脚链接调用）
     */
    showShortcuts() {
        const shortcutsPanel = document.querySelector('.shortcuts-panel');
        const shortcutsContent = document.getElementById('shortcuts-content');
        const shortcutsToggle = document.getElementById('shortcuts-toggle');
        
        if (shortcutsPanel && shortcutsContent) {
            // 确保面板是展开的
            shortcutsContent.classList.remove('collapsed');
            shortcutsPanel.classList.remove('collapsed');
            
            // 更新按钮状态
            if (shortcutsToggle) {
                const toggleText = shortcutsToggle.querySelector('.toggle-text');
                if (toggleText) {
                    toggleText.textContent = '收起';
                }
                shortcutsToggle.setAttribute('aria-expanded', 'true');
            }
            
            // 滚动到快捷键面板
            shortcutsPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // 添加闪烁效果吸引注意力
            shortcutsPanel.style.animation = 'panel-highlight 1s ease';
            setTimeout(() => {
                shortcutsPanel.style.animation = '';
            }, 1000);
            
            // 保存展开状态
            Utils.localSet('shortcutsCollapsed', false);
        }
    }
    
    initHistory() {
        StatsManager.cleanAnomalies(); // 自动清理异常的历史记录
        
        const modeFilter = document.getElementById('history-mode-filter');
        const periodFilter = document.getElementById('history-period-filter');
        
        // 只在 stats 页面绑定事件
        if (modeFilter) {
            modeFilter.addEventListener('change', () => this.refreshHistory());
        }
        if (periodFilter) {
            periodFilter.addEventListener('change', () => this.refreshHistory());
        }
    }
    
    async refreshHistory() {
        const modeFilter = document.getElementById('history-mode-filter');
        const periodFilter = document.getElementById('history-period-filter');

        // 只在有筛选元素的页面执行
        if (!modeFilter || !periodFilter) return;

        const mode = modeFilter.value;
        const period = periodFilter.value;

        const history = await StatsManager.getFilteredHistory({
            mode: mode,
            period: period
        });

        this.renderHistoryList(history);
    }
    
    renderHistoryList(history) {
        const container = document.getElementById('history-list');
        
        if (history.length === 0) {
            container.innerHTML = `
                <div class="history-empty">
                    <span class="empty-icon">📭</span>
                    <p class="empty-text">暂无训练记录</p>
                    <p class="empty-hint">开始你的第一次打字训练吧！</p>
                </div>
            `;
            return;
        }
        
        const modeNames = {
            chinese: '中文',
            english: '英文',
            mixed: '混合'
        };
        
        container.innerHTML = history.map(record => {
            const date = new Date(record.timestamp);
            const dateStr = `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            return `
                <div class="history-item" data-id="${record.id}">
                    <div class="history-mode">
                        <span class="mode-badge ${record.mode}">${modeNames[record.mode] || record.mode}</span>
                        <span class="history-diff">${record.difficulty || '初级'}</span>
                    </div>
                    <div class="history-stats">
                        <div class="history-stat">
                            <span class="history-stat-value">${record.wpm}</span>
                            <span class="history-stat-label">WPM</span>
                        </div>
                        <div class="history-stat">
                            <span class="history-stat-value">${record.accuracy}%</span>
                            <span class="history-stat-label">准确率</span>
                        </div>
                        <div class="history-stat">
                            <span class="history-stat-value">${Utils.formatTime(record.time)}</span>
                            <span class="history-stat-label">用时</span>
                        </div>
                    </div>
                    <div class="history-date">${dateStr}</div>
                    <div class="history-actions">
                        <button class="history-action-btn" onclick="app.deleteHistoryItem('${record.id}')">删除</button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    deleteHistoryItem(id) {
        Utils.showConfirm('确定要删除这条训练记录吗？', '删除训练记录', '删除').then(async (confirmed) => {
            if (!confirmed) return;

            // 从 IndexedDB 删除
            if (typeof db !== 'undefined' && db.db) {
                await db.deleteHistory(id);
            }
            // 同步 localStorage 备份
            let history = Utils.localGet('typingHistory', []);
            history = history.filter(h => h.id !== id);
            Utils.localSet('typingHistory', history);

            this.refreshHistory();
        });
    }
    
    initStats() {
        // 初始刷新统计
        this.refreshStats();
        
        // 使用防抖处理窗口大小变化，避免频繁重绘
        const debouncedResize = Utils.debounce(() => {
            if (this.currentPage === 'stats') {
                this.refreshStats();
            }
        }, 250);
        
        window.addEventListener('resize', debouncedResize);
    }
    
    async refreshStats() {
        // 只在 stats 页面更新统计
        const totalWpmEl = document.getElementById('total-wpm');
        if (!totalWpmEl) return;

        const overview = await StatsManager.calculateOverview();

        // 更新总览卡片
        document.getElementById('total-wpm').textContent = overview.avgWpm || 0;
        document.getElementById('total-accuracy').textContent = `${overview.avgAccuracy || 0}%`;
        document.getElementById('total-time').textContent = Utils.formatTimeLong(overview.totalTime * 1000);
        document.getElementById('total-sessions').textContent = overview.totalSessions || 0;

        // 绘制图表
        const wpmData = await StatsManager.getWpmTrend(7);
        const accuracyData = await StatsManager.getAccuracyTrend(7);

        setTimeout(() => {
            ChartRenderer.drawWpmChart('wpm-chart', wpmData);
            ChartRenderer.drawAccuracyChart('accuracy-chart', accuracyData);
        }, 100);

        // 更新技能评估
        await this.updateSkillAssessment();
    }
    
    async updateSkillAssessment() {
        const overview = await StatsManager.calculateOverview();
        const skillLevel = StatsManager.calculateSkillLevel(overview.avgWpm, overview.avgAccuracy);

        // calculateSkillLevel 返回字符串,直接用文字展示等级
        const speedBar = document.getElementById('speed-bar');
        const speedLevel = document.getElementById('speed-level');
        if (speedBar) speedBar.style.width = `${overview.avgWpm || 0}%`;
        if (speedLevel) speedLevel.textContent = skillLevel;

        const accuracyBar = document.getElementById('accuracy-bar');
        const accuracyLevel = document.getElementById('accuracy-level');
        if (accuracyBar) accuracyBar.style.width = `${overview.avgAccuracy || 0}%`;
        if (accuracyLevel) accuracyLevel.textContent = `${overview.avgAccuracy || 0}%`;

        const stabilityBar = document.getElementById('stability-bar');
        const stabilityLevel = document.getElementById('stability-level');
        if (stabilityBar) stabilityBar.style.width = '50%';
        if (stabilityLevel) stabilityLevel.textContent = '-';
    }
    
    async exportData() {
        const data = await StatsManager.exportData();
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `smarttype-backup-${Utils.getDateString()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        Utils.showAlert('数据已导出', 'success');
    }
    
    clearAllData() {
        (async () => {
            const first = await Utils.showConfirm('警告：此操作将清除所有训练记录和设置！确定要继续吗？', '清除所有数据', '继续');
            if (!first) return;
            const second = await Utils.showConfirm('再次确认：您确定要清除所有数据吗？此操作不可恢复。', '再次确认', '永久清除');
            if (!second) return;

            Utils.localClear();
            Utils.showAlert('所有数据已清除', 'success');
            // 刷新页面
            location.reload();
        })();
    }
}

// 全局应用实例
let app;

document.addEventListener('DOMContentLoaded', async () => {
    app = new App();
});

// 导出到全局
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}
