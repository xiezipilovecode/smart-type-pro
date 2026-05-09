/**
 * SmartType Pro - 打字核心逻辑模块
 */

class TypingTrainer {
    constructor() {
        // 状态
        this.isActive = false;
        this.isPaused = false;
        this.mode = 'chinese';
        this.difficulty = 'beginner';
        
        // 文本内容
        this.targetText = '';
        this.currentTextId = null;
        this.currentIndex = 0;
        this.typedHistory = [];
        this.errorIndices = new Set();
        this.missedIndices = new Set();
        
        // 计时
        this.startTime = null;
        this.endTime = null;
        this.timerInterval = null;
        this.totalPausedTime = 0;
        this.lastPauseStart = null;
        
        // 统计
        this.totalKeystrokes = 0;
        this.correctKeystrokes = 0;
        this.errorCount = 0;
        this.backspaceCount = 0;
        this.isComposing = false; // 标记是否正在使用输入法输入
        this.skipInputOnBackspace = false; // 标记是否跳过input事件处理
        this.hasStartedTyping = false;
        
        // DOM元素引用
        this.displayEl = null;
        this.speedEl = null;
        this.accuracyEl = null;
        this.timeEl = null;
        this.progressEl = null;
        this.startBtn = null;
        this.resetBtn = null;
        this.nextBtn = null;
        
        // 初始化
        this.init();
    }
    
    async init() {
        // 获取DOM元素
        this.cacheDOMElements();
        
        // 绑定事件
        this.bindEvents();
        
        // 加载设置
        this.loadSettings();
        
        // 显示初始提示
        this.showPrompt();
        
        // 页面加载完成后立即显示待打字文本（淡显状态）
        await this.loadNewText();
        this.render();
        this.focusInput();
    }
    
    showPrompt() {
        if (this.displayEl) {
            this.displayEl.innerHTML = '<span class="prompt-text">按任意键开始打字训练...</span>';
            this.displayEl.classList.add('text-dimmed');
        }
    }
    
