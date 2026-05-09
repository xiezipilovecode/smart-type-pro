/**
 * 数据库测试和调试工具
 */

const DatabaseDebugger = {
    async checkDatabase() {
        console.log('=== 数据库调试信息 ===');
        
        // 1. 检查数据库状态
        console.log('1. 数据库状态:');
        console.log('   - db 对象存在:', typeof db !== 'undefined');
        console.log('   - db.db 存在:', db && !!db.db);
        console.log('   - isInitialized:', db && db.isInitialized);
        
        if (!db || !db.db) {
            console.error('数据库未初始化！');
            return;
        }
        
        // 2. 检查对象存储
        console.log('\n2. 对象存储列表:');
        const storeNames = Array.from(db.db.objectStoreNames);
        console.log('   存储列表:', storeNames);
        
        if (!storeNames.includes('texts')) {
            console.error('texts 存储不存在！');
            return;
        }
        
        // 3. 获取所有文本
        console.log('\n3. 文本数据统计:');
        const transaction = db.db.transaction(['texts'], 'readonly');
        const store = transaction.objectStore('texts');
        
        const request = store.getAll();
        
        request.onsuccess = (event) => {
            const texts = event.target.result;
            console.log('   总文本数:', texts.length);
            
            if (texts.length === 0) {
                console.warn('数据库中没有文本！请先导入文本库。');
                return;
            }
            
            // 按 mode 统计
            const modeStats = {};
            const difficultyStats = {};
            
            texts.forEach(text => {
                // Mode 统计
                modeStats[text.mode] = (modeStats[text.mode] || 0) + 1;
                
                // Difficulty 统计
                difficultyStats[text.difficulty] = (difficultyStats[text.difficulty] || 0) + 1;
            });
            
            console.log('   按语言统计:', modeStats);
            console.log('   按难度统计:', difficultyStats);
            
            // 4. 显示样例数据
            console.log('\n4. 样例数据 (前3条):');
            texts.slice(0, 3).forEach((text, i) => {
                console.log(`   [${i + 1}] mode: ${text.mode}, difficulty: ${text.difficulty}`);
                console.log(`       text: "${text.text.substring(0, 50)}..."`);
                console.log(`       tags: ${JSON.stringify(text.tags)}`);
            });
            
            // 5. 测试查询
            console.log('\n5. 测试查询:');
            this.testQuery('chinese', 'beginner');
            this.testQuery('chinese', 'intermediate');
            this.testQuery('english', 'beginner');
        };
        
        request.onerror = () => {
            console.error('获取数据失败:', request.error);
        };
    },
    
    testQuery(mode, difficulty) {
        if (!db || !db.db) return;
        
        const transaction = db.db.transaction(['texts'], 'readonly');
        const store = transaction.objectStore('texts');
        const request = store.getAll();
        
        request.onsuccess = (event) => {
            const texts = event.target.result;
            const candidates = texts.filter(text => 
                text.mode === mode && 
                text.difficulty === difficulty &&
                text.text && 
                text.text.length > 0
            );
            
            console.log(`   ${mode}/${difficulty}: 找到 ${candidates.length} 条`);
        };
    },
    
    // 强制重新初始化数据库
    async resetDatabase() {
        if (await Utils.showConfirm('确定要重置数据库吗？所有数据将被清除！', '重置数据库', '重置')) {
            try {
                // 删除数据库
                const deleteRequest = indexedDB.deleteDatabase('SmartTypeDB');
                
                deleteRequest.onsuccess = () => {
                    console.log('数据库已删除，请刷新页面重新初始化');
                    Utils.showAlert('数据库已重置，请刷新页面', 'success');
                };
                
                deleteRequest.onerror = () => {
                    console.error('删除数据库失败:', deleteRequest.error);
                };
            } catch (error) {
                console.error('重置失败:', error);
            }
        }
    }
};

// 导出到全局
typeof window !== 'undefined' && (window.DatabaseDebugger = DatabaseDebugger);

// 自动运行检查（如果数据库已加载）
if (typeof db !== 'undefined' && db.isInitialized) {
    setTimeout(() => DatabaseDebugger.checkDatabase(), 1000);
}
