/**
 * SmartType Pro - Database Migration Script
 * 从 localStorage 迁移到 IndexedDB
 */

const DatabaseMigration = {
    async migrate() {
        console.log('Starting database migration...');
        
        try {
            // 初始化新数据库
            await db.init();
            
            // 迁移历史记录
            await this.migrateHistory();
            
            // 迁移设置
            await this.migrateSettings();
            
            console.log('Migration completed successfully!');
            return { success: true, message: '数据迁移完成' };
        } catch (error) {
            console.error('Migration failed:', error);
            return { success: false, message: error.message };
        }
    },
    
    async migrateHistory() {
        const oldHistory = Utils.localGet('typingHistory', []);
        
        if (oldHistory.length === 0) {
            console.log('No history to migrate');
            return;
        }
        
        console.log(`Migrating ${oldHistory.length} history records...`);
        
        let migrated = 0;
        for (const record of oldHistory) {
            try {
                // 清理旧数据
                const cleanRecord = {
                    ...record,
                    timestamp: record.timestamp || Date.now(),
                    date: new Date(record.timestamp || Date.now()).toISOString().split('T')[0],
                    wpm: Math.min(record.wpm || 0, 300), // 清理异常值
                    accuracy: Math.min(record.accuracy || 0, 100),
                    errors: record.errors || 0,
                    totalKeystrokes: record.totalKeystrokes || 0,
                    correctKeystrokes: record.correctKeystrokes || 0,
                    textLength: record.textLength || 0,
                    mode: record.mode || 'chinese',
                    difficulty: record.difficulty || 'beginner'
                };
                
                await db.addHistory(cleanRecord);
                migrated++;
            } catch (error) {
                console.warn('Failed to migrate record:', record, error);
            }
        }
        
        console.log(`Successfully migrated ${migrated}/${oldHistory.length} records`);
        
        // 可选：迁移完成后删除旧数据
        // Utils.localRemove('typingHistory');
    },
    
    async migrateSettings() {
        const settings = [
            'typingMode',
            'difficultyLevel',
            'soundEnabled',
            'theme',
            'fontSize'
        ];
        
        for (const key of settings) {
            const value = Utils.localGet(key);
            if (value !== null && value !== undefined) {
                await db.saveSetting(key, value);
                console.log(`Migrated setting: ${key}`);
            }
        }
    },
    
    async checkMigrationStatus() {
        await db.init();
        
        const oldHistory = Utils.localGet('typingHistory', []);
        const newHistory = await db.getAllHistory({ limit: 10000 });
        
        return {
            oldRecords: oldHistory.length,
            newRecords: newHistory.length,
            needsMigration: oldHistory.length > newHistory.length
        };
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DatabaseMigration;
}
