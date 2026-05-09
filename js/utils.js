/**
 * SmartType Pro - 工具函数模块
 */

const Utils = {
    /**
     * 格式化时间（秒） -> MM:SS
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * 格式化时间（毫秒） -> HH:MM:SS
     */
    formatTimeLong(ms) {
        const hours = Math.floor(ms / 3600000);
        const minutes = Math.floor((ms % 3600000) / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds}s`;
        } else {
            return `${seconds}s`;
        }
    },

    /**
     * 计算WPM (每分钟单词数)
     * @param {number} chars - 字符数
     * @param {number} timeInSeconds - 时间（秒）
     * @param {string} mode - 模式 ('chinese' | 'english' | 'mixed')
     */
    calculateWPM(chars, timeInSeconds, mode = 'english') {
        const safeChars = Math.max(0, Number(chars) || 0);
        const safeTime = Math.max(0, Number(timeInSeconds) || 0);
        const effectiveTime = Math.max(safeTime, 1);
        
        if (safeChars === 0 || effectiveTime === 0) return 0;
        
        let words;
        if (mode === 'chinese') {
            words = safeChars;
        } else {
            words = safeChars / 5;
        }
        
        return Math.round((words / effectiveTime) * 60);
    },

    /**
     * 计算CPM (每分钟字符数)
     */
    calculateCPM(chars, timeInSeconds) {
        const safeChars = Math.max(0, Number(chars) || 0);
        const safeTime = Math.max(0, Number(timeInSeconds) || 0);

        if (safeChars === 0 || safeTime === 0) return 0;
        return Math.round((safeChars / Math.max(safeTime, 1)) * 60);
    },

    /**
     * 计算准确率
     */
    calculateAccuracy(totalChars, errors) {
        const safeTotal = Math.max(0, Number(totalChars) || 0);
        const safeErrors = Math.max(0, Number(errors) || 0);

        if (safeTotal === 0) return 0;
        return Math.max(0, Math.min(100, Math.round(((safeTotal - safeErrors) / safeTotal) * 100)));
    },

    /**
     * 获取当前日期字符串（YYYY-MM-DD）
     */
    getDateString() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    },

    /**
     * 获取本周开始日期
     */
    getWeekStartDate() {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        const weekStart = new Date(now.setDate(diff));
        return `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;
    },

    /**
     * 获取本月开始日期
     */
    getMonthStartDate() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    },

    /**
     * 随机数组元素
     */
    randomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },

    /**
     * 随机获取n个数组元素
     */
    randomItems(arr, n) {
        const shuffled = [...arr].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, n);
    },

    /**
     * 打乱字符串顺序
     */
    shuffleString(str) {
        return str.split('').sort(() => 0.5 - Math.random()).join('');
    },

    /**
     * 计算字符串相似度（Levenshtein距离）
     */
    levenshteinDistance(str1, str2) {
        const m = str1.length;
        const n = str2.length;
        const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;

        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (str1[i - 1] === str2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
                }
            }
        }

        return dp[m][n];
    },

    /**
     * 生成唯一ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },

    /**
     * 限制字符串长度
     */
    truncate(str, maxLength = 50) {
        if (str.length <= maxLength) return str;
        return str.substring(0, maxLength) + '...';
    },

    /**
     * 获取等级名称
     */
    getLevel(wpm) {
        if (wpm < 20) return { name: '新手', level: 1, color: '#6c757d' };
        if (wpm < 40) return { name: '初级', level: 2, color: '#17a2b8' };
        if (wpm < 60) return { name: '中级', level: 3, color: '#4ecca3' };
        if (wpm < 80) return { name: '高级', level: 4, color: '#ffc107' };
        if (wpm < 100) return { name: '专家', level: 5, color: '#fd7e14' };
        return { name: '大师', level: 6, color: '#dc3545' };
    },

    /**
     * 获取稳定性等级
     */
    getStabilityLevel(consistency) {
        if (consistency < 50) return { name: '不稳定', color: '#ff6b6b' };
        if (consistency < 70) return { name: '一般', color: '#ffd93d' };
        if (consistency < 85) return { name: '稳定', color: '#4ecca3' };
        return { name: '非常稳定', color: '#17a2b8' };
    },

    /**
     * 节流函数
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 防抖函数
     */
    debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    },

    /**
     * 本地存储操作 - 设置
     */
    localSet(key, value) {
        try {
            localStorage.setItem(`smarttype_${key}`, JSON.stringify(value));
            return true;
        } catch (e) {
            console.warn('LocalStorage storage failed:', e);
            return false;
        }
    },

    /**
     * 本地存储操作 - 获取
     */
    localGet(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(`smarttype_${key}`);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.warn('LocalStorage read failed:', e);
            return defaultValue;
        }
    },

    /**
     * 本地存储操作 - 删除
     */
    localRemove(key) {
        try {
            localStorage.removeItem(`smarttype_${key}`);
            return true;
        } catch (e) {
            console.warn('LocalStorage delete failed:', e);
            return false;
        }
    },

    /**
     * 清空所有本地存储
     */
    localClear() {
        try {
            const keys = Object.keys(localStorage).filter(key => key.startsWith('smarttype_'));
            keys.forEach(key => localStorage.removeItem(key));
            return true;
        } catch (e) {
            console.warn('LocalStorage clear failed:', e);
            return false;
        }
    },

    /**
     * 获取或创建共享的 AudioContext
     */
    getAudioContext() {
        if (!this.audioContext) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioContext = new AudioContext();
            }
        }
        // 如果上下文被挂起（浏览器的自动播放策略），尝试恢复
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume().catch(() => {});
        }
        return this.audioContext;
    },

    /**
     * 创建打字音效
     */
    playTypingSound(type = 'correct') {
        try {
            const audioContext = this.getAudioContext();
            if (!audioContext) return;

            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            if (type === 'correct') {
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
            } else if (type === 'error') {
                oscillator.frequency.value = 200;
                oscillator.type = 'square';
            }

            // 使用当前时间防止累积延迟
            const now = audioContext.currentTime;
            
            // 更平滑的音量包络
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

            oscillator.start(now);
            oscillator.stop(now + 0.1);
            
            // 播放完毕后断开连接，帮助垃圾回收
            setTimeout(() => {
                oscillator.disconnect();
                gainNode.disconnect();
            }, 150);
            
        } catch (e) {
            // Audio API warning suppressed
        }
    },
    /**
     * 异步通用确认对话框（替代 window.confirm）
     * 返回 Promise<boolean>
     */
    showConfirm(message, title = '确认', confirmText = '确认') {
        return new Promise((resolve) => {
            // 移除已有的通用模态（如果存在）
            const existing = document.getElementById('globalConfirmModal');
            if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay active';
            overlay.id = 'globalConfirmModal';

            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');

            // generate unique ids for accessibility
            const uniq = 'globalConfirm_' + this.generateId();
            const titleId = uniq + '_title';
            const descId = uniq + '_desc';

            modal.innerHTML = `
                <div class="modal-header">
                    <h3 class="modal-title" id="${titleId}">${title}</h3>
                    <button type="button" class="modal-close" aria-label="关闭">&times;</button>
                </div>
                <div id="${descId}" style="color: #ccc; line-height: 1.6; margin-bottom: 1rem;">${message.replace(/\n/g, '<br>')}</div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" id="genericCancelBtn" data-test="modal-cancel">取消</button>
                    <button type="button" class="btn btn-danger" id="genericConfirmBtn" data-test="modal-confirm">${confirmText}</button>
                </div>
            `;

            overlay.appendChild(modal);
            document.body.appendChild(overlay);

            const cleanup = (result) => {
                overlay.classList.remove('active');
                setTimeout(() => {
                    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
                    resolve(result);
                }, 180);
                document.removeEventListener('keydown', combinedKeyHandler);
            };

            // focus trap: keep Tab cycling inside modal
            const focusableSelector = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
            const focusable = () => Array.from(modal.querySelectorAll(focusableSelector)).filter(el => el.offsetParent !== null);

            const combinedKeyHandler = (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    cleanup(false);
                    return;
                }

                if (e.key === 'Tab') {
                    const nodes = focusable();
                    if (nodes.length === 0) return;
                    const first = nodes[0];
                    const last = nodes[nodes.length - 1];
                    if (e.shiftKey) {
                        if (document.activeElement === first) {
                            e.preventDefault();
                            last.focus();
                        }
                    } else {
                        if (document.activeElement === last) {
                            e.preventDefault();
                            first.focus();
                        }
                    }
                }
            };

            document.addEventListener('keydown', combinedKeyHandler);

            modal.querySelector('.modal-close').addEventListener('click', () => cleanup(false));
            modal.querySelector('#genericCancelBtn').addEventListener('click', () => cleanup(false));
            modal.querySelector('#genericConfirmBtn').addEventListener('click', () => cleanup(true));

            // accessibility attributes
            modal.setAttribute('aria-labelledby', titleId);
            modal.setAttribute('aria-describedby', descId);

            // 将焦点设置到确认按钮或第一个可聚焦元素
            const confirmBtn = modal.querySelector('#genericConfirmBtn');
            const nodes = focusable();
            if (confirmBtn) {
                confirmBtn.focus();
            } else if (nodes.length > 0) {
                nodes[0].focus();
            }
        });
    },

    /**
     * 简单替代 window.alert 的非阻塞通知（使用 toast）
     */
    showAlert(message, type = 'info') {
        // 优先使用 App 实例上的 showToast
        if (typeof window !== 'undefined' && window.app && typeof window.app.showToast === 'function') {
            window.app.showToast(message, type === 'danger' ? 'warning' : (type === 'success' ? 'success' : 'info'));
        } else {
            // 作为降级，使用 console
            console.log(`[${type}] ${message}`);
        }
    },



    /**
     * 为模态/overlay 添加可访问性支持和 focus-trap
     * 返回一个 cleanup 函数，用来在关闭模态时移除事件监听并恢复焦点
     * 用法: const cleanup = Utils.attachModalAccessibility(overlayElement); // 调用 cleanup() 在关闭时
     */
    attachModalAccessibility(container) {
        if (!container || !(container instanceof HTMLElement)) return () => {};

        const modal = container.querySelector('.modal') || container;
        if (!modal) return () => {};

        // 保存之前聚焦的元素
        const previousActive = document.activeElement;

        // ensure role/aria-modal
        modal.setAttribute('role', modal.getAttribute('role') || 'dialog');
        modal.setAttribute('aria-modal', 'true');

        // ensure labelledby/describe exist
        if (!modal.getAttribute('aria-labelledby')) {
            const t = modal.querySelector('.modal-title');
            if (t && t.id) modal.setAttribute('aria-labelledby', t.id);
        }
        if (!modal.getAttribute('aria-describedby')) {
            const d = modal.querySelector('.modal-body, .import-body, #import-status');
            if (d && d.id) modal.setAttribute('aria-describedby', d.id);
        }

        const focusableSelector = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

        const getFocusable = () => Array.from(modal.querySelectorAll(focusableSelector)).filter(el => el.offsetParent !== null);

        const keyHandler = (e) => {
            if (e.key === 'Escape') {
                // attempt to find a close button
                const closeBtn = modal.querySelector('.modal-close, .btn-close');
                if (closeBtn) closeBtn.click();
                else if (container && container.remove) container.remove();
            }

            if (e.key === 'Tab') {
                const nodes = getFocusable();
                if (nodes.length === 0) return;
                const first = nodes[0];
                const last = nodes[nodes.length - 1];
                if (e.shiftKey) {
                    if (document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        };

        document.addEventListener('keydown', keyHandler);

        // focus first focusable
        const nodes = getFocusable();
        if (nodes.length > 0) nodes[0].focus();

        // return cleanup
        return () => {
            document.removeEventListener('keydown', keyHandler);
            try { if (previousActive && typeof previousActive.focus === 'function') previousActive.focus(); } catch (e) {}
        };
    }
};

// 导出工具
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}
