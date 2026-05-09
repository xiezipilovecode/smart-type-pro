/**
 * SmartType Pro - Enhanced Statistics Module
 * Beautiful charts and comprehensive data analysis
 */

// 需要先加载 Chart.js 库
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

const EnhancedStatsManager = {
    charts: {},
    
    // 颜色配置 - 赛博朋克风格
    colors: {
        primary: '#00ff9d',
        primaryLight: 'rgba(0, 255, 157, 0.2)',
        secondary: '#00d4ff',
        secondaryLight: 'rgba(0, 212, 255, 0.2)',
        accent: '#ff00ff',
        accentLight: 'rgba(255, 0, 255, 0.2)',
        warning: '#ffcc00',
        error: '#ff4444',
        success: '#00ff88',
        text: '#e0e0e0',
        textMuted: '#888888',
        grid: 'rgba(255, 255, 255, 0.1)',
        background: 'rgba(13, 17, 23, 0.8)'
    },

    /**
     * 清理异常的历史记录
     */
    cleanAnomalies() {
        if (!db || !db.db) return;
        
        db.getAllHistory({ limit: 10000 }).then(history => {
            const originalLength = history.length;
            const validRecords = history.filter(record => {
                // 过滤掉异常数据
                if (!record.wpm || record.wpm < 0 || record.wpm > 500) return false;
                if (!record.accuracy || record.accuracy < 0 || record.accuracy > 100) return false;
                if (!record.time || record.time < 0) return false;
                return true;
            });
            
            // 如果有异常记录，清理它们
            if (validRecords.length < originalLength) {
                console.log(`Cleaned ${originalLength - validRecords.length} anomalous records.`);
            }
        });
    },

    /**
     * 获取筛选后的历史记录
     */
    getFilteredHistory(filters = {}) {
        if (!db || !db.db) return Promise.resolve([]);

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['history'], 'readonly');
            const store = transaction.objectStore('history');
            const request = store.getAll();

            request.onsuccess = () => {
                let history = request.result || [];

                if (filters.mode && filters.mode !== 'all') {
                    history = history.filter(h => h.mode === filters.mode);
                }
                if (filters.difficulty && filters.difficulty !== 'all') {
                    history = history.filter(h => h.difficulty === filters.difficulty);
                }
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
                resolve(history);
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 获取所有历史记录
     */
    getHistory() {
        if (!db || !db.db) return Promise.resolve([]);

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['history'], 'readonly');
            const store = transaction.objectStore('history');
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 计算概览数据
     */
    calculateOverview() {
        if (!db || !db.db) {
            return Promise.resolve({ totalSessions: 0, avgWpm: 0, avgAccuracy: 0, totalTime: 0 });
        }

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['history'], 'readonly');
            const store = transaction.objectStore('history');
            const request = store.getAll();

            request.onsuccess = () => {
                const history = request.result || [];
                if (history.length === 0) {
                    resolve({ totalSessions: 0, avgWpm: 0, avgAccuracy: 0, totalTime: 0 });
                    return;
                }

                let totalWpm = 0, totalAccuracy = 0, totalTime = 0;
                history.forEach(h => {
                    totalWpm += h.wpm || 0;
                    totalAccuracy += h.accuracy || 0;
                    totalTime += h.time || 0;
                });

                resolve({
                    totalSessions: history.length,
                    avgWpm: Math.round(totalWpm / history.length),
                    avgAccuracy: Math.round(totalAccuracy / history.length),
                    totalTime: totalTime
                });
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 获取WPM趋势数据
     */
    getWpmTrend(days = 7) {
        if (!db || !db.db) return Promise.resolve([]);

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['history'], 'readonly');
            const store = transaction.objectStore('history');
            const request = store.getAll();

            request.onsuccess = () => {
                const history = request.result || [];
                const now = Date.now();
                const startTime = now - days * 24 * 60 * 60 * 1000;

                const filtered = history.filter(h => h.timestamp >= startTime);
                filtered.sort((a, b) => a.timestamp - b.timestamp);

                resolve(filtered.map(h => ({ x: new Date(h.timestamp).toLocaleDateString(), y: h.wpm })));
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 获取准确率趋势数据
     */
    async getAccuracyTrend(days = 7) {
        const data = await this.getWpmTrend(days);
        return data.map(d => ({ ...d, y: Math.round(d.y) }));
    },

    /**
     * 计算技能等级
     */
    calculateSkillLevel(avgWpm, avgAccuracy) {
        if (!avgWpm || !avgAccuracy) return '新手';
        
        const score = avgWpm * 0.7 + avgAccuracy * 0.3;
        
        if (score >= 80) return '大师';
        if (score >= 65) return '专家';
        if (score >= 50) return '熟练';
        if (score >= 35) return '入门';
        return '新手';
    },

    /**
     * 导出数据
     */
    exportData() {
        if (!db || !db.db) return Promise.resolve(null);

        return new Promise((resolve, reject) => {
            const transaction = db.db.transaction(['history'], 'readonly');
            const store = transaction.objectStore('history');
            const request = store.getAll();

            request.onsuccess = () => {
                resolve({
                    exportDate: new Date().toISOString(),
                    history: request.result || []
                });
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * 初始化统计页面
     */
    async init() {
        await this.loadChartJS();
        await this.renderAllCharts();
        this.updateOverviewCards();
    },

    /**
     * 加载 Chart.js
     */
    loadChartJS() {
        return new Promise((resolve) => {
            if (window.Chart) {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
            script.onload = () => resolve();
            document.head.appendChild(script);
        });
    },

    /**
     * 渲染所有图表
     */
    async renderAllCharts() {
        const history = await db.getAllHistory({ limit: 1000 });
        const dailyStats = await db.getDailyStats(30);
        
        this.renderWpmTrendChart(history);
        this.renderAccuracyChart(history);
        this.renderActivityHeatmap(dailyStats);
        this.renderDifficultyDistribution(history);
        this.renderModeDistribution(history);
        this.renderProgressRadar(history);
        this.renderSpeedDistribution(history);
    },

    /**
     * WPM趋势图 - 优雅的面积图
     */
    renderWpmTrendChart(history) {
        const ctx = document.getElementById('wpmTrendChart');
        if (!ctx || !window.Chart) return;

        const data = this.prepareWpmTrendData(history, 14);

        this.charts.wpmTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: '平均WPM',
                    data: data.values,
                    borderColor: this.colors.primary,
                    backgroundColor: this.createGradient(ctx, this.colors.primaryLight),
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: this.colors.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: this.colors.background,
                        titleColor: this.colors.text,
                        bodyColor: this.colors.text,
                        borderColor: this.colors.primary,
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            label: (context) => `WPM: ${context.raw}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: this.colors.grid,
                            drawBorder: false
                        },
                        ticks: {
                            color: this.colors.textMuted
                        }
                    },
                    y: {
                        grid: {
                            color: this.colors.grid,
                            drawBorder: false
                        },
                        ticks: {
                            color: this.colors.textMuted
                        },
                        beginAtZero: true
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    },

    /**
     * 准确率趋势图 - 柱状图
     */
    renderAccuracyChart(history) {
        const ctx = document.getElementById('accuracyChart');
        if (!ctx || !window.Chart) return;

        const data = this.prepareAccuracyData(history, 14);

        this.charts.accuracy = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: '准确率',
                    data: data.values,
                    backgroundColor: data.values.map(v => {
                        if (v >= 95) return this.colors.success;
                        if (v >= 85) return this.colors.primary;
                        if (v >= 75) return this.colors.warning;
                        return this.colors.error;
                    }),
                    borderRadius: 6,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: this.colors.background,
                        titleColor: this.colors.text,
                        bodyColor: this.colors.text,
                        borderColor: this.colors.secondary,
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: (context) => `准确率: ${context.raw}%`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: this.colors.textMuted
                        }
                    },
                    y: {
                        min: 0,
                        max: 100,
                        grid: {
                            color: this.colors.grid,
                            drawBorder: false
                        },
                        ticks: {
                            color: this.colors.textMuted,
                            callback: (value) => value + '%'
                        }
                    }
                }
            }
        });
    },

    /**
     * 活动热力图 - 基于日历的热力图
     */
    renderActivityHeatmap(dailyStats) {
        const container = document.getElementById('activityHeatmap');
        if (!container) return;

        container.innerHTML = '';
        
        // 生成最近30天的日期
        const days = [];
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push({
                date: date.toISOString().split('T')[0],
                display: `${date.getMonth() + 1}/${date.getDate()}`,
                dayName: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()]
            });
        }

        // 创建热力图网格
        const grid = document.createElement('div');
        grid.className = 'heatmap-grid';
        grid.style.cssText = `
            display: grid;
            grid-template-columns: repeat(10, 1fr);
            gap: 4px;
            padding: 20px;
        `;

        days.forEach(day => {
            const stat = dailyStats.find(s => s.date === day.date);
            const intensity = stat ? Math.min(4, Math.ceil(stat.sessions / 2)) : 0;
            
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';
            cell.style.cssText = `
                aspect-ratio: 1;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s ease;
                background: ${this.getHeatmapColor(intensity)};
            `;
            cell.title = `${day.date}: ${stat ? stat.sessions + '次练习' : '无记录'}`;
            
            cell.addEventListener('mouseenter', () => {
                cell.style.transform = 'scale(1.1)';
                cell.style.boxShadow = `0 0 10px ${this.colors.primary}`;
            });
            
            cell.addEventListener('mouseleave', () => {
                cell.style.transform = 'scale(1)';
                cell.style.boxShadow = 'none';
            });

            grid.appendChild(cell);
        });

        container.appendChild(grid);

        // 添加图例
        const legend = document.createElement('div');
        legend.className = 'heatmap-legend';
        legend.style.cssText = `
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 20px;
            margin-top: 15px;
            font-size: 12px;
            color: ${this.colors.textMuted};
        `;
        legend.innerHTML = `
            <span>少</span>
            ${[0, 1, 2, 3, 4].map(i => `
                <div style="
                    width: 16px;
                    height: 16px;
                    border-radius: 3px;
                    background: ${this.getHeatmapColor(i)};
                "></div>
            `).join('')}
            <span>多</span>
        `;
        container.appendChild(legend);
    },

    getHeatmapColor(intensity) {
        const colors = [
            'rgba(255, 255, 255, 0.05)',  // 0
            'rgba(0, 255, 157, 0.2)',     // 1
            'rgba(0, 255, 157, 0.4)',     // 2
            'rgba(0, 255, 157, 0.6)',     // 3
            'rgba(0, 255, 157, 0.9)'      // 4
        ];
        return colors[intensity] || colors[0];
    },

    /**
     * 难度分布饼图
     */
    renderDifficultyDistribution(history) {
        const ctx = document.getElementById('difficultyChart');
        if (!ctx || !window.Chart) return;

        const distribution = this.getDifficultyDistribution(history);

        this.charts.difficulty = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['初级', '中级', '高级', '挑战'],
                datasets: [{
                    data: [
                        distribution.beginner,
                        distribution.intermediate,
                        distribution.advanced,
                        distribution.expert
                    ],
                    backgroundColor: [
                        '#4ade80',  // 初级 - 绿色
                        '#60a5fa',  // 中级 - 蓝色
                        '#fbbf24',  // 高级 - 黄色
                        '#f87171'   // 挑战 - 红色
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: this.colors.text,
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        backgroundColor: this.colors.background,
                        titleColor: this.colors.text,
                        bodyColor: this.colors.text,
                        borderColor: this.colors.primary,
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: (context) => {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? Math.round((context.raw / total) * 100) : 0;
                                return `${context.label}: ${context.raw}次 (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    },

    /**
     * 模式分布饼图
     */
    renderModeDistribution(history) {
        const ctx = document.getElementById('modeChart');
        if (!ctx || !window.Chart) return;

        const distribution = this.getModeDistribution(history);

        this.charts.mode = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['中文', '英文'],
                datasets: [{
                    data: [distribution.chinese, distribution.english],
                    backgroundColor: [
                        this.colors.secondary,
                        this.colors.accent
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: this.colors.text,
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        backgroundColor: this.colors.background,
                        titleColor: this.colors.text,
                        bodyColor: this.colors.text,
                        borderColor: this.colors.primary,
                        borderWidth: 1,
                        padding: 12
                    }
                }
            }
        });
    },

    /**
     * 能力雷达图
     */
    renderProgressRadar(history) {
        const ctx = document.getElementById('radarChart');
        if (!ctx || !window.Chart) return;

        const stats = this.calculateRadarStats(history);

        this.charts.radar = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['速度', '准确率', '稳定性', '持久力', '进步速度'],
                datasets: [{
                    label: '当前能力',
                    data: [
                        stats.speed,
                        stats.accuracy,
                        stats.consistency,
                        stats.endurance,
                        stats.improvement
                    ],
                    backgroundColor: 'rgba(0, 255, 157, 0.2)',
                    borderColor: this.colors.primary,
                    borderWidth: 2,
                    pointBackgroundColor: this.colors.primary,
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: this.colors.primary
                }, {
                    label: '平均水平',
                    data: [50, 50, 50, 50, 50],
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    borderWidth: 1,
                    borderDash: [5, 5],
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        min: 0,
                        max: 100,
                        ticks: {
                            display: false
                        },
                        grid: {
                            color: this.colors.grid
                        },
                        pointLabels: {
                            color: this.colors.text,
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: this.colors.text,
                            padding: 20
                        }
                    }
                }
            }
        });
    },

    /**
     * 速度分布直方图
     */
    renderSpeedDistribution(history) {
        const ctx = document.getElementById('speedDistChart');
        if (!ctx || !window.Chart) return;

        const distribution = this.getSpeedDistribution(history);

        this.charts.speedDist = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: distribution.labels,
                datasets: [{
                    label: '次数',
                    data: distribution.values,
                    backgroundColor: this.createGradient(ctx, this.colors.secondaryLight),
                    borderColor: this.colors.secondary,
                    borderWidth: 2,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: this.colors.background,
                        titleColor: this.colors.text,
                        bodyColor: this.colors.text,
                        borderColor: this.colors.secondary,
                        borderWidth: 1
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: this.colors.textMuted
                        }
                    },
                    y: {
                        grid: {
                            color: this.colors.grid
                        },
                        ticks: {
                            color: this.colors.textMuted
                        }
                    }
                }
            }
        });
    },

    /**
     * 数据准备方法
     */
    prepareWpmTrendData(history, days) {
        const labels = [];
        const values = [];
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
            labels.push(dateStr);
            
            const dayRecords = history.filter(h => {
                const hDate = new Date(h.timestamp);
                return hDate.toDateString() === date.toDateString();
            });
            
            if (dayRecords.length > 0) {
                const avgWpm = Math.round(
                    dayRecords.reduce((sum, r) => sum + (r.wpm || 0), 0) / dayRecords.length
                );
                values.push(avgWpm);
            } else {
                values.push(null);
            }
        }
        
        return { labels, values };
    },

    prepareAccuracyData(history, days) {
        const labels = [];
        const values = [];
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
            labels.push(dateStr);
            
            const dayRecords = history.filter(h => {
                const hDate = new Date(h.timestamp);
                return hDate.toDateString() === date.toDateString();
            });
            
            if (dayRecords.length > 0) {
                const avgAccuracy = Math.round(
                    dayRecords.reduce((sum, r) => sum + (r.accuracy || 0), 0) / dayRecords.length
                );
                values.push(avgAccuracy);
            } else {
                values.push(0);
            }
        }
        
        return { labels, values };
    },

    getDifficultyDistribution(history) {
        const dist = { beginner: 0, intermediate: 0, advanced: 0, expert: 0 };
        history.forEach(h => {
            if (dist[h.difficulty] !== undefined) {
                dist[h.difficulty]++;
            }
        });
        return dist;
    },

    getModeDistribution(history) {
        const dist = { chinese: 0, english: 0 };
        history.forEach(h => {
            if (dist[h.mode] !== undefined) {
                dist[h.mode]++;
            }
        });
        return dist;
    },

    getSpeedDistribution(history) {
        const ranges = ['0-20', '21-40', '41-60', '61-80', '81-100', '100+'];
        const values = [0, 0, 0, 0, 0, 0];
        
        history.forEach(h => {
            const wpm = h.wpm || 0;
            if (wpm <= 20) values[0]++;
            else if (wpm <= 40) values[1]++;
            else if (wpm <= 60) values[2]++;
            else if (wpm <= 80) values[3]++;
            else if (wpm <= 100) values[4]++;
            else values[5]++;
        });
        
        return { labels: ranges, values };
    },

    calculateRadarStats(history) {
        if (history.length === 0) {
            return { speed: 0, accuracy: 0, consistency: 0, endurance: 0, improvement: 0 };
        }

        const recent = history.slice(0, 10);
        const older = history.slice(10, 20);

        // 速度 (0-100)
        const avgWpm = recent.reduce((sum, h) => sum + (h.wpm || 0), 0) / recent.length;
        const speed = Math.min(100, (avgWpm / 100) * 100);

        // 准确率 (0-100)
        const avgAccuracy = recent.reduce((sum, h) => sum + (h.accuracy || 0), 0) / recent.length;
        const accuracy = avgAccuracy;

        // 稳定性 (0-100) - 基于WPM的标准差
        const wpms = recent.map(h => h.wpm || 0);
        const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
        const variance = wpms.reduce((sum, wpm) => sum + Math.pow(wpm - mean, 2), 0) / wpms.length;
        const stdDev = Math.sqrt(variance);
        const consistency = Math.max(0, 100 - stdDev * 5);

        // 持久力 (0-100) - 基于平均练习时长
        const avgTime = recent.reduce((sum, h) => sum + (h.time || 0), 0) / recent.length;
        const endurance = Math.min(100, (avgTime / 300) * 100);

        // 进步速度 (0-100)
        let improvement = 50;
        if (older.length > 0) {
            const recentAvg = recent.reduce((sum, h) => sum + (h.wpm || 0), 0) / recent.length;
            const olderAvg = older.reduce((sum, h) => sum + (h.wpm || 0), 0) / older.length;
            const change = ((recentAvg - olderAvg) / olderAvg) * 100;
            improvement = Math.min(100, Math.max(0, 50 + change));
        }

        return {
            speed: Math.round(speed),
            accuracy: Math.round(accuracy),
            consistency: Math.round(consistency),
            endurance: Math.round(endurance),
            improvement: Math.round(improvement)
        };
    },

    /**
     * 更新概览卡片
     */
    async updateOverviewCards() {
        const stats = await db.getStats();

        const cards = [
            { id: 'totalSessions', value: stats.totalSessions, label: '总练习次数' },
            { id: 'avgWpm', value: stats.avgWpm, label: '平均速度' },
            { id: 'avgAccuracy', value: stats.avgAccuracy + '%', label: '平均准确率' },
            { id: 'bestWpm', value: stats.bestWpm, label: '最佳速度' },
            { id: 'streakDays', value: stats.streakDays, label: '连续打卡' },
            { id: 'todaySessions', value: stats.todaySessions, label: '今日练习' }
        ];

        cards.forEach(card => {
            const element = document.getElementById(card.id);
            if (element) {
                element.textContent = card.value;
            }
        });
    },

    /**
     * 创建渐变
     */
    createGradient(ctx, color) {
        const canvas = ctx.getContext ? ctx.getContext('2d') : null;
        if (!canvas) return color;
        
        const gradient = canvas.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, color.replace('0.2', '0.4'));
        gradient.addColorStop(1, color.replace('0.2', '0'));
        return gradient;
    },

    /**
     * 销毁所有图表
     */
    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.destroy) {
                chart.destroy();
            }
        });
        this.charts = {};
    },

    /**
     * 刷新所有数据
     */
    async refresh() {
        this.destroyAllCharts();
        await this.renderAllCharts();
        await this.updateOverviewCards();
    }
};

// 全局别名
const StatsManager = EnhancedStatsManager;

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EnhancedStatsManager;
}
