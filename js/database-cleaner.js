/**
 * SmartType Pro - Database Cleanup Tool
 * 清理重复数据，优化数据库
 */

const DatabaseCleaner = {
    /**
     * 检查数据库中的重复文本
     */
    async findDuplicateTexts() {
        if (!db.isInitialized) {
            await db.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const request = store.getAll();

            request.onsuccess = () => {
                const texts = request.result;
                const duplicates = new Map();
                const uniqueTexts = new Map();

                texts.forEach(text => {
                    const key = `${text.mode}_${text.text}`; // 使用内容和模式作为唯一键
                    
                    if (uniqueTexts.has(key)) {
                        // 发现重复
                        if (!duplicates.has(key)) {
                            duplicates.set(key, [uniqueTexts.get(key)]);
                        }
                        duplicates.get(key).push(text);
                    } else {
                        uniqueTexts.set(key, text);
                    }
                });

                resolve({
                    totalTexts: texts.length,
                    uniqueCount: uniqueTexts.size,
                    duplicateCount: texts.length - uniqueTexts.size,
                    duplicates: Array.from(duplicates.values())
                });
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 清理重复文本（保留第一个，删除其余）
     */
    async removeDuplicateTexts() {
        if (!db.isInitialized) {
            await db.init();
        }

        const duplicates = await this.findDuplicateTexts();
        
        if (duplicates.duplicateCount === 0) {
            return {
                success: true,
                message: '没有发现重复文本',
                removed: 0
            };
        }

        let removed = 0;
        const transaction = db.db.transaction(['texts'], 'readwrite');
        const store = transaction.objectStore('texts');

        for (const duplicateGroup of duplicates.duplicates) {
            // 保留第一条，删除其余的
            const toDelete = duplicateGroup.slice(1);
            
            for (const text of toDelete) {
                await new Promise((resolve, reject) => {
                    const request = store.delete(text.id);
                    request.onsuccess = () => resolve();
                    request.onerror = () => reject(request.error);
                });
                removed++;
            }
        }

        return {
            success: true,
            message: `成功删除 ${removed} 条重复文本`,
            removed: removed,
            remaining: duplicates.uniqueCount
        };
    },

    /**
     * 重新计算类别统计（去重后）
     */
    async recalculateCategoryStats() {
        if (!db.isInitialized) {
            await db.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const request = store.getAll();

            request.onsuccess = () => {
                const texts = request.result;
                
                // 使用Set去重（基于内容和模式）
                const seen = new Set();
                const uniqueTexts = texts.filter(text => {
                    const key = `${text.mode}_${text.text}`;
                    if (seen.has(key)) {
                        return false;
                    }
                    seen.add(key);
                    return true;
                });

                // 统计类别
                const stats = {
                    total: uniqueTexts.length,
                    byMode: {},
                    byCategory: {}
                };

                uniqueTexts.forEach(text => {
                    // 按语言统计
                    stats.byMode[text.mode] = (stats.byMode[text.mode] || 0) + 1;
                    
                    // 按类别统计（从tags中获取最后一个，通常是类别）
                    if (text.tags && text.tags.length > 0) {
                        const category = text.tags[text.tags.length - 1];
                        stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
                    }
                });

                resolve(stats);
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 清理所有数据（重置数据库）
     */
    async resetDatabase() {
        if (!(await Utils.showConfirm('警告：这将删除所有文本数据！确定要继续吗？', '重置数据库', '重置'))) {
            return { success: false, message: '操作已取消' };
        }

        try {
            const transaction = db.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            
            await new Promise((resolve, reject) => {
                const request = store.clear();
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });

            return {
                success: true,
                message: '数据库已重置，所有文本已清除'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    },

    /**
     * 导出清理报告
     */
    async generateReport() {
        const duplicates = await this.findDuplicateTexts();
        const stats = await this.recalculateCategoryStats();

        return {
            timestamp: new Date().toISOString(),
            duplicates: {
                found: duplicates.duplicateCount,
                groups: duplicates.duplicates.length
            },
            stats: stats,
            recommendations: duplicates.duplicateCount > 0 
                ? ['建议运行清理功能删除重复文本']
                : ['数据库状态良好']
        };
    },

    /**
     * 创建清理UI
     */
    createCleanupUI() {
        const overlay = document.createElement('div');
        overlay.id = 'cleanup-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;

        const panel = document.createElement('div');
        panel.style.cssText = `
            background: linear-gradient(135deg, #1a1a2e, #16213e);
            border: 1px solid rgba(255, 193, 7, 0.3);
            border-radius: 16px;
            padding: 2rem;
            width: 90%;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(255, 193, 7, 0.2);
        `;

        panel.innerHTML = `
            <h2 style="color: #ffc107; margin-bottom: 1.5rem; text-align: center;">
                🧹 数据库清理工具
            </h2>
            <div id="cleanup-content">
                <div style="text-align: center; color: #888; padding: 2rem;">
                    正在分析数据库...
                </div>
            </div>
            <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                <button id="btn-scan" class="btn" style="flex: 1;">扫描重复</button>
                <button id="btn-clean" class="btn btn-secondary" style="flex: 1; display: none;">清理重复</button>
                <button id="btn-close" class="btn btn-secondary" style="flex: 1;">关闭</button>
            </div>
        `;

        overlay.appendChild(panel);
        document.body.appendChild(overlay);

        // 绑定事件
        panel.querySelector('#btn-scan').onclick = async () => {
            await this.scanAndShowResults();
        };
        
        panel.querySelector('#btn-clean').onclick = async () => {
            await this.performCleanup();
        };
        
        panel.querySelector('#btn-close').onclick = () => {
            try { if (panel && panel._cleanupAccessibility) panel._cleanupAccessibility(); } catch (e) {}
            if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        };

        // attach accessibility
        if (typeof Utils !== 'undefined' && typeof Utils.attachModalAccessibility === 'function') {
            panel._cleanupAccessibility = Utils.attachModalAccessibility(overlay);
        }

        // 自动扫描
        setTimeout(() => this.scanAndShowResults(), 100);

        return overlay;
    },

    async scanAndShowResults() {
        const content = document.getElementById('cleanup-content');
        content.innerHTML = '<div style="text-align: center; padding: 2rem;"><span class="loading"></span> 正在扫描...</div>';

        try {
            const duplicates = await this.findDuplicateTexts();
            const stats = await this.recalculateCategoryStats();

            let html = `
                <div style="margin-bottom: 1.5rem;">
                    <h3 style="color: #fff; margin-bottom: 1rem;">📊 扫描结果</h3>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                        <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px;">
                            <div style="color: #888; font-size: 0.85rem;">总文本数</div>
                            <div style="color: #fff; font-size: 1.5rem; font-weight: 600;">${duplicates.totalTexts}</div>
                        </div>
                        <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px;">
                            <div style="color: #888; font-size: 0.85rem;">去重后</div>
                            <div style="color: #00ff9d; font-size: 1.5rem; font-weight: 600;">${duplicates.uniqueCount}</div>
                        </div>
                        <div style="background: rgba(255,193,7,0.1); padding: 1rem; border-radius: 8px;">
                            <div style="color: #ffc107; font-size: 0.85rem;">重复文本</div>
                            <div style="color: #ffc107; font-size: 1.5rem; font-weight: 600;">${duplicates.duplicateCount}</div>
                        </div>
                        <div style="background: rgba(244,67,54,0.1); padding: 1rem; border-radius: 8px;">
                            <div style="color: #f44336; font-size: 0.85rem;">重复组数</div>
                            <div style="color: #f44336; font-size: 1.5rem; font-weight: 600;">${duplicates.duplicates.length}</div>
                        </div>
                    </div>
                </div>
            `;

            if (duplicates.duplicateCount > 0) {
                html += `
                    <div style="background: rgba(255,193,7,0.1); border: 1px solid rgba(255,193,7,0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                        <div style="color: #ffc107; font-weight: 600; margin-bottom: 0.5rem;">⚠️ 发现重复数据</div>
                        <div style="color: #aaa; font-size: 0.9rem;">
                            数据库中有 ${duplicates.duplicateCount} 条重复文本，建议立即清理以优化性能。
                        </div>
                    </div>
                `;
                document.getElementById('btn-clean').style.display = 'block';
            } else {
                html += `
                    <div style="background: rgba(0,255,157,0.1); border: 1px solid rgba(0,255,157,0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                        <div style="color: #00ff9d; font-weight: 600;">✓ 数据库状态良好</div>
                        <div style="color: #aaa; font-size: 0.9rem;">
                            没有发现重复文本，数据已是最优状态。
                        </div>
                    </div>
                `;
                document.getElementById('btn-clean').style.display = 'none';
            }

            // 显示类别统计
            html += `
                <div style="margin-top: 1.5rem;">
                    <h3 style="color: #fff; margin-bottom: 1rem;">📁 类别分布（去重后）</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.75rem;">
                        ${Object.entries(stats.byCategory).map(([cat, count]) => `
                            <div style="background: rgba(255,255,255,0.05); padding: 0.75rem; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                                <span style="color: #aaa; font-size: 0.9rem;">${cat}</span>
                                <span style="color: #00d4ff; font-weight: 600;">${count}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

            content.innerHTML = html;

        } catch (error) {
            content.innerHTML = `<div style="color: #f44336; text-align: center;">扫描失败: ${error.message}</div>`;
        }
    },

    async performCleanup() {
        const btn = document.getElementById('btn-clean');
        btn.disabled = true;
        btn.innerHTML = '<span class="loading"></span> 清理中...';

        try {
            const result = await this.removeDuplicateTexts();
            
            if (result.success) {
                document.getElementById('cleanup-content').innerHTML = `
                    <div style="text-align: center; padding: 2rem;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">✓</div>
                        <div style="color: #00ff9d; font-size: 1.2rem; font-weight: 600; margin-bottom: 0.5rem;">
                            ${result.message}
                        </div>
                        <div style="color: #888;">
                            剩余文本: ${result.remaining} 条
                        </div>
                    </div>
                `;
                btn.style.display = 'none';
            } else {
                Utils.showAlert(result.message, result.success ? 'success' : 'warning');
            }
        } catch (error) {
            Utils.showAlert('清理失败: ' + error.message, 'danger');
        } finally {
            btn.disabled = false;
            btn.textContent = '清理重复';
        }
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DatabaseCleaner;
}