    cacheDOMElements() {
        this.displayEl = document.getElementById('typing-display');
        this.speedEl = document.getElementById('speed-display');
        this.accuracyEl = document.getElementById('accuracy-display');
        this.timeEl = document.getElementById('time-display');
        this.progressEl = document.getElementById('progress-display');
        this.startBtn = document.getElementById('start-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.nextBtn = document.getElementById('next-btn');
    }
    
    bindEvents() {
        // 按钮事件 - 使用事件委托
        document.addEventListener('click', async (e) => {
            // 查找最近的具有 data-action 属性的按钮（处理图标点击）
            const btn = e.target.closest('button');
            if (!btn) return;

            if (btn.id === 'start-btn') {
                this.handleStartClick();
            } else if (btn.id === 'reset-btn') {
                this.reset();
            } else if (btn.id === 'next-btn') {
                await this.next();
            }
        });
        
        // 模式选择按钮 - 点击后立即切换语言并加载对应文本
        document.addEventListener('click', async (e) => {
            if (e.target.classList.contains('mode-btn')) {
                // 移除所有active状态
                document.querySelectorAll('.mode-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                // 添加active状态到当前按钮
                e.target.classList.add('active');
                // 更新模式
                this.mode = e.target.dataset.mode;
                // 切换模式视为一次"下一段"操作
                await this.next();
            }
        });
        
        // 难度选择按钮 - 点击后立即切换难度并加载对应文本
        document.addEventListener('click', async (e) => {
            if (e.target.classList.contains('diff-btn')) {
                // 移除所有active状态
                document.querySelectorAll('.diff-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                // 添加active状态到当前按钮
                e.target.classList.add('active');
                // 更新难度
                this.difficulty = e.target.dataset.diff;
                // 切换难度视为一次"下一段"操作
                await this.next();
            }
        });
        
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // 监听输入框失去焦点，模拟"暂停"状态（可选，目前保持简单不强制暂停）
        // const hiddenInput = document.getElementById('hidden-input');
        // if (hiddenInput) {
        //     hiddenInput.addEventListener('blur', () => {
        //         if (this.isActive && !this.isPaused) {
        //             this.pause();
        //         }
        //     });
        // }
    }
    
    handleStartClick() {
        // 点击后移除焦点，防止空格/回车再次触发按钮点击
        if (this.startBtn) this.startBtn.blur();

        if (this.isActive) {
            this.pause();
        } else {
            if (this.isPaused) {
                this.resume();
            } else {
                this.prepareToStart();
            }
        }
    }

    handleKeydown(e) {
        // 如果有模态框打开，不处理键盘事件，交给模态框的逻辑处理
        if (document.querySelector('.modal.active')) {
            return;
        }

        // 如果事件源是输入框，完全交给输入框自己的事件处理器处理
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        // ESC -> 下一段
        if (e.key === 'Escape') {
            e.preventDefault();
            this.next().then(() => {
                if (window.app) window.app.showToast('➜ 已切换到下一段', 'success');
            });
            return;
        }

        // 如果是控制键，不处理
        if (e.ctrlKey || e.altKey || e.metaKey) return;

        // 注意：所有可能与打字输入冲突的快捷键都已被移除
        // - Space (空格)：打字必需，不能用于暂停
        // - R / N (字母)：打字时会输入这些字母
        // 
        // 保留的功能键（不会与打字冲突）：
        // - Esc：切换到下一段
        // - Tab：呼出设置面板（在 handleKeydown 中已处理）
        // - Enter：在弹窗中确认

        // 如果处于暂停状态，任意键恢复（除了上面已处理的特殊键）
        if (this.isPaused) {
            e.preventDefault();
            this.resume();
            return;
        }

        // 如果不在活动状态，任意单字符键（非控制键）触发聚焦，准备开始
        if (!this.isActive && e.key.length === 1) {
            if (!this.startTime && !this.hasStartedTyping) {
                this.startTime = Date.now();
            }
            this.prepareToStart();
            this.focusInput();
            return;
        }
    }
    
    async handleInput(e) {
        // 如果还未开始（Lazy Start），则在第一次输入时开始
        if (!this.isActive && !this.isPaused) {
            // 只要有输入事件，尝试开始。
            await this.start();
        }
        
        if (!this.isActive) return;
        
        // 获取输入的值
        const input = e.target;
        const value = input.value;
        
        // 如果是因为退格导致的空值，跳过处理
        if (this.skipInputOnBackspace) {
            this.skipInputOnBackspace = false;
            input.value = '';
            return;
        }
        
        // 如果正在使用输入法，不处理中间状态，只在compositionend时处理
        if (this.isComposing) {
            return;
        }
        
        // 如果有输入内容，立即处理所有字符
        if (value.length > 0) {
            // 将输入的内容转换为数组
            const chars = value.split('');
            const batchTimestamp = Date.now();
            const baseElapsed = Math.max(0, batchTimestamp - this.startTime - this.totalPausedTime);
            const spreadWindow = chars.length > 1 ? Math.min(1200, chars.length * 60) : 0;
            const batchStartElapsed = Math.max(0, baseElapsed - spreadWindow);
            
            // 逐个处理所有字符
            for (let i = 0; i < chars.length; i++) {
                const char = chars[i];
                
                // 检查是否完成
                if (this.currentIndex >= this.targetText.length) {
                    break;
                }
                
                this.totalKeystrokes++;
                
                const expectedChar = this.targetText[this.currentIndex];
                const isCorrect = char === expectedChar;
                
                // 记录输入历史
                this.typedHistory.push({
                    char: char,
                    index: this.currentIndex,
                    isCorrect: isCorrect,
                    timestamp: chars.length > 1
                        ? Math.round(batchStartElapsed + (spreadWindow * ((i + 1) / chars.length)))
                        : baseElapsed
                });
                
                if (isCorrect) {
                    this.correctKeystrokes++;
                    this.playSound('correct');
                } else {
                    this.errorCount++;
                    this.errorIndices.add(this.currentIndex);
                    this.playSound('error');
                }
                
                this.currentIndex++;
            }
            
            // 清空输入框
            input.value = '';
            
            this.render();
            this.updateStats();
            
            // 检查是否完成
            if (this.currentIndex >= this.targetText.length) {
                this.complete();
            }
        }
    }
    
    handleCompositionStart(e) {
        if (!this.startTime && !this.hasStartedTyping) {
            this.startTime = Date.now();
        }
        this.isComposing = true;
    }
    
    async handleCompositionEnd(e) {
        this.isComposing = false;
        await this.handleInput(e);
    }
    
    loadSettings() {
        // 加载上次使用的模式和难度
        const savedMode = Utils.localGet('lastMode', 'chinese');
        const savedDifficulty = Utils.localGet('lastDifficulty', 'beginner');
        
        this.mode = savedMode;
        this.difficulty = savedDifficulty;
        
        // 更新UI - 模式按钮
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === savedMode);
        });
        
        // 更新UI - 难度按钮
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.diff === savedDifficulty);
        });
        
        // 加载字体大小
        const fontSize = Utils.localGet('fontSize', 24);
        this.setFontSize(fontSize);
    }
    
    saveSettings() {
        Utils.localSet('lastMode', this.mode);
        Utils.localSet('lastDifficulty', this.difficulty);
    }
    
    // showPrompt is implemented earlier; duplicate removed to avoid TS duplicate implementation error
    
    async start() {
        if (this.isActive) return;
        
        // 重新获取DOM元素（确保存在）
        this.cacheDOMElements();
        
        // 保存设置
        this.saveSettings();
        
        // 如果没有文本（异常情况），加载一个
        if (!this.targetText) {
            await this.loadNewText();
        }
        
        // 确保统计数据归零（修复上一局数据残留的问题）
        this.resetStats();
        
        // 开始训练
        this.isActive = true;
        this.isPaused = false;
        this.startTime = this.startTime || Date.now();
        this.totalPausedTime = 0;
        this.hasStartedTyping = true;
        
        // 更新按钮状态
        this.updateButtonStates();
        
        // 渲染显示（移除淡显效果）
        if (this.displayEl) {
            this.displayEl.classList.remove('text-dimmed');
        }
        this.render();
        
        // 开始计时器
        this.startTimer();
        
        // 聚焦（确保能接收键盘输入）
        this.focusInput();
    }
    
    // 准备开始（聚焦但不计时）
    prepareToStart() {
        if (this.isActive) return;
        
        this.cacheDOMElements();
        this.focusInput();
        
        // 视觉反馈：移除淡显，准备迎接输入
        if (this.displayEl) {
            this.displayEl.classList.remove('text-dimmed');
            // 可以添加一个提示，或者高亮第一个字符
        }
        
        // 按钮状态更新为"准备中"
        if (this.startBtn) {
            this.startBtn.textContent = '暂停';
            this.startBtn.classList.remove('primary');
        }
    }
    
    async loadNewText() {
        let content = null;
        
        // 首先尝试从数据库获取文本
        if (typeof db !== 'undefined') {
            try {
                if (!db.isInitialized) {
                    await db.init();
                }
                content = await this.getTextFromDatabase();
            } catch (error) {
                console.warn('[loadNewText] Failed to get text from database:', error);
            }
        }
        
        if (!content || !content.text) {
            const wordbankContent = WordBank.getText(this.mode, this.difficulty);
            content = {
                id: null,
                text: wordbankContent.text,
                difficulty: this.difficulty,
                source: 'wordbank',
                tags: []
            };
        }
        
        this.targetText = content.text;
        this.currentTextId = content.id || null;
        this.currentIndex = 0;
        this.typedHistory = [];
        this.errorIndices = new Set();
        this.missedIndices = new Set();
        
        // 预渲染
        this.render();
        if (this.displayEl) {
            this.displayEl.classList.add('text-dimmed');
        }
    }
    
    /**
     * 从数据库获取随机文本
     */
    async getTextFromDatabase() {
        return new Promise((resolve, reject) => {
            try {
                if (!db || !db.db) {
                    resolve(null);
                    return;
                }
                
                if (!db.db.objectStoreNames.contains('texts')) {
                    resolve(null);
                    return;
                }
                
                const transaction = db.db.transaction(['texts'], 'readonly');
                const store = transaction.objectStore('texts');
                const request = store.getAll();
                
                request.onsuccess = (event) => {
                    const texts = event.target.result;
                    
                    const candidates = [];
                    texts.forEach(text => {
                        if (text.mode === this.mode && 
                            text.difficulty === this.difficulty &&
                            text.text && 
                            text.text.length > 0) {
                            candidates.push(text);
                        }
                    });
                    
                    if (candidates.length > 0) {
                        const selected = candidates[Math.floor(Math.random() * candidates.length)];
                        resolve({
                            id: selected.id,
                            text: selected.text,
                            difficulty: selected.difficulty,
                            tags: selected.tags || []
                        });
                    } else {
                        resolve(null);
                    }
                };
                
                request.onerror = () => {
                    console.error('[getTextFromDatabase] Error fetching texts:', request.error);
                    reject(request.error);
                };
            } catch (error) {
                console.error('[getTextFromDatabase] Error accessing database:', error);
                reject(error);
            }
        });
    }
    
    resetStats() {
        this.totalKeystrokes = 0;
        this.correctKeystrokes = 0;
        this.errorCount = 0;
        this.backspaceCount = 0;
        this.hasStartedTyping = false;
    }
    
    // 完全重置状态（内部用）
    internalReset() {
        this.stopTimer();
        this.isActive = false;
        this.isPaused = false;
        this.startTime = null;
        this.endTime = null;
        this.totalPausedTime = 0;
        this.lastPauseStart = null;
        
        this.currentIndex = 0;
        this.typedHistory = [];
        this.errorIndices.clear();
        this.missedIndices.clear();
        
        // 清空隐藏输入框的值，防止残留
        const hiddenInput = document.getElementById('hidden-input');
        if (hiddenInput) {
            hiddenInput.value = '';
        }
        
        this.resetStats();
        
        // 更新UI
        if (this.displayEl) {
            this.displayEl.classList.add('text-dimmed');
        }
        this.render();
        this.updateStats();
        this.updateButtonStates();
    }
    
    updateButtonStates() {
        // 新逻辑：所有按钮大部分时间都可用
        if (this.startBtn) {
            if (this.isActive) {
                this.startBtn.textContent = '暂停';
                this.startBtn.classList.remove('primary');
            } else if (this.isPaused) {
                this.startBtn.textContent = '继续';
                this.startBtn.classList.add('primary');
            } else {
                this.startBtn.textContent = '开始训练';
                this.startBtn.classList.add('primary');
            }
            this.startBtn.disabled = false;
        }
        
        if (this.resetBtn) {
            // 重新开始总是可用
            this.resetBtn.disabled = false;
        }
        
        if (this.nextBtn) {
            // 下一段总是可用
            this.nextBtn.disabled = false;
        }
    }
    
    reset() {
        // 停止当前训练
        this.isActive = false;
        this.isPaused = false;
        this.stopTimer();
        
        // 重置数据但保持文本不变
        this.internalReset();
        
        // 聚焦，准备重新开始
        this.prepareToStart();
    }
    
    stop() {
        this.isActive = false;
        this.isPaused = false;
        this.endTime = this.endTime || Date.now();
        
        this.stopTimer();
        this.updateButtonStates();
    }
    
    async next() {
        // 停止当前
        this.isActive = false;
        this.isPaused = false;
        this.endTime = null;
        this.stopTimer();
        
        // 加载新文本
        await this.loadNewText();
        
        // 重置状态
        this.internalReset();
        
        // 聚焦
        this.prepareToStart();
    }
    
    pause() {
        if (!this.isActive || this.isPaused) return;
        this.isPaused = true;
        this.isActive = false; // 暂停时标记为非活动，防止输入
        this.lastPauseStart = Date.now();
        this.stopTimer();
        
        // 视觉反馈
        if (this.displayEl) {
            this.displayEl.classList.add('text-dimmed');
            this.displayEl.innerHTML = '<div class="paused-overlay">已暂停 - 点击继续或按任意键恢复</div>';
        }
        
        this.updateButtonStates();
    }
    
    resume() {
        if (this.isPaused) {
            this.isPaused = false;
            this.isActive = true;
            this.totalPausedTime += Date.now() - this.lastPauseStart;
            this.lastPauseStart = null;
            
            this.startTimer();
            this.updateButtonStates();
            
            // 恢复显示
            if (this.displayEl) {
                this.displayEl.classList.remove('text-dimmed');
            }
            this.render();
            
            this.focusInput();
        }
    }
    
    handleBackspace() {
        if (this.currentIndex <= 0 || this.typedHistory.length === 0) return;
        
        this.backspaceCount++;
        this.currentIndex--;
        const removedEntry = this.typedHistory.pop();

        if (this.totalKeystrokes > 0) {
            this.totalKeystrokes--;
        }

        if (removedEntry) {
            if (removedEntry.isCorrect) {
                if (this.correctKeystrokes > 0) {
                    this.correctKeystrokes--;
                }
            } else if (this.errorCount > 0) {
                this.errorCount--;
            }
        }
        
        // 移除该位置可能存在的错误标记
        if (this.errorIndices.has(this.currentIndex)) {
            this.errorIndices.delete(this.currentIndex);
        }

        if (this.missedIndices.has(this.currentIndex)) {
            this.missedIndices.delete(this.currentIndex);
        }
        
        this.render();
        this.updateStats();
    }
    
    // 移除 cycleMode 方法
    
    render() {
        if (!this.displayEl || !this.targetText) return;

        var html = '';

        var makeChar = function (char, index, currentIndex, errorIndices, missedIndices) {
            var cn = 'char';
            if (index < currentIndex) {
                if (errorIndices.has(index)) { cn += ' char-error'; }
                else { cn += ' char-correct'; }
            } else if (index === currentIndex) {
                cn += ' char-cursor';
            } else {
                cn += ' char-pending';
            }
            if (index < currentIndex && missedIndices.has(index)) {
                cn += ' char-missed';
            }
            var esc = (function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; })(char);
            return '<span class="' + cn + '" data-index="' + index + '">' + esc + '</span>';
        }.bind(this);

        if (this.mode === 'english') {
            // 英文模式：按单词分组，单词内字母不换行
            var wordStart = 0;
            for (var i = 0; i <= this.targetText.length; i++) {
                // 空格或文本结尾视为单词边界
                if (i === this.targetText.length || this.targetText[i] === ' ') {
                    if (i > wordStart) {
                        html += '<span class="word">';
                        for (var j = wordStart; j < i; j++) {
                            html += makeChar(this.targetText[j], j, this.currentIndex, this.errorIndices, this.missedIndices);
                        }
                        html += '</span>';
                    }
                    if (i < this.targetText.length && this.targetText[i] === ' ') {
                        html += makeChar(' ', i, this.currentIndex, this.errorIndices, this.missedIndices);
                    }
                    wordStart = i + 1;
                }
            }
        } else {
            // 中文模式：逐字渲染
            for (var k = 0; k < this.targetText.length; k++) {
                html += makeChar(this.targetText[k], k, this.currentIndex, this.errorIndices, this.missedIndices);
            }
        }
        
        this.displayEl.innerHTML = html;
        
        // 根据训练状态设置淡显效果
        if (this.isActive) {
            this.displayEl.classList.remove('text-dimmed');
        } else {
            // 未开始状态，添加淡显类
            this.displayEl.classList.add('text-dimmed');
        }
        
        // 根据语言模式设置相应的类
        this.displayEl.classList.remove('english-mode', 'chinese-mode');
        this.displayEl.classList.add(this.mode + '-mode');
        
        // 滚动到当前字符位置
        this.scrollToCurrent();
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    scrollToCurrent() {
        if (this.currentIndex >= this.targetText.length) return;
        
        const currentChar = this.displayEl.querySelector(`[data-index="${this.currentIndex}"]`);
        if (currentChar) {
            // 检查字符是否在可视区域内
            const container = this.displayEl;
            const containerRect = container.getBoundingClientRect();
            const charRect = currentChar.getBoundingClientRect();
            
            const isVisible = (
                charRect.left >= containerRect.left &&
                charRect.right <= containerRect.right
            );
            
            // 只在字符不在可视区域时才滚动
            if (!isVisible) {
                const relativeLeft = charRect.left - containerRect.left;
                const scrollTarget = container.scrollLeft + relativeLeft - containerRect.width / 2 + charRect.width / 2;
                
                container.scrollTo({
                    left: scrollTarget,
                    behavior: 'smooth'
                });
            }
        }
    }
    
    updateStats() {
        const elapsed = this.getElapsedTime();
        const effectiveWpmTime = this.getEffectiveWpmTime();
        const wpm = Utils.calculateWPM(this.correctKeystrokes, effectiveWpmTime, this.mode);
        const accuracy = Utils.calculateAccuracy(this.totalKeystrokes, this.errorCount);
        const progress = this.targetText.length > 0 
            ? Math.round((this.currentIndex / this.targetText.length) * 100) 
            : 0;
        
        // 更新显示
        if (this.speedEl) this.speedEl.textContent = wpm;
        if (this.accuracyEl) this.accuracyEl.textContent = accuracy;
        if (this.progressEl) this.progressEl.textContent = progress;
        if (this.timeEl) this.timeEl.textContent = Utils.formatTime(elapsed);
    }
    
    getElapsedTime() {
        if (!this.startTime) return 0;
        
        let elapsed;
        if (this.isActive) {
            elapsed = (Date.now() - this.startTime - this.totalPausedTime) / 1000;
        } else {
            elapsed = (this.endTime - this.startTime - this.totalPausedTime) / 1000;
        }
        
        return Math.max(0, elapsed);
    }

    getEffectiveWpmTime() {
        const elapsed = this.getElapsedTime();

        if (this.typedHistory.length <= 1) {
            return elapsed;
        }

        const firstTimestamp = this.typedHistory[0]?.timestamp || 0;
        const lastTimestamp = this.typedHistory[this.typedHistory.length - 1]?.timestamp || 0;
        const historyElapsed = Math.max(0, lastTimestamp / 1000);
        const historySpan = Math.max(0, (lastTimestamp - firstTimestamp) / 1000);
        const perCharFloor = this.mode === 'chinese'
            ? Math.min(6, this.correctKeystrokes * 0.12)
            : Math.min(6, this.correctKeystrokes * 0.08);

        return Math.max(elapsed, historyElapsed, historySpan, perCharFloor, 1);
    }
    
    startTimer() {
        this.stopTimer();
        this.timerInterval = setInterval(() => {
            this.updateStats();
        }, 100);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    complete() {
        if (this.currentIndex < this.targetText.length) {
            return;
        }

        if (this.errorIndices.size > 0) {
            const firstErrorIndex = Math.min(...this.errorIndices);

            this.currentIndex = firstErrorIndex;
            this.typedHistory = this.typedHistory.slice(0, firstErrorIndex);
            this.totalKeystrokes = this.typedHistory.length;
            this.correctKeystrokes = this.typedHistory.filter(entry => entry.isCorrect).length;
            this.errorCount = this.totalKeystrokes - this.correctKeystrokes;
            this.errorIndices = new Set();
            this.missedIndices = new Set([...this.missedIndices].filter(index => index < firstErrorIndex));

            this.render();
            this.updateStats();
            this.focusInput();

            if (window.app && typeof window.app.showToast === 'function') {
                window.app.showToast('存在未修正错误，请修改后继续完成训练', 'warning');
            }

            return;
        }

        this.stop();
        this.calculateMissedChars();
        
        // 生成结果
        const result = this.getResult();
        
        // 显示结果弹窗
        this.showResultModal(result);
        
        // 保存到历史记录
        this.saveToHistory(result);
    }
    
    calculateMissedChars() {
        // 遍历所有输入，检查是否有漏打的字符
        for (let i = 0; i < this.currentIndex; i++) {
            if (!this.typedHistory[i] || this.typedHistory[i].index !== i) {
                this.missedIndices.add(i);
            }
        }
    }
    
    getResult() {
        const elapsed = this.getElapsedTime();
        const effectiveWpmTime = this.getEffectiveWpmTime();
        const wpm = Utils.calculateWPM(this.correctKeystrokes, effectiveWpmTime, this.mode);
        const cpm = Utils.calculateCPM(this.correctKeystrokes, effectiveWpmTime);
        const accuracy = Utils.calculateAccuracy(this.totalKeystrokes, this.errorCount);
        const level = Utils.getLevel(wpm);
        
        return {
            mode: this.mode,
            difficulty: this.difficulty,
            textId: this.currentTextId,
            textLength: this.targetText.length,
            time: elapsed,
            wpm: wpm,
            cpm: cpm,
            accuracy: accuracy,
            errors: this.errorCount,
            backspaces: this.backspaceCount,
            totalKeystrokes: this.totalKeystrokes,
            level: level,
            timestamp: Date.now(),
            typedHistory: [...this.typedHistory],
            errorIndices: [...this.errorIndices],
            missedIndices: [...this.missedIndices]
        };
    }
    
    showResultModal(result) {
        const modal = document.getElementById('result-modal');
        if (!modal) return;
        
        // 填充数据
        const wpmEl = document.getElementById('result-wpm');
        const accuracyEl = document.getElementById('result-accuracy');
        const timeEl = document.getElementById('result-time');
        const charsEl = document.getElementById('result-chars');
        const errorsEl = document.getElementById('result-errors');
        const levelEl = document.getElementById('result-level');
        const suggestionsList = document.getElementById('suggestions-list');
        
        if (wpmEl) wpmEl.textContent = result.wpm;
        if (accuracyEl) accuracyEl.textContent = result.accuracy;
        if (timeEl) timeEl.textContent = Utils.formatTime(result.time);
        if (charsEl) charsEl.textContent = result.textLength;
        if (errorsEl) errorsEl.textContent = result.errors;
        if (levelEl) {
            levelEl.textContent = result.level.name;
            levelEl.style.color = result.level.color;
        }
        
        // 生成智能建议
        if (suggestionsList) {
            suggestionsList.innerHTML = this.generateSuggestions(result);
        }
        
        // 显示弹窗
        modal.classList.add('active');
    }
    
    generateSuggestions(result) {
        var suggestions = [];

        // LVG icon helper
        var svg = function (d, vB) { vB = vB || '0 0 24 24'; return '<svg width="20" height="20" viewBox="' + vB + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };

        // 速度分析建议
        if (result.wpm < 20) {
            suggestions.push({
                icon: svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
                text: '您的当前速度为<strong>初级水平</strong>。建议从基础指法开始练习，熟悉键盘布局是提高速度的第一步。'
            });
        } else if (result.wpm < 40) {
            suggestions.push({
                icon: svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
                text: '您的打字速度已达到<strong>入门水平</strong>。继续保持每日练习，逐步提高盲打能力。'
            });
        } else if (result.wpm < 60) {
            suggestions.push({
                icon: svg('<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'),
                text: '您的速度处于<strong>中级水平</strong>。建议开始练习常用词组的连续输入，减少视觉切换。'
            });
        } else if (result.wpm < 80) {
            suggestions.push({
                icon: svg('<polyline points="22 17 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 6 1 6 1 12"/>'),
                text: '您已达到<strong>高级水平</strong>！继续保持，可以尝试更高难度的文本训练。'
            });
        } else {
            suggestions.push({
                icon: svg('<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>'),
                text: '太棒了！您的速度已达到<strong>专家水平</strong>。建议挑战专业领域的复杂文本。'
            });
        }

        // 准确率建议
        if (result.accuracy < 80) {
            suggestions.push({
                icon: svg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
                text: '准确率为' + result.accuracy + '%偏低。打字速度过快可能导致错误增加，建议<strong>适当放慢速度</strong>，先确保准确率。'
            });
        } else if (result.accuracy < 95) {
            suggestions.push({
                icon: svg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
                text: '准确率为' + result.accuracy + '%表现不错。仍有提升空间，注意<strong>易错字符</strong>的练习。'
            });
        } else {
            suggestions.push({
                icon: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2l3 10h-6l3-10z"/><path d="M12 22V12"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M5.64 5.64l2.83 2.83"/><path d="M15.54 15.54l2.83 2.83"/><path d="M18.36 5.64l-2.83 2.83"/><path d="M8.46 15.54l-2.83 2.83"/>'),
                text: '准确率' + result.accuracy + '%非常优秀！您的输入精准度已经很高，可以尝试<strong>提高速度</strong>。'
            });
        }

        return suggestions.map(function (s) {
            return '<div class="suggestion-item"><span class="suggestion-icon">' + s.icon + '</span><span class="suggestion-text">' + s.text + '</span></div>';
        }).join('');
    }
    
    saveToHistory(result) {
        // 主存储：IndexedDB
        if (typeof db !== 'undefined' && db.isInitialized) {
            var record = {
                id: Utils.generateId(),
                mode: result.mode,
                difficulty: result.difficulty,
                wpm: result.wpm,
                accuracy: result.accuracy,
                time: result.time,
                errors: result.errors,
                textLength: result.textLength,
                textId: result.textId || null,
                timestamp: result.timestamp
            };
            db.addHistory(record).catch(function (err) {
                console.error('[TypingTrainer] Failed to save history to IndexedDB:', err);
            });
        }

        // 备份：localStorage（保留兼容性）
        var history = Utils.localGet('typingHistory', []);
        history.unshift({
            id: Utils.generateId(),
            mode: result.mode,
            difficulty: result.difficulty,
            wpm: result.wpm,
            accuracy: result.accuracy,
            time: result.time,
            errors: result.errors,
            textId: result.textId || null,
            timestamp: result.timestamp
        });
        if (history.length > 100) history.pop();
        Utils.localSet('typingHistory', history);
    }
    
    playSound(type) {
        // 检查音效设置
        const soundEnabled = Utils.localGet('soundEnabled', true);
        if (!soundEnabled) return;
        
        Utils.playTypingSound(type);
    }
    
    setFontSize(size) {
        if (this.displayEl) {
            this.displayEl.style.fontSize = `${size}px`;
        }
    }
    
    focusInput() {
        // 获取或创建隐藏的输入框
        let hiddenInput = document.getElementById('hidden-input');
        if (!hiddenInput) {
            hiddenInput = document.createElement('input');
            hiddenInput.id = 'hidden-input';
            hiddenInput.type = 'text';
            // 修正样式：确保元素有尺寸且不在视图外过远（避免滚动），但完全透明
            // pointer-events: none 可能导致无法聚焦？通常不会，但为了保险起见，可以移除
            // 或者设置 opacity: 0
            hiddenInput.style.cssText = 'position:fixed;top:50%;left:50%;opacity:0;width:1px;height:1px;z-index:-1;';
            hiddenInput.autocomplete = 'off';
            hiddenInput.autocapitalize = 'off';
            hiddenInput.autocorrect = 'off';
            hiddenInput.spellcheck = 'false';
            document.body.appendChild(hiddenInput);
        }
        
        // 定义事件处理函数（保存引用以便解绑）
        if (!this._handleHiddenInputKeydown) {
            this._handleHiddenInputKeydown = (e) => {
                if (!this.isActive && !this.isPaused && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
                    if (!this.startTime && !this.hasStartedTyping) {
                        this.startTime = Date.now();
                    }
                }

                if (e.key === 'Escape') {
                    // 如果有模态框打开，不阻止冒泡，让document上的App监听器处理（用于关闭弹窗）
                    if (document.querySelector('.modal.active')) {
                        return;
                    }
                    
                    e.preventDefault();
                    e.stopPropagation();
                    // Esc 键改为直接切换到下一段
                    this.next().then(() => {
                        if (window.app) window.app.showToast('➜ 已切换到下一段', 'success');
                    });
                }
                // 允许退格键
                if (e.key === 'Backspace') {
                    e.preventDefault();
                    e.stopPropagation();
                    this.handleBackspace();
                }
            };
        }
        
        // 先解绑再绑定，防止重复绑定导致执行多次
        hiddenInput.removeEventListener('keydown', this._handleHiddenInputKeydown);
        hiddenInput.addEventListener('keydown', this._handleHiddenInputKeydown);
        
        // Input 相关事件也重新绑定
        hiddenInput.removeEventListener('input', (e) => this.handleInput(e)); // 注意：这里匿名函数无法解绑！这是一个潜在bug
        // 修正：使用绑定了 this 的方法引用
        if (!this._boundHandleInput) {
            this._boundHandleInput = this.handleInput.bind(this);
            this._boundCompositionStart = this.handleCompositionStart.bind(this);
            this._boundCompositionEnd = this.handleCompositionEnd.bind(this);
        }
        
        hiddenInput.removeEventListener('input', this._boundHandleInput);
        hiddenInput.removeEventListener('compositionstart', this._boundCompositionStart);
        hiddenInput.removeEventListener('compositionend', this._boundCompositionEnd);
        
        hiddenInput.addEventListener('input', this._boundHandleInput);
        hiddenInput.addEventListener('compositionstart', this._boundCompositionStart);
        hiddenInput.addEventListener('compositionend', this._boundCompositionEnd);
        
        // 聚焦
        hiddenInput.focus({ preventScroll: true });
    }
}


// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TypingTrainer;
}
