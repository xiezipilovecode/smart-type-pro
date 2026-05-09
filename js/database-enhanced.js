/**
 * SmartType Pro - Enhanced IndexedDB Database Module
 * Stores typing texts, history, and statistics with advanced querying
 */

class TypingDatabase {
    constructor() {
        this.dbName = 'SmartTypeDB';
        this.dbVersion = 2; // 升级版本以支持新的数据结构
        this.db = null;
        this.isInitialized = false;
    }

    /**
     * 初始化数据库
     */
    async init() {
        if (this.isInitialized) {
            return this.db;
        }

        return new Promise((resolve, reject) => {
            try {
                const request = indexedDB.open(this.dbName, this.dbVersion);

                request.onerror = (event) => {
                    console.error('[TypingDatabase] Failed to open IndexedDB:', event.target.error);
                    reject(event.target.error);
                };

                request.onsuccess = (event) => {
                    this.db = event.target.result;
                    this.isInitialized = true;
                    console.log(`[TypingDatabase] Initialized successfully (v${this.dbVersion})`);
                    
                    // Generic error handler for DB
                    this.db.onerror = (errEvent) => {
                        console.error('[TypingDatabase] Global DB Error:', errEvent.target.error);
                    };
                    
                    resolve(this.db);
                };

                request.onupgradeneeded = (event) => {
                    console.log(`[TypingDatabase] Upgrading from v${event.oldVersion} to v${event.newVersion}`);
                    const db = event.target.result;
                    const oldVersion = event.oldVersion;

                // 训练历史表
                if (!db.objectStoreNames.contains('history')) {
                    const historyStore = db.createObjectStore('history', { 
                        keyPath: 'id',
                        autoIncrement: true 
                    });
                    historyStore.createIndex('timestamp', 'timestamp', { unique: false });
                    historyStore.createIndex('mode', 'mode', { unique: false });
                    historyStore.createIndex('difficulty', 'difficulty', { unique: false });
                    historyStore.createIndex('date', 'date', { unique: false });
                    historyStore.createIndex('textId', 'textId', { unique: false });
                } else if (oldVersion < 2) {
                    // 升级现有历史表
                    const historyStore = request.transaction.objectStore('history');
                    if (!historyStore.indexNames.contains('date')) {
                        historyStore.createIndex('date', 'date', { unique: false });
                    }
                    if (!historyStore.indexNames.contains('textId')) {
                        historyStore.createIndex('textId', 'textId', { unique: false });
                    }
                }

                // 设置表
                if (!db.objectStoreNames.contains('settings')) {
                    const settingsStore = db.createObjectStore('settings', { keyPath: 'key' });
                    settingsStore.createIndex('category', 'category', { unique: false });
                }

                // 统计数据表（按天汇总）
                if (!db.objectStoreNames.contains('dailyStats')) {
                    const dailyStatsStore = db.createObjectStore('dailyStats', { keyPath: 'date' });
                    dailyStatsStore.createIndex('week', 'week', { unique: false });
                    dailyStatsStore.createIndex('month', 'month', { unique: false });
                }

                // 打字文本库表
                if (!db.objectStoreNames.contains('texts')) {
                    const textsStore = db.createObjectStore('texts', { 
                        keyPath: 'id',
                        autoIncrement: true 
                    });
                    textsStore.createIndex('mode', 'mode', { unique: false });
                    textsStore.createIndex('difficulty', 'difficulty', { unique: false });
                    textsStore.createIndex('level', 'level', { unique: false });
                    textsStore.createIndex('type', 'type', { unique: false });
                    textsStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
                    textsStore.createIndex('difficultyScore', 'difficultyScore', { unique: false });
                }

                // 用户成就表
                if (!db.objectStoreNames.contains('achievements')) {
                    const achievementsStore = db.createObjectStore('achievements', { keyPath: 'id' });
                    achievementsStore.createIndex('unlockedAt', 'unlockedAt', { unique: false });
                    achievementsStore.createIndex('category', 'category', { unique: false });
                }
            };
            } catch (err) {
                console.error('[TypingDatabase] Synchronous error opening DB:', err);
                reject(err);
            }
        });
    }

