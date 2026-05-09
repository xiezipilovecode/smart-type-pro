/**
 * SmartType Pro - Text Library Manager
 * 文本库管理模块
 */

class TextLibraryManager {
    constructor() {
        this.allTexts = [];
        this.filteredTexts = [];
        this.selectedIds = new Set();
        this.currentPage = 1;
        this.ITEMS_PER_PAGE = 15;
        this.deleteTargetId = null;
        this.previewTargetId = null;
        this.currentTags = [];
        this.searchDebounceTimer = null;
    }

    // ==================== 事件委托绑定 ====================
    initEventDelegation() {
        document.addEventListener('click', (e) => {
            const target = e.target.closest('[data-action]');
            if (!target) {
                return;
            }
            
            const action = target.dataset.action;
            const id = target.dataset.id ? parseInt(target.dataset.id) : null;
            
            switch(action) {
                case 'add':
                    this.openAddModal();
                    break;
                case 'edit':
                    this.editText(id);
                    break;
                case 'preview':
                    this.previewText(id);
                    break;
                case 'delete':
                    this.confirmDelete(id);
                    break;
                case 'select':
                    this.toggleSelection(id);
                    break;
                case 'resetFilters':
                    this.resetFilters();
                    break;
                case 'importSample':
                    this.importSampleTexts();
                    break;
                case 'exportLibrary':
                    this.exportLibrary();
                    break;
                case 'openCleanup':
                    this.openCleanupTool();
                    break;
                case 'closeModal':
                    this.closeModal();
                    break;
                case 'closeDeleteModal':
                    this.closeDeleteModal();
                    break;
                case 'closePreviewModal':
                    this.closePreviewModal();
                    break;
                case 'startTraining':
                    this.startTrainingFromPreview();
                    break;
                case 'bulkDelete':
                    this.deleteSelected();
                    break;
                case 'clearSelection':
                    this.clearSelection();
                    break;
            }
        });
        
        // 表单输入事件
        document.getElementById('textContent')?.addEventListener('input', () => this.autoDetectMode());
        document.getElementById('difficultyScore')?.addEventListener('input', (e) => this.updateDifficultyDisplay(e.target.value));
        document.getElementById('tagsInput')?.addEventListener('keydown', (e) => this.handleTagInput(e));
        
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
                this.closeAllModals();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    closeAllModals() {
        this.closeModal();
        this.closeDeleteModal();
        this.closePreviewModal();
    }

    /**
     * 通用确认对话框（基于 modal 样式）
     * 返回 Promise<boolean>
     */
    showConfirm(message, title = '确认', confirmText = '确认') {
        // Delegate to global Utils.showConfirm when available to centralize behavior
        if (typeof Utils !== 'undefined' && typeof Utils.showConfirm === 'function') {
            return Utils.showConfirm(message, title, confirmText);
        }

        // Fallback: synchronous window.confirm wrapped in Promise for compatibility
        try {
            return Promise.resolve(window.confirm ? window.confirm(message) : false);
        } catch (e) {
            return Promise.resolve(false);
        }
    }

    // ==================== 初始化 ====================
    async initPage() {
        try {
            // 检查db对象是否存在
            if (typeof db === 'undefined' || !db) {
                this.showAlert('数据库对象未找到，请刷新页面重试', 'danger');
                return;
            }

            // 初始化数据库
            if (typeof db.init === 'function') {
                await db.init();
            }

            // 首次使用：自动初始化文本库
            if (db.db && db.db.objectStoreNames.contains('texts')) {
                var count = await new Promise(function (resolve, reject) {
                    var tx = db.db.transaction(['texts'], 'readonly');
                    var req = tx.objectStore('texts').count();
                    req.onsuccess = function () { resolve(req.result); };
                    req.onerror = function () { reject(req.error); };
                });
                if (count === 0 && typeof TextImporter !== 'undefined') {
                    this.showAlert('正在为你初始化文本库...', 'success');
                    try {
                        await TextImporter.importFromWordBank();
                    } catch (e) {
                        console.warn('Auto-import from WordBank failed:', e);
                    }
                }
            }

            // 加载数据
            await this.loadTexts();
            this.updateStats();

        } catch (error) {
            this.showAlert('初始化失败: ' + error.message, 'danger');
        }
    }

    // 加载所有文本
    async loadTexts() {
        this.showLoading(true);
        try {
            this.allTexts = await this.getAllTextsFromDB();
            this.applyFilters();
        } catch (error) {
            this.showAlert('加载文本失败', 'danger');
        } finally {
            this.showLoading(false);
        }
    }

    // 从数据库获取所有文本
    async getAllTextsFromDB() {
        try {
            // 确保数据库已初始化
            if (!db || typeof db.init !== 'function') {
                return [];
            }
            
            // 初始化数据库
            if (!db.db || !db.isInitialized) {
                await db.init();
            }
            
            if (!db.db) {
                return [];
            }
            
            return new Promise((resolve, reject) => {
                const transaction = db.db.transaction(['texts'], 'readonly');
                const store = transaction.objectStore('texts');
                const request = store.getAll();

                request.onsuccess = () => resolve(request.result || []);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            return [];
        }
    }

    // ==================== 筛选和搜索 ====================
    applyFilters() {
        const language = document.getElementById('filterLanguage').value;
        const type = document.getElementById('filterType').value;
        const sort = document.getElementById('filterSort').value;
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();

        const difficulties = [];
        if (document.getElementById('diff-beginner').checked) difficulties.push('beginner');
        if (document.getElementById('diff-intermediate').checked) difficulties.push('intermediate');
        if (document.getElementById('diff-advanced').checked) difficulties.push('advanced');
        if (document.getElementById('diff-expert').checked) difficulties.push('expert');

        this.filteredTexts = this.allTexts.filter(text => {
            if (language !== 'all' && text.mode !== language) return false;
            if (type !== 'all' && text.type !== type) return false;
            if (difficulties.length > 0 && !difficulties.includes(text.difficulty)) return false;
            if (searchTerm && !text.text.toLowerCase().includes(searchTerm)) return false;
            return true;
        });

        this.filteredTexts.sort((a, b) => {
            switch (sort) {
                case 'newest': return b.importedAt - a.importedAt;
                case 'oldest': return a.importedAt - b.importedAt;
                case 'difficulty-asc': return a.difficultyScore - b.difficultyScore;
                case 'difficulty-desc': return b.difficultyScore - a.difficultyScore;
                case 'length-asc': return a.length - b.length;
                case 'length-desc': return b.length - a.length;
                default: return 0;
            }
        });

        this.currentPage = 1;
        this.renderTable();
        this.renderPagination();
        document.getElementById('totalFiltered').textContent = this.filteredTexts.length;
    }

    resetFilters() {
        document.getElementById('filterLanguage').value = 'all';
        document.getElementById('filterType').value = 'all';
        document.getElementById('filterSort').value = 'newest';
        document.getElementById('searchInput').value = '';
        document.getElementById('diff-beginner').checked = true;
        document.getElementById('diff-intermediate').checked = true;
        document.getElementById('diff-advanced').checked = true;
        document.getElementById('diff-expert').checked = true;
        this.applyFilters();
    }

    debounceSearch() {
        clearTimeout(this.searchDebounceTimer);
        this.searchDebounceTimer = setTimeout(() => this.applyFilters(), 300);
    }

    // ==================== 渲染 ====================
    renderTable() {
        const tbody = document.getElementById('textsTableBody');
        const start = (this.currentPage - 1) * this.ITEMS_PER_PAGE;
        const end = start + this.ITEMS_PER_PAGE;
        const pageTexts = this.filteredTexts.slice(start, end);

        document.getElementById('showingCount').textContent = pageTexts.length;

        if (pageTexts.length === 0) {
            tbody.innerHTML = '';
            document.getElementById('emptyState').style.display = 'block';
            document.getElementById('textsTable').style.display = 'none';
            document.querySelector('.texts-table-container').style.display = 'none';
            return;
        }

        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('textsTable').style.display = '';
        document.querySelector('.texts-table-container').style.display = 'block';

        tbody.innerHTML = pageTexts.map(text => {
            const isSelected = this.selectedIds.has(text.id);
            const difficultyClass = `difficulty-${text.difficulty}`;
            const difficultyText = {
                'beginner': '初级',
                'intermediate': '中级', 
                'advanced': '高级',
                'expert': '专家'
            }[text.difficulty] || text.difficulty;

            const languageClass = text.mode === 'chinese' ? 'language-cn' : 'language-en';
            const languageText = text.mode === 'chinese' ? '中文' : 'EN';

            const typeText = {
                'paragraph': '段落',
                'sentence': '句子',
                'word': '单词',
                'chars': '字符'
            }[text.type] || text.type;

            const tags = (text.tags || []).slice(0, 3).map(tag => 
                `<span class="tag">${this.escapeHtml(tag)}</span>`
            ).join('');

            const contentPreview = text.text.length > 60 
                ? text.text.substring(0, 60) + '...' 
                : text.text;

            return `
                <tr class="${isSelected ? 'selected' : ''}" data-id="${text.id}">
                    <td>
                        <input type="checkbox" ${isSelected ? 'checked' : ''} data-action="select" data-id="${text.id}">
                    </td>
                    <td>#${text.id}</td>
                    <td>
                        <div class="text-content" title="${this.escapeHtml(text.text)}">${this.escapeHtml(contentPreview)}</div>
                    </td>
                    <td><span class="tag ${languageClass}">${languageText}</span></td>
                    <td><span class="difficulty-badge ${difficultyClass}">${difficultyText}</span></td>
                    <td>${typeText}</td>
                    <td>${text.length}</td>
                    <td>${tags}</td>
                    <td>
                        <div class="actions-cell">
                            <button class="btn-icon play" title="预览" data-action="preview" data-id="${text.id}">👁️</button>
                            <button class="btn-icon edit" title="编辑" data-action="edit" data-id="${text.id}">✏️</button>
                            <button class="btn-icon delete" title="删除" data-action="delete" data-id="${text.id}">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderPagination() {
        const totalPages = Math.ceil(this.filteredTexts.length / this.ITEMS_PER_PAGE);
        const pagination = document.getElementById('pagination');

        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let html = '';
        html += `<button type="button" class="page-btn" data-page="${this.currentPage - 1}" ${this.currentPage === 1 ? 'disabled' : ''}>上一页</button>`;

        const maxVisible = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        if (startPage > 1) {
            html += `<button type="button" class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) html += `<span style="color: #666; padding: 0 0.5rem;">...</span>`;
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<button type="button" class="page-btn ${i === this.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) html += `<span style="color: #666; padding: 0 0.5rem;">...</span>`;
            html += `<button type="button" class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        html += `<button type="button" class="page-btn" data-page="${this.currentPage + 1}" ${this.currentPage === totalPages ? 'disabled' : ''}>下一页</button>`;

        pagination.innerHTML = html;

        // 添加分页按钮事件
        pagination.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page >= 1 && page <= totalPages) {
                    this.goToPage(page);
                }
            });
        });
    }

    goToPage(page) {
        this.currentPage = page;
        this.renderTable();
        this.renderPagination();
        const tableContainer = document.querySelector('.texts-panel');
        if (tableContainer) {
            const rect = tableContainer.getBoundingClientRect();
            const scrollTop = window.pageYOffset + rect.top - 120;
            window.scrollTo({ top: scrollTop, behavior: 'smooth' });
        }
    }

    // ==================== 选择操作 ====================
    toggleSelection(id) {
        if (this.selectedIds.has(id)) {
            this.selectedIds.delete(id);
        } else {
            this.selectedIds.add(id);
        }
        this.updateBulkActions();
        this.renderTable();
    }

    toggleSelectAll() {
        const isChecked = document.getElementById('selectAll').checked;
        const start = (this.currentPage - 1) * this.ITEMS_PER_PAGE;
        const end = start + this.ITEMS_PER_PAGE;
        const pageTexts = this.filteredTexts.slice(start, end);

        if (isChecked) {
            pageTexts.forEach(text => this.selectedIds.add(text.id));
        } else {
            pageTexts.forEach(text => this.selectedIds.delete(text.id));
        }

        this.updateBulkActions();
        this.renderTable();
    }

    updateBulkActions() {
        const bulkActions = document.getElementById('bulkActions');
        const count = this.selectedIds.size;

        if (count > 0) {
            bulkActions.classList.add('active');
            document.getElementById('selectedCount').textContent = count;
        } else {
            bulkActions.classList.remove('active');
        }
    }

    clearSelection() {
        this.selectedIds.clear();
        document.getElementById('selectAll').checked = false;
        this.updateBulkActions();
        this.renderTable();
    }

    // ==================== 模态框操作 ====================
    openAddModal() {
        const modal = document.getElementById('textModal');
        if (!modal) {
            return;
        }
        
        const modalTitle = document.getElementById('modalTitle');
        const textForm = document.getElementById('textForm');
        
        if (modalTitle) modalTitle.textContent = '添加新文本';
        if (textForm) textForm.reset();
        
        const textIdEl = document.getElementById('textId');
        const difficultyScoreEl = document.getElementById('difficultyScore');
        const difficultyValueEl = document.getElementById('difficultyValue');
        const difficultyLevelEl = document.getElementById('difficultyLevel');
        
        if (textIdEl) textIdEl.value = '';
        if (difficultyScoreEl) difficultyScoreEl.value = 30;
        if (difficultyValueEl) difficultyValueEl.textContent = '30';
        if (difficultyLevelEl) difficultyLevelEl.value = 'beginner';
        
        this.currentTags = [];
        this.renderTags();
        
        modal.style.display = 'flex';
        modal.classList.add('active');
        modal.style.visibility = 'visible';
        modal.style.opacity = '1';

        // attach accessibility helpers
        if (typeof Utils !== 'undefined' && typeof Utils.attachModalAccessibility === 'function') {
            const overlay = modal.closest('.modal-overlay') || modal.parentElement;
            // keep cleanup reference on modal for later
            modal._cleanupAccessibility = Utils.attachModalAccessibility(overlay || modal);
        }
    }

    editText(id) {
        const text = this.allTexts.find(t => t.id === id);
        
        if (!text) {
            this.showAlert('找不到要编辑的文本', 'warning');
            return;
        }

        document.getElementById('modalTitle').textContent = '编辑文本';
        document.getElementById('textId').value = text.id;
        document.getElementById('textContent').value = text.text;
        document.getElementById('textMode').value = text.mode;
        document.getElementById('textType').value = text.type;
        document.getElementById('difficultyScore').value = text.difficultyScore;
        document.getElementById('difficultyValue').textContent = text.difficultyScore;
        document.getElementById('difficultyLevel').value = text.difficulty;
        document.getElementById('textSource').value = text.source || '';
        this.currentTags = [...(text.tags || [])];
        this.renderTags();

        const modal = document.getElementById('textModal');
        modal.classList.add('active');
        modal.style.display = 'flex';

        if (typeof Utils !== 'undefined' && typeof Utils.attachModalAccessibility === 'function') {
            const overlay = modal.closest('.modal-overlay') || modal.parentElement;
            modal._cleanupAccessibility = Utils.attachModalAccessibility(overlay || modal);
        }
    }

    async saveText(event) {
        event.preventDefault();

        const id = document.getElementById('textId').value;
        const text = document.getElementById('textContent').value.trim();
        const mode = document.getElementById('textMode').value;
        const type = document.getElementById('textType').value;
        const difficultyScore = parseInt(document.getElementById('difficultyScore').value);
        const difficulty = document.getElementById('difficultyLevel').value;
        const source = document.getElementById('textSource').value.trim() || 'custom';

        if (!text) {
            this.showAlert('请输入文本内容', 'warning');
            return;
        }

        const saveBtn = document.getElementById('saveBtn');
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span class="loading"></span> 保存中...';

        try {
            const textData = {
                text,
                mode,
                type,
                difficulty,
                difficultyScore,
                length: text.length,
                source,
                tags: this.currentTags.length > 0 ? this.currentTags : [difficulty, mode],
                importedAt: Date.now()
            };

            if (id) {
                textData.id = parseInt(id);
                if (db && db.db) {
                    await this.updateTextInDB(textData);
                } else {
                    const index = this.allTexts.findIndex(t => t.id === parseInt(id));
                    if (index !== -1) {
                        this.allTexts[index] = textData;
                    }
                }
                this.showAlert('文本更新成功！', 'success');
            } else {
                if (db && db.db) {
                    const newId = await this.addTextToDB(textData);
                    textData.id = newId;
                } else {
                    textData.id = Date.now();
                }
                this.allTexts.push(textData);
                this.showAlert('文本添加成功！', 'success');
            }

            this.closeModal();
            this.applyFilters();
            this.updateStats();
        } catch (error) {
            this.showAlert('保存失败: ' + error.message, 'danger');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = '保存文本';
        }
    }

    async addTextToDB(textData) {
        if (!db || !db.db) {
            throw new Error('数据库未初始化');
        }
        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.add(textData);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async updateTextInDB(textData) {
        if (!db || !db.db) {
            throw new Error('数据库未初始化');
        }
        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.put(textData);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    closeModal() {
        const modal = document.getElementById('textModal');
        modal.classList.remove('active');
        setTimeout(() => {
            if (!modal.classList.contains('active')) {
                modal.style.display = '';
            }
        }, 300);
        try { if (modal && modal._cleanupAccessibility) modal._cleanupAccessibility(); } catch (e) {}
    }

    // ==================== 删除操作 ====================
    confirmDelete(id) {
        this.deleteTargetId = id;
        const modal = document.getElementById('deleteModal');
        if (!modal) return;
        modal.classList.add('active');
        modal.style.display = 'flex';
        document.getElementById('confirmDeleteBtn').onclick = () => this.executeDelete();

        // attach accessibility helpers
        if (typeof Utils !== 'undefined' && typeof Utils.attachModalAccessibility === 'function') {
            const overlay = modal.closest('.modal-overlay') || modal.parentElement;
            modal._cleanupAccessibility = Utils.attachModalAccessibility(overlay || modal);
        }
    }

    async executeDelete() {
        if (!this.deleteTargetId) return;

        try {
            if (db && db.db) {
                await this.deleteTextFromDB(this.deleteTargetId);
            }
            this.allTexts = this.allTexts.filter(t => t.id !== this.deleteTargetId);
            this.showAlert('文本删除成功！', 'success');
            this.closeDeleteModal();
            this.selectedIds.delete(this.deleteTargetId);
            this.updateBulkActions();
            this.applyFilters();
            this.updateStats();
        } catch (error) {
            this.showAlert('删除失败: ' + error.message, 'danger');
        }
    }

    async deleteSelected() {
        if (this.selectedIds.size === 0) return;

        const confirmed = await this.showConfirm(`确定要删除选中的 ${this.selectedIds.size} 个文本吗？此操作不可撤销。`, '确认删除', '确认删除');
        if (!confirmed) {
            return;
        }

        try {
            for (const id of this.selectedIds) {
                if (db && db.db) {
                    await this.deleteTextFromDB(id);
                }
            }
            this.allTexts = this.allTexts.filter(t => !this.selectedIds.has(t.id));
            this.showAlert(`成功删除 ${this.selectedIds.size} 个文本！`, 'success');
            this.selectedIds.clear();
            this.updateBulkActions();
            this.applyFilters();
            this.updateStats();
        } catch (error) {
            this.showAlert('批量删除失败: ' + error.message, 'danger');
        }
    }

    async deleteTextFromDB(id) {
        if (!db || !db.db) {
            throw new Error('数据库未初始化');
        }
        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    closeDeleteModal() {
        const modal = document.getElementById('deleteModal');
        modal.classList.remove('active');
        setTimeout(() => {
            if (!modal.classList.contains('active')) {
                modal.style.display = '';
            }
        }, 300);
        this.deleteTargetId = null;
        try { if (modal && modal._cleanupAccessibility) modal._cleanupAccessibility(); } catch (e) {}
    }

    // ==================== 预览操作 ====================
    previewText(id) {
        const text = this.allTexts.find(t => t.id === id);
        if (!text) {
            this.showAlert('找不到要预览的文本', 'warning');
            return;
        }

        this.previewTargetId = id;
        document.getElementById('previewContent').textContent = text.text;

        const difficultyText = {
            'beginner': '初级',
            'intermediate': '中级', 
            'advanced': '高级',
            'expert': '专家'
        }[text.difficulty] || text.difficulty;

        const typeText = {
            'paragraph': '段落',
            'sentence': '句子',
            'word': '单词',
            'chars': '字符'
        }[text.type] || text.type;

        document.getElementById('previewMeta').innerHTML = `
            <span class="tag ${text.mode === 'chinese' ? 'language-cn' : 'language-en'}">${text.mode === 'chinese' ? '中文' : 'English'}</span>
            <span class="tag">难度: ${text.difficultyScore}分 (${difficultyText})</span>
            <span class="tag">类型: ${typeText}</span>
            <span class="tag">长度: ${text.length}字</span>
            ${text.source ? `<span class="tag">来源: ${text.source}</span>` : ''}
        `;

        const modal = document.getElementById('previewModal');
        modal.classList.add('active');
        modal.style.display = 'flex';

        if (typeof Utils !== 'undefined' && typeof Utils.attachModalAccessibility === 'function') {
            const overlay = modal.closest('.modal-overlay') || modal.parentElement;
            modal._cleanupAccessibility = Utils.attachModalAccessibility(overlay || modal);
        }
    }

    closePreviewModal() {
        const modal = document.getElementById('previewModal');
        modal.classList.remove('active');
        setTimeout(() => {
            if (!modal.classList.contains('active')) {
                modal.style.display = '';
            }
        }, 300);
        this.previewTargetId = null;
        try { if (modal && modal._cleanupAccessibility) modal._cleanupAccessibility(); } catch (e) {}
    }

    startTrainingFromPreview() {
        if (this.previewTargetId) {
            localStorage.setItem('forceTextId', this.previewTargetId);
            window.location.href = 'index.html';
        }
    }

    // ==================== 表单辅助 ====================
    updateDifficultyDisplay(value) {
        document.getElementById('difficultyValue').textContent = value;

        let level = 'beginner';
        if (value >= 76) level = 'expert';
        else if (value >= 56) level = 'advanced';
        else if (value >= 31) level = 'intermediate';

        document.getElementById('difficultyLevel').value = level;
    }

    autoDetectMode() {
        const text = document.getElementById('textContent').value;
        if (!text) return;

        const hasChinese = /[\u4e00-\u9fa5]/.test(text);
        document.getElementById('textMode').value = hasChinese ? 'chinese' : 'english';
    }

    handleTagInput(event) {
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            const input = event.target;
            const value = input.value.trim();

            if (value && !this.currentTags.includes(value)) {
                this.currentTags.push(value);
                this.renderTags();
            }
            input.value = '';
        } else if (event.key === 'Backspace' && !event.target.value && this.currentTags.length > 0) {
            this.currentTags.pop();
            this.renderTags();
        }
    }

    renderTags() {
        const container = document.getElementById('tagsContainer');
        const input = document.getElementById('tagsInput');

        const tagsHtml = this.currentTags.map((tag, index) => `
            <span class="tag-item">
                ${this.escapeHtml(tag)}
                <span class="remove" data-tag-index="${index}">&times;</span>
            </span>
        `).join('');

        container.innerHTML = tagsHtml;
        container.appendChild(input);
        input.focus();

        container.querySelectorAll('.remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.tagIndex);
                this.currentTags.splice(index, 1);
                this.renderTags();
            });
        });
    }

    removeTag(index) {
        this.currentTags.splice(index, 1);
        this.renderTags();
    }

    // ==================== 统计 ====================
    updateStats() {
        const chineseCount = this.allTexts.filter(t => t.mode === 'chinese').length;
        const englishCount = this.allTexts.filter(t => t.mode === 'english').length;
        const categories = new Set(this.allTexts.flatMap(t => t.tags || [])).size;

        document.getElementById('statTotal').textContent = this.allTexts.length;
        document.getElementById('statChinese').textContent = chineseCount;
        document.getElementById('statEnglish').textContent = englishCount;
        document.getElementById('statCategories').textContent = categories;
    }

    // ==================== 导入导出 ====================
    async importSampleTexts() {
        if (typeof TextImporter === 'undefined') {
            this.showAlert('导入工具未加载', 'danger');
            return;
        }

        if (!(await this.showConfirm('这将导入包含所有难度级别的训练文本（包括初级），是否继续？', '导入示例文本', '开始导入'))) {
            return;
        }

        try {
            // 先尝试从 WordBank 导入（包含 beginner）
            if (typeof TextImporter.importFromWordBank === 'function') {
                const result = await TextImporter.importFromWordBank();
                if (result.success) {
                    this.showAlert(result.message, 'success');
                    await this.loadTexts();
                    this.updateStats();
                    return;
                }
            }
            
            // 备用：从 DiverseTextLibrary 导入
            const result = await TextImporter.importWithUI();
            if (result.success) {
                this.showAlert(result.message, 'success');
                await this.loadTexts();
                this.updateStats();
            } else {
                this.showAlert(result.message, 'warning');
            }
        } catch (error) {
            this.showAlert('导入失败: ' + error.message, 'danger');
        }
    }

    async exportLibrary() {
        if (typeof TextImporter === 'undefined') {
            this.showAlert('导出工具未加载', 'danger');
            return;
        }

        try {
            await TextImporter.exportToJSON();
            this.showAlert('导出成功！', 'success');
        } catch (error) {
            this.showAlert('导出失败: ' + error.message, 'danger');
        }
    }

    openCleanupTool() {
        if (typeof DatabaseCleaner === 'undefined') {
            this.showAlert('清理工具未加载', 'danger');
            return;
        }
        DatabaseCleaner.createCleanupUI();
    }

    // ==================== UI辅助 ====================
    showLoading(show) {
        document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
    }

    showAlert(message, type = 'warning') {
        const alertBox = document.getElementById('alertBox');
        alertBox.className = `alert alert-${type}`;
        alertBox.innerHTML = `
            <span style="font-size: 1.2rem;">${type === 'success' ? '✓' : type === 'danger' ? '✗' : '⚠️'}</span>
            <span>${message}</span>
        `;
        alertBox.style.display = 'flex';

        setTimeout(() => {
            alertBox.style.display = 'none';
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ==================== 启动 ====================
    async init() {
        try {
            this.initEventDelegation();
            
            // 绑定表单提交
            const textForm = document.getElementById('textForm');
            if (textForm) {
                textForm.addEventListener('submit', (e) => this.saveText(e));
            }
            
            // 绑定搜索输入
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.addEventListener('input', () => this.debounceSearch());
            }
            
            // 绑定筛选
            const filterLanguage = document.getElementById('filterLanguage');
            if (filterLanguage) filterLanguage.addEventListener('change', () => this.applyFilters());
            
            const filterType = document.getElementById('filterType');
            if (filterType) filterType.addEventListener('change', () => this.applyFilters());
            
            const filterSort = document.getElementById('filterSort');
            if (filterSort) filterSort.addEventListener('change', () => this.applyFilters());
            
            // 绑定难度复选框
            ['diff-beginner', 'diff-intermediate', 'diff-advanced', 'diff-expert'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.addEventListener('change', () => this.applyFilters());
            });
            
            // 绑定全选
            const selectAll = document.getElementById('selectAll');
            if (selectAll) selectAll.addEventListener('change', () => this.toggleSelectAll());
            
            // 绑定批量删除
            const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
            if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', () => this.executeDelete());

            // 加载数据
            await this.initPage();
        } catch (error) {
            console.error('TextLibrary init error:', error);
        }
    }
}

// 创建全局实例
const textLibraryManager = new TextLibraryManager();

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    textLibraryManager.init();
});
