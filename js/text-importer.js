/**
 * SmartType Pro - Text Importer
 * 批量导入多样化的训练文本到 IndexedDB
 */

const TextImporter = {
    // 导入状态
    status: {
        isImporting: false,
        total: 0,
        imported: 0,
        failed: 0,
        currentCategory: ''
    },

    /**
     * 初始化导入器
     */
    async     init() {
        if (!db.isInitialized) {
            await db.init();
        }
    },

    /**
     * 批量导入所有多样化文本
     */
    async importAllDiverseTexts(progressCallback = null) {
        if (this.status.isImporting) {
            return { success: false, message: '导入正在进行中' };
        }

        this.status.isImporting = true;
        this.status.imported = 0;
        this.status.failed = 0;

        try {
            const texts = DiverseTextLibrary.getAllTextsForImport();
            this.status.total = texts.length;
            let skipped = 0;

            const categories = this.groupByCategory(texts);
            
            for (const [category, categoryTexts] of Object.entries(categories)) {
                this.status.currentCategory = category;

                for (const text of categoryTexts) {
                    try {
                        const result = await this.importText(text);
                        if (result.skipped) {
                            skipped++;
                        } else {
                            this.status.imported++;
                        }
                    } catch (error) {
                        this.status.failed++;
                    }

                    if (progressCallback) {
                        const processed = this.status.imported + skipped + this.status.failed;
                        progressCallback({
                            total: this.status.total,
                            imported: this.status.imported,
                            skipped: skipped,
                            failed: this.status.failed,
                            currentCategory: this.status.currentCategory,
                            progress: Math.round((processed / this.status.total) * 100)
                        });
                    }

                    // 每导入100条暂停一下，避免阻塞
                    if (this.status.imported % 100 === 0) {
                        await this.sleep(10);
                    }
                }
            }

            const result = {
                success: true,
                total: this.status.total,
                imported: this.status.imported,
                skipped: skipped,
                failed: this.status.failed,
                message: `导入完成：新增 ${this.status.imported} 条，跳过 ${skipped} 条重复，失败 ${this.status.failed} 条`
            };

            return result;

        } catch (error) {
            return {
                success: false,
                message: error.message,
                imported: this.status.imported,
                failed: this.status.failed
            };
        } finally {
            this.status.isImporting = false;
            this.status.currentCategory = '';
        }
    },

    /**
     * 按类别分组
     */
    groupByCategory(texts) {
        const groups = {};
        texts.forEach(text => {
            const category = text.category || '未分类';
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(text);
        });
        return groups;
    },

    /**
     * 检查文本是否已存在（去重）
     */
    async isTextExists(textData) {
        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const index = store.index('mode');
            
            const request = index.openCursor(IDBKeyRange.only(textData.mode));
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    const record = cursor.value;
                    // 比较文本内容（去除前后空格）
                    if (record.text.trim() === textData.text.trim()) {
                        resolve(true); // 找到重复
                        return;
                    }
                    cursor.continue();
                } else {
                    resolve(false); // 没有找到重复
                }
            };
            
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 导入单条文本（带去重）
     */
    async importText(textData) {
        // 首先检查是否已存在
        const exists = await this.isTextExists(textData);
        if (exists) {
            return { skipped: true, reason: 'duplicate' };
        }

        // 确定难度级别
        const difficulty = this.getDifficultyLevel(textData.difficultyScore);

        const record = {
            mode: textData.mode,
            level: difficulty,
            difficulty: difficulty,
            difficultyScore: textData.difficultyScore,
            type: textData.type || 'paragraph',
            text: textData.text,
            length: textData.length || textData.text.length,
            source: textData.source || 'imported',
            tags: textData.tags || [],
            importedAt: Date.now()
        };

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            
            const request = store.add(record);
            
            request.onsuccess = () => resolve({ id: request.result, skipped: false });
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 根据难度分数确定级别
     */
    getDifficultyLevel(score) {
        if (score <= 30) return 'beginner';
        if (score <= 55) return 'intermediate';
        if (score <= 75) return 'advanced';
        return 'expert';
    },

    /**
     * 检查文本库统计（去重后）
     */
    async checkLibraryStats() {
        if (!db.isInitialized) {
            await db.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            
            const request = store.getAll();
            
            request.onsuccess = () => {
                const texts = request.result;
                
                // 去重：使用内容和模式作为唯一键
                const seen = new Set();
                const uniqueTexts = texts.filter(text => {
                    const key = `${text.mode}_${text.text.trim()}`;
                    if (seen.has(key)) {
                        return false;
                    }
                    seen.add(key);
                    return true;
                });
                
                const stats = {
                    total: texts.length,
                    uniqueTotal: uniqueTexts.length,
                    duplicates: texts.length - uniqueTexts.length,
                    byMode: {},
                    byDifficulty: {},
                    byCategory: {}
                };

                uniqueTexts.forEach(text => {
                    // 按语言统计
                    stats.byMode[text.mode] = (stats.byMode[text.mode] || 0) + 1;
                    
                    // 按难度统计
                    stats.byDifficulty[text.difficulty] = (stats.byDifficulty[text.difficulty] || 0) + 1;
                    
                    // 按类别统计（从tags中获取）
                    if (text.tags && text.tags.length > 0) {
                        // 找到类别标签（通常是中文或英文的类别名）
                        const categoryTag = text.tags.find(tag => 
                            ['文学', 'Literature', '科技', 'Technology', '新闻', 'News', 
                             '生活', 'Lifestyle', '历史', 'History', '商业', 'Business', 
                             '自然', 'Nature'].includes(tag)
                        );
                        if (categoryTag) {
                            stats.byCategory[categoryTag] = (stats.byCategory[categoryTag] || 0) + 1;
                        }
                    }
                });

                resolve(stats);
            };
            
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 清除所有导入的文本（谨慎使用）
     */
    async clearImportedTexts() {
        if (!(await Utils.showConfirm('确定要清除所有导入的文本吗？此操作不可恢复。', '清除导入的文本', '清除'))) {
            return { success: false, message: '操作已取消' };
        }

        try {
            const transaction = db.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            
            // 获取所有文本
            const allTexts = await new Promise((resolve, reject) => {
                const request = store.getAll();
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });

            // 删除导入的文本（保留内置的）
            let deleted = 0;
            for (const text of allTexts) {
                if (text.source === 'DiverseTextLibrary' || text.source === 'imported') {
                    await new Promise((resolve, reject) => {
                        const request = store.delete(text.id);
                        request.onsuccess = () => resolve();
                        request.onerror = () => reject(request.error);
                    });
                    deleted++;
                }
            }

            return {
                success: true,
                message: `已清除 ${deleted} 条导入的文本`
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    },

    /**
     * 获取特定类别的文本
     */
    async getTextsByCategory(category, mode = null, limit = 10) {
        if (!db.isInitialized) {
            await db.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            
            const request = store.getAll();
            
            request.onsuccess = () => {
                const texts = request.result;
                const filtered = texts.filter(text => {
                    const hasCategory = text.tags && text.tags.includes(category);
                    const matchesMode = mode ? text.mode === mode : true;
                    return hasCategory && matchesMode;
                });
                
                // 随机选择
                const shuffled = filtered.sort(() => 0.5 - Math.random());
                resolve(shuffled.slice(0, limit));
            };
            
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 创建导入进度UI（使用统一 modal 结构）
     * 返回对象: { overlay, updateProgress(data), complete(message), error(message), close() }
     */
    createProgressUI() {
        const existing = document.getElementById('import-progress-overlay');
        if (existing) {
            return this._wrapProgressUI(existing);
        }

        const previousActive = document.activeElement;

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay active';
        overlay.id = 'import-progress-overlay';

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', '导入进度');

        modal.innerHTML = `
            <div class="modal-header">
                <h3 class="modal-title">📚 正在导入文本库</h3>
                <button type="button" class="modal-close" aria-label="关闭导入进度">&times;</button>
            </div>
            <div class="import-body">
                <div id="import-status" style="color: var(--text-secondary); margin-bottom: 1rem;">准备导入...</div>
                <div style="background: rgba(255,255,255,0.06); height: 10px; border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem;">
                    <div id="import-progress-bar" style="background: linear-gradient(90deg, var(--accent-primary), var(--accent-gradient-end)); height: 100%; width: 0%; transition: width 0.25s ease;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; color: var(--text-muted); font-size: 0.9rem;">
                    <span id="import-count">0 / 0</span>
                    <span id="import-percent">0%</span>
                </div>
            </div>
            <div class="modal-footer" style="margin-top:1rem;">
                <button type="button" class="btn modal-btn secondary" id="import-cancel-btn">取消</button>
            </div>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable) focusable.focus();

        // use Utils.attachModalAccessibility to handle focus trapping and Escape handling
        const cleanupAccessibility = (typeof Utils !== 'undefined' && typeof Utils.attachModalAccessibility === 'function')
            ? Utils.attachModalAccessibility(overlay)
            : () => {};

        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.addEventListener('click', () => { try { cleanupAccessibility(); } catch (e) {} if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); });
        const cancelBtn = modal.querySelector('#import-cancel-btn');
        if (cancelBtn) cancelBtn.addEventListener('click', () => { try { cleanupAccessibility(); } catch (e) {} if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); });

        return this._wrapProgressUI(overlay, () => { cleanupAccessibility(); if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); });
    },

    // 内部：封装 overlay 行为并返回统一接口
    _wrapProgressUI(overlay, closeFn) {
        const overlayEl = overlay instanceof HTMLElement ? overlay : document.getElementById('import-progress-overlay');
        const updateProgress = (data) => {
            const bar = overlayEl.querySelector('#import-progress-bar');
            const status = overlayEl.querySelector('#import-status');
            const count = overlayEl.querySelector('#import-count');
            const percent = overlayEl.querySelector('#import-percent');

            if (bar) bar.style.width = (data.progress || 0) + '%';
            if (status) status.textContent = data.currentCategory ? `正在导入: ${data.currentCategory}` : '导入中...';
            if (count) count.textContent = `${data.imported || 0} / ${data.total || 0}`;
            if (percent) percent.textContent = (data.progress || 0) + '%';
        };

        const complete = (message) => {
            const status = overlayEl.querySelector('#import-status');
            if (status) status.innerHTML = `<span style="color: var(--success);">✓ ${message}</span>`;
            setTimeout(() => {
                if (closeFn) closeFn();
                else overlayEl.remove();
            }, 1200);
        };

        const error = (message) => {
            const status = overlayEl.querySelector('#import-status');
            if (status) status.innerHTML = `<span style="color: var(--error);">✗ ${message}</span>`;
        };

        const close = () => {
            if (typeof closeFn === 'function') return closeFn();
            const el = document.getElementById('import-progress-overlay');
            if (el && el.parentNode) el.parentNode.removeChild(el);
        };

        return { overlay: overlayEl, updateProgress, complete, error, close };
    },

    /**
     * 带UI的导入
     */
    async importWithUI() {
        const ui = this.createProgressUI();

        try {
            await this.init();
            
            const result = await this.importAllDiverseTexts((progress) => {
                ui.updateProgress(progress);
            });

            if (result.success) {
                ui.complete(result.message);
            } else {
                ui.error(result.message);
            }

            return result;
        } catch (error) {
            ui.error(error.message);
            throw error;
        }
    },

    /**
     * 辅助函数：延时
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 从 WordBank 导入所有级别的文本（包括 beginner）
     */
    async importFromWordBank(progressCallback = null) {
        if (this.status.isImporting) {
            return { success: false, message: '导入正在进行中' };
        }

        this.status.isImporting = true;
        
        try {
            await db.init();
            
            const texts = [];
            const modes = ['chinese', 'english'];
            const levels = ['beginner', 'intermediate', 'advanced', 'expert'];
            
            // 从 EnhancedWordBank 获取所有文本
            modes.forEach(mode => {
                levels.forEach(level => {
                    const levelData = EnhancedWordBank[mode]?.[level];
                    if (!levelData) return;
                    
                    // 导入句子
                    if (levelData.sentences) {
                        levelData.sentences.forEach(s => {
                            texts.push({
                                mode,
                                level,
                                difficulty: level,
                                difficultyScore: s.difficulty,
                                type: 'sentence',
                                text: s.text,
                                length: s.text.length,
                                source: levelData.source || 'WordBank',
                                tags: levelData.tags || [level, mode],
                                importedAt: Date.now()
                            });
                        });
                    }
                    
                    // 导入段落
                    if (levelData.paragraphs) {
                        levelData.paragraphs.forEach(p => {
                            texts.push({
                                mode,
                                level,
                                difficulty: level,
                                difficultyScore: p.difficulty,
                                type: 'paragraph',
                                text: p.text,
                                length: p.text.length,
                                source: p.source || levelData.source || 'WordBank',
                                tags: p.tags || levelData.tags || [level, mode],
                                importedAt: Date.now()
                            });
                        });
                    }
                    
                    // 导入字符（仅中文）
                    if (mode === 'chinese' && levelData.chars) {
                        texts.push({
                            mode,
                            level,
                            difficulty: level,
                            difficultyScore: 5,
                            type: 'chars',
                            text: levelData.chars,
                            length: levelData.chars.length,
                            source: 'WordBank',
                            tags: [level, mode, 'chars'],
                            importedAt: Date.now()
                        });
                    }
                    
                    // 导入词汇
                    if (levelData.words) {
                        levelData.words.forEach(word => {
                            texts.push({
                                mode,
                                level,
                                difficulty: level,
                                difficultyScore: level === 'beginner' ? 10 : (level === 'intermediate' ? 35 : (level === 'advanced' ? 60 : 85)),
                                type: 'word',
                                text: word,
                                length: word.length,
                                source: 'WordBank',
                                tags: [level, mode, 'word'],
                                importedAt: Date.now()
                            });
                        });
                    }
                });
            });
            
            this.status.total = texts.length;
            let imported = 0;
            
            // 导入到数据库
            for (const text of texts) {
                await this.importText(text);
                imported++;
                
                if (progressCallback) {
                    progressCallback({
                        total: texts.length,
                        imported: imported,
                        progress: Math.round((imported / texts.length) * 100)
                    });
                }
            }
            
            return { 
                success: true, 
                message: `成功导入 ${imported} 条文本` 
            };
            
        } catch (error) {
            return { success: false, message: '导入失败: ' + error.message };
        } finally {
            this.status.isImporting = false;
        }
    },

    /**
     * 导出文本库为JSON（用于备份）
     */
    async exportToJSON() {
        const stats = await this.checkLibraryStats();
        const texts = DiverseTextLibrary.getAllTextsForImport();

        const data = {
            exportDate: new Date().toISOString(),
            stats,
            texts
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `smarttype-texts-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        return data;
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TextImporter;
}