    /**
     * 初始化文本库（从EnhancedWordBank导入）
     */
    async initializeTexts(wordBank) {
        try {
            if (!this.isInitialized) await this.init();

            const transaction = this.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const count = await new Promise((resolve, reject) => {
                const request = store.count();
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });

            // 如果已有数据，不重复导入
            if (count > 0) {
                console.log(`[TypingDatabase] Texts already initialized (${count} items). Skipping import.`);
                return count;
            }

            console.log('[TypingDatabase] Starting batch import from word bank...');
        const texts = [];
        const modes = ['chinese', 'english'];
        const levels = ['beginner', 'intermediate', 'advanced', 'expert'];

        modes.forEach(mode => {
            levels.forEach(level => {
                const levelData = wordBank[mode]?.[level];
                if (!levelData) return;

                // 导入句子
                if (levelData.sentences) {
                    levelData.sentences.forEach((s, idx) => {
                        texts.push({
                            mode,
                            level,
                            difficulty: level,
                            difficultyScore: s.difficulty,
                            type: 'sentence',
                            text: s.text,
                            length: s.text.length,
                            source: levelData.source || 'built-in',
                            tags: levelData.tags || [level, mode],
                            importedAt: Date.now()
                        });
                    });
                }

                // 导入段落
                if (levelData.paragraphs) {
                    levelData.paragraphs.forEach((p, idx) => {
                        texts.push({
                            mode,
                            level,
                            difficulty: level,
                            difficultyScore: p.difficulty,
                            type: 'paragraph',
                            text: p.text,
                            length: p.text.length,
                            source: p.source || levelData.source || 'built-in',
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
                        source: 'built-in',
                        tags: [level, mode, 'chars'],
                        importedAt: Date.now()
                    });
                }

                // 导入词汇
                if (levelData.words) {
                    levelData.words.forEach((word, idx) => {
                        texts.push({
                            mode,
                            level,
                            difficulty: level,
                            difficultyScore: level === 'beginner' ? 10 : (level === 'intermediate' ? 35 : (level === 'advanced' ? 60 : 85)),
                            type: 'word',
                            text: word,
                            length: word.length,
                            source: 'built-in',
                            tags: [level, mode, 'word'],
                            importedAt: Date.now()
                        });
                    });
                }
            });
        });

        // 批量插入 - Batch import correctly via transaction
        return new Promise((resolve, reject) => {
            const insertTransaction = this.db.transaction(['texts'], 'readwrite');
            const textsStore = insertTransaction.objectStore('texts');

            let inserted = 0;

            // Submit all add requests synchronously to avoid transaction auto-closing
            texts.forEach(text => {
                const request = textsStore.add(text);
                request.onsuccess = () => { inserted++; };
                request.onerror = (e) => {
                    console.error('[TypingDatabase] Error adding text:', e.target.error, text);
                };
            });

            insertTransaction.oncomplete = () => {
                console.log(`[TypingDatabase] Batch import completed successfully. Inserted ${inserted} items.`);
                resolve(inserted);
            };

            insertTransaction.onerror = (e) => {
                console.error('[TypingDatabase] Batch import transaction failed:', e.target.error);
                reject(e.target.error);
            };
        });
    } catch (err) {
        console.error('[TypingDatabase] initializeTexts failed:', err);
        throw err;
    }
    }

    /**
     * 获取随机文本
     */
    async getRandomText(mode, difficulty, type = 'paragraph') {
        try {
            if (!this.isInitialized) await this.init();

            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(['texts'], 'readonly');
                const store = transaction.objectStore('texts');
                
                const countRequest = store.count();
                countRequest.onsuccess = () => {
                    if (countRequest.result === 0) {
                        console.warn('[TypingDatabase] Database is empty. Returning fallback text.');
                        resolve(this._getFallbackText(mode, difficulty, type));
                        return;
                    }

                    const index = store.index('mode');
                    const request = index.openCursor(IDBKeyRange.only(mode));
                    const candidates = [];

                    request.onsuccess = (event) => {
                        const cursor = event.target.result;
                        if (cursor) {
                            const text = cursor.value;
                            if (text.difficulty === difficulty && (!type || text.type === type)) {
                                candidates.push(text);
                            }
                            cursor.continue();
                        } else {
                            if (candidates.length > 0) {
                                const selected = candidates[Math.floor(Math.random() * candidates.length)];
                                resolve(selected);
                            } else {
                                console.warn(`[TypingDatabase] No text found for mode: ${mode}, diff: ${difficulty}, type: ${type}. Trying fallback.`);
                                resolve(this._getFallbackText(mode, difficulty, type) || null);
                            }
                        }
                    };

                    request.onerror = (e) => {
                        console.error('[TypingDatabase] Cursor error in getRandomText:', e.target.error);
                        reject(e.target.error);
                    };
                };

                countRequest.onerror = (e) => {
                    console.error('[TypingDatabase] Count error in getRandomText:', e.target.error);
                    reject(e.target.error);
                };
            });
        } catch (error) {
            console.error('[TypingDatabase] Error in getRandomText:', error);
            return this._getFallbackText(mode, difficulty, type);
        }
    }

    _getFallbackText(mode, difficulty, type) {
        const fallback = {
            mode,
            difficulty,
            type: type || 'paragraph',
            source: 'fallback',
            tags: ['fallback']
        };

        if (mode === 'english') {
            fallback.text = 'The quick brown fox jumps over the lazy dog. This is a fallback text because the database is currently empty or still initializing.';
        } else {
            fallback.text = '数据库尚未初始化或文本加载失败。这是一段后备的中文测试文本，用于在异常情况下保证基础的打字功能可以正常使用。';
        }
        
        fallback.length = fallback.text.length;
        return fallback;
    }

    /**
     * 根据难度范围获取文本
     */
    async getTextsByDifficultyRange(mode, minDifficulty, maxDifficulty, limit = 10) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const index = store.index('difficultyScore');
            
            const request = index.openCursor(IDBKeyRange.bound(minDifficulty, maxDifficulty));
            const results = [];

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor && results.length < limit) {
                    const text = cursor.value;
                    if (text.mode === mode) {
                        results.push(text);
                    }
                    cursor.continue();
                } else {
                    resolve(results);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 获取所有文本（支持筛选和分页）
     */
    async getAllTexts(options = {}) {
        if (!this.isInitialized) await this.init();

        const { 
            mode, 
            difficulty, 
            type, 
            searchTerm,
            limit = 1000, 
            offset = 0,
            sortBy = 'importedAt',
            sortOrder = 'desc'
        } = options;

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const index = store.index(sortBy);
            
            const results = [];
            let skipped = 0;
            
            const request = index.openCursor(null, sortOrder === 'desc' ? 'prev' : 'next');

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    const text = cursor.value;
                    
                    // 应用筛选
                    if (mode && text.mode !== mode) {
                        cursor.continue();
                        return;
                    }
                    if (difficulty && text.difficulty !== difficulty) {
                        cursor.continue();
                        return;
                    }
                    if (type && text.type !== type) {
                        cursor.continue();
                        return;
                    }
                    if (searchTerm && !text.text.toLowerCase().includes(searchTerm.toLowerCase())) {
                        cursor.continue();
                        return;
                    }

                    if (skipped < offset) {
                        skipped++;
                        cursor.continue();
                    } else if (results.length < limit) {
                        results.push(text);
                        cursor.continue();
                    } else {
                        resolve(results);
                    }
                } else {
                    resolve(results);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 获取文本统计信息
     */
    async getTextStats() {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readonly');
            const store = transaction.objectStore('texts');
            const request = store.getAll();

            request.onsuccess = () => {
                const texts = request.result;
                const stats = {
                    total: texts.length,
                    byMode: {},
                    byDifficulty: {},
                    byType: {},
                    byCategory: {},
                    duplicates: 0
                };

                const textMap = new Map();

                texts.forEach(text => {
                    // 按语言统计
                    stats.byMode[text.mode] = (stats.byMode[text.mode] || 0) + 1;
                    
                    // 按难度统计
                    stats.byDifficulty[text.difficulty] = (stats.byDifficulty[text.difficulty] || 0) + 1;
                    
                    // 按类型统计
                    stats.byType[text.type] = (stats.byType[text.type] || 0) + 1;
                    
                    // 按类别统计
                    (text.tags || []).forEach(tag => {
                        stats.byCategory[tag] = (stats.byCategory[tag] || 0) + 1;
                    });

                    // 检测重复
                    const normalizedText = text.text.trim().toLowerCase();
                    if (textMap.has(normalizedText)) {
                        stats.duplicates++;
                    } else {
                        textMap.set(normalizedText, text.id);
                    }
                });

                resolve(stats);
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 添加单个文本
     */
    async addText(textData) {
        if (!this.isInitialized) await this.init();

        const enrichedData = {
            ...textData,
            importedAt: Date.now()
        };

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.add(enrichedData);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 更新文本
     */
    async updateText(textData) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.put(textData);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 删除单个文本
     */
    async deleteText(id) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 批量删除文本
     */
    async deleteTexts(ids) {
        if (!this.isInitialized) await this.init();

        const transaction = this.db.transaction(['texts'], 'readwrite');
        const store = transaction.objectStore('texts');

        for (const id of ids) {
            await new Promise((resolve, reject) => {
                const request = store.delete(id);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        }
    }

    /**
     * 清空所有文本
     */
    async clearTexts() {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['texts'], 'readwrite');
            const store = transaction.objectStore('texts');
            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 添加训练记录（增强版）
     */
    async addHistory(record) {
        try {
            if (!this.isInitialized) await this.init();

            const timestamp = record.timestamp || Date.now();
            const dateObj = new Date(timestamp);

            if (isNaN(dateObj.getTime())) {
                throw new Error('Invalid timestamp provided to addHistory');
            }

            const enrichedRecord = {
                ...record,
                id: record.id || Date.now().toString(36) + Math.random().toString(36).substr(2),
                timestamp: timestamp,
                date: dateObj.toISOString().split('T')[0],
                createdAt: Date.now()
            };

            // 在同一个事务中同时写入 history 和更新 dailyStats，避免竞态
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(['history', 'dailyStats'], 'readwrite');
                const historyStore = transaction.objectStore('history');
                const dailyStore = transaction.objectStore('dailyStats');

                // 1. 写入历史记录
                const historyRequest = historyStore.add(enrichedRecord);

                historyRequest.onsuccess = () => {
                    // 2. 在同一事务中更新每日统计
                    try {
                        const now = new Date(timestamp);
                        const week = this.getWeekNumber(now);
                        const month = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');

                        const getRequest = dailyStore.get(enrichedRecord.date);

                        getRequest.onsuccess = () => {
                            var stats = getRequest.result;
                            if (!stats) {
                                stats = {
                                    date: enrichedRecord.date,
                                    week: week,
                                    month: month,
                                    sessions: 0,
                                    totalTime: 0,
                                    totalChars: 0,
                                    totalErrors: 0,
                                    avgWpm: 0,
                                    avgAccuracy: 0,
                                    bestWpm: 0,
                                    modes: {},
                                    difficulties: {}
                                };
                            }

                            stats.sessions++;
                            stats.totalTime += record.time || 0;
                            stats.totalChars += record.textLength || 0;
                            stats.totalErrors += record.errors || 0;
                            stats.bestWpm = Math.max(stats.bestWpm || 0, record.wpm || 0);

                            var mode = record.mode || 'unknown';
                            if (!stats.modes[mode]) stats.modes[mode] = { count: 0, avgWpm: 0 };
                            var ms = stats.modes[mode];
                            ms.count++;
                            ms.avgWpm = Math.round((ms.avgWpm * (ms.count - 1) + (record.wpm || 0)) / ms.count);

                            var diff = record.difficulty || 'unknown';
                            if (!stats.difficulties[diff]) stats.difficulties[diff] = { count: 0, avgWpm: 0 };
                            var ds = stats.difficulties[diff];
                            ds.count++;
                            ds.avgWpm = Math.round((ds.avgWpm * (ds.count - 1) + (record.wpm || 0)) / ds.count);

                            stats.avgWpm = Math.round((stats.avgWpm * (stats.sessions - 1) + (record.wpm || 0)) / stats.sessions);
                            stats.avgAccuracy = Math.round((stats.avgAccuracy * (stats.sessions - 1) + (record.accuracy || 0)) / stats.sessions);

                            dailyStore.put(stats);
                        };

                        getRequest.onerror = function () {
                            console.error('[TypingDatabase] dailyStats get failed in addHistory');
                        };
                    } catch (e) {
                        console.error('[TypingDatabase] dailyStats update failed:', e);
                    }
                };

                transaction.oncomplete = function () {
                    resolve(historyRequest.result);
                };

                transaction.onerror = function (e) {
                    console.error('[TypingDatabase] Transaction error in addHistory:', e.target.error);
                    reject(e.target.error);
                };
            });
        } catch (error) {
            console.error('[TypingDatabase] addHistory failed:', error);
            throw error;
        }
    }

    /**
     * 更新每日统计
     */
    async updateDailyStats(record) {
        try {
            if (!this.isInitialized) await this.init();

            const date = record.date;
            const now = new Date(record.timestamp);
            const week = this.getWeekNumber(now);
            const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(['dailyStats'], 'readwrite');
                const store = transaction.objectStore('dailyStats');
                
                const getRequest = store.get(date);
                
                getRequest.onsuccess = () => {
                    let stats = getRequest.result;
                    
                    if (!stats) {
                        stats = {
                            date,
                            week,
                            month,
                            sessions: 0,
                            totalTime: 0,
                            totalChars: 0,
                            totalErrors: 0,
                            avgWpm: 0,
                            avgAccuracy: 0,
                            bestWpm: 0,
                            modes: {},
                            difficulties: {}
                        };
                    }

                    // 更新统计
                    stats.sessions++;
                    stats.totalTime += record.time || 0;
                    stats.totalChars += record.textLength || 0;
                    stats.totalErrors += record.errors || 0;
                    stats.bestWpm = Math.max(stats.bestWpm || 0, record.wpm || 0);

                    // 按模式统计
                    const mode = record.mode || 'unknown';
                    if (!stats.modes[mode]) {
                        stats.modes[mode] = { count: 0, avgWpm: 0 };
                    }
                    const modeStats = stats.modes[mode];
                    modeStats.count++;
                    modeStats.avgWpm = Math.round(
                        (modeStats.avgWpm * (modeStats.count - 1) + (record.wpm || 0)) / modeStats.count
                    );

                    // 按难度统计
                    const diff = record.difficulty || 'unknown';
                    if (!stats.difficulties[diff]) {
                        stats.difficulties[diff] = { count: 0, avgWpm: 0 };
                    }
                    const diffStats = stats.difficulties[diff];
                    diffStats.count++;
                    diffStats.avgWpm = Math.round(
                        (diffStats.avgWpm * (diffStats.count - 1) + (record.wpm || 0)) / diffStats.count
                    );

                    // 重新计算平均值
                    stats.avgWpm = Math.round(
                        (stats.avgWpm * (stats.sessions - 1) + (record.wpm || 0)) / stats.sessions
                    );
                    stats.avgAccuracy = Math.round(
                        (stats.avgAccuracy * (stats.sessions - 1) + (record.accuracy || 0)) / stats.sessions
                    );

                    const putRequest = store.put(stats);
                    putRequest.onsuccess = () => resolve();
                    putRequest.onerror = (e) => reject(e.target.error);
                };

                getRequest.onerror = (e) => reject(e.target.error);
            });
        } catch (error) {
            console.error('[TypingDatabase] updateDailyStats failed:', error);
            throw error;
        }
    }

    /**
     * 获取周数
     */
    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return `${d.getUTCFullYear()}-W${Math.ceil((((d - yearStart) / 86400000) + 1) / 7)}`;
    }

    /**
     * 获取所有历史记录（支持分页）
     */
    async getAllHistory(options = {}) {
        if (!this.isInitialized) await this.init();

        const { limit = 100, offset = 0, orderBy = 'timestamp', order = 'desc' } = options;

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['history'], 'readonly');
            const store = transaction.objectStore('history');
            const index = store.index(orderBy);
            
            const results = [];
            let skipped = 0;
            
            const request = index.openCursor(null, order === 'desc' ? 'prev' : 'next');

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    if (skipped < offset) {
                        skipped++;
                        cursor.continue();
                    } else if (results.length < limit) {
                        results.push(cursor.value);
                        cursor.continue();
                    } else {
                        resolve(results);
                    }
                } else {
                    resolve(results);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 获取筛选后的历史记录
     */
    async getFilteredHistory(filters = {}) {
        if (!this.isInitialized) await this.init();

        let history = await this.getAllHistory({ limit: 1000 });
        
        // 按模式筛选
        if (filters.mode && filters.mode !== 'all') {
            history = history.filter(h => h.mode === filters.mode);
        }

        // 按难度筛选
        if (filters.difficulty && filters.difficulty !== 'all') {
            history = history.filter(h => h.difficulty === filters.difficulty);
        }

        // 按时间段筛选
        if (filters.period) {
            const now = new Date();
            let startDate;
            
            switch (filters.period) {
                case 'today':
                    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    break;
                case 'week':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'month':
                    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                    break;
            }
            
            if (startDate) {
                history = history.filter(h => h.timestamp >= startDate.getTime());
            }
        }

        return history;
    }

    /**
     * 获取每日统计数据
     */
    async getDailyStats(days = 30) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['dailyStats'], 'readonly');
            const store = transaction.objectStore('dailyStats');
            
            const request = store.openCursor(null, 'prev');
            const results = [];

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor && results.length < days) {
                    results.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(results.reverse());
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 获取综合统计
     */
    async getStats() {
        if (!this.isInitialized) await this.init();

        const history = await this.getAllHistory({ limit: 10000 });
        
        if (history.length === 0) {
            return {
                totalSessions: 0,
                avgWpm: 0,
                avgAccuracy: 0,
                totalTime: 0,
                totalChars: 0,
                totalErrors: 0,
                bestWpm: 0,
                bestAccuracy: 0,
                streakDays: 0,
                todaySessions: 0,
                todayWpm: 0
            };
        }

        let totalWpm = 0;
        let totalAccuracy = 0;
        let totalTime = 0;
        let totalChars = 0;
        let totalErrors = 0;
        let bestWpm = 0;
        let bestAccuracy = 0;

        history.forEach(session => {
            totalWpm += session.wpm || 0;
            totalAccuracy += session.accuracy || 0;
            totalTime += session.time || 0;
            totalChars += session.textLength || 0;
            totalErrors += session.errors || 0;
            bestWpm = Math.max(bestWpm, session.wpm || 0);
            bestAccuracy = Math.max(bestAccuracy, session.accuracy || 0);
        });

        // 计算连续打卡天数
        const streakDays = this.calculateStreak(history);

        // 今日统计
        const today = new Date().toISOString().split('T')[0];
        const todayRecords = history.filter(h => h.date === today);
        const todaySessions = todayRecords.length;
        const todayWpm = todaySessions > 0 
            ? Math.round(todayRecords.reduce((sum, r) => sum + (r.wpm || 0), 0) / todaySessions)
            : 0;

        return {
            totalSessions: history.length,
            avgWpm: Math.round(totalWpm / history.length),
            avgAccuracy: Math.round(totalAccuracy / history.length),
            totalTime: totalTime,
            totalChars: totalChars,
            totalErrors: totalErrors,
            bestWpm: bestWpm,
            bestAccuracy: bestAccuracy,
            streakDays: streakDays,
            todaySessions: todaySessions,
            todayWpm: todayWpm
        };
    }

    /**
     * 计算连续打卡天数
     */
    calculateStreak(history) {
        if (history.length === 0) return 0;

        const dates = [...new Set(history.map(h => h.date))].sort((a, b) => b.localeCompare(a));
        
        let streak = 0;
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        
        if (dates[0] === today || dates[0] === yesterday) {
            streak = 1;
            for (let i = 1; i < dates.length; i++) {
                const prev = new Date(dates[i - 1]);
                const curr = new Date(dates[i]);
                const diff = (prev - curr) / 86400000;
                
                if (diff === 1) {
                    streak++;
                } else {
                    break;
                }
            }
        }
        
        return streak;
    }

    /**
     * 删除单条记录
     */
    async deleteHistory(id) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['history'], 'readwrite');
            const store = transaction.objectStore('history');
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 清空所有历史
     */
    async clearHistory() {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['history', 'dailyStats'], 'readwrite');
            
            transaction.objectStore('history').clear();
            transaction.objectStore('dailyStats').clear();
            
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
        });
    }

    /**
     * 保存设置
     */
    async saveSetting(key, value, category = 'general') {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readwrite');
            const store = transaction.objectStore('settings');
            const request = store.put({ key, value, category, updatedAt: Date.now() });

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 获取设置
     */
    async getSetting(key, defaultValue = null) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readonly');
            const store = transaction.objectStore('settings');
            const request = store.get(key);

            request.onsuccess = () => {
                resolve(request.result ? request.result.value : defaultValue);
            };
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 解锁成就
     */
    async unlockAchievement(achievement) {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['achievements'], 'readwrite');
            const store = transaction.objectStore('achievements');
            
            const request = store.put({
                ...achievement,
                unlockedAt: Date.now()
            });

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 获取所有成就
     */
    async getAchievements() {
        if (!this.isInitialized) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['achievements'], 'readonly');
            const store = transaction.objectStore('achievements');
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * 数据导出
     */
    async exportData() {
        if (!this.isInitialized) await this.init();

        const [history, stats, settings, achievements] = await Promise.all([
            this.getAllHistory({ limit: 10000 }),
            this.getStats(),
            new Promise((resolve, reject) => {
                const transaction = this.db.transaction(['settings'], 'readonly');
                const request = transaction.objectStore('settings').getAll();
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            }),
            this.getAchievements()
        ]);

        return {
            exportDate: new Date().toISOString(),
            version: '2.0',
            stats,
            history,
            settings,
            achievements
        };
    }

    /**
     * 数据导入
     */
    async importData(data) {
        if (!this.isInitialized) await this.init();

        if (data.history && Array.isArray(data.history)) {
            for (const record of data.history) {
                await this.addHistory(record);
            }
        }

        if (data.settings && Array.isArray(data.settings)) {
            for (const setting of data.settings) {
                await this.saveSetting(setting.key, setting.value, setting.category);
            }
        }

        if (data.achievements && Array.isArray(data.achievements)) {
            for (const achievement of data.achievements) {
                await this.unlockAchievement(achievement);
            }
        }
    }
}

// 创建全局数据库实例
const db = new TypingDatabase();
