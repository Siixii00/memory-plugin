/**
 * MemoryUI - 記憶系統 UI 組件
 * 
 * 提供 SillyTavern 整合的 UI 介面：
 * - 記憶列表顯示
 * - 設定面板
 * - 統計資訊
 */

export class MemoryUI {
    constructor(memoryPool) {
        this.memoryPool = memoryPool;
        this.container = null;
    }
    
    createContainer() {
        this.container = document.createElement('div');
        this.container.id = 'memory3d-container';
        this.container.innerHTML = `
            <style>
                #memory3d-container {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 20px;
                }
                
                .mem3d-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    padding-bottom: 10px;
                    border-bottom: 2px solid #4a9eff;
                }
                
                .mem3d-title {
                    font-size: 24px;
                    font-weight: bold;
                    color: #4a9eff;
                }
                
                .mem3d-tabs {
                    display: flex;
                    gap: 10px;
                    margin-bottom: 20px;
                }
                
                .mem3d-tab {
                    padding: 10px 20px;
                    background: #2a2a2a;
                    border: none;
                    border-radius: 8px;
                    color: #fff;
                    cursor: pointer;
                    transition: background 0.3s;
                }
                
                .mem3d-tab:hover {
                    background: #3a3a3a;
                }
                
                .mem3d-tab.active {
                    background: #4a9eff;
                }
                
                .mem3d-panel {
                    display: none;
                    background: #1e1e1e;
                    border-radius: 12px;
                    padding: 20px;
                }
                
                .mem3d-panel.active {
                    display: block;
                }
                
                .mem3d-memory-list {
                    max-height: 500px;
                    overflow-y: auto;
                }
                
                .mem3d-memory-item {
                    background: #2a2a2a;
                    border-radius: 8px;
                    padding: 15px;
                    margin-bottom: 10px;
                    border-left: 4px solid #4a9eff;
                }
                
                .mem3d-memory-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 10px;
                    font-size: 12px;
                    color: #888;
                }
                
                .mem3d-memory-content {
                    color: #fff;
                    line-height: 1.6;
                }
                
                .mem3d-memory-meta {
                    display: flex;
                    gap: 10px;
                    margin-top: 10px;
                    flex-wrap: wrap;
                }
                
                .mem3d-tag {
                    background: #3a3a3a;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 11px;
                    color: #aaa;
                }
                
                .mem3d-tag.sensory {
                    background: #2d5a3d;
                    color: #7fff7f;
                }
                
                .mem3d-tag.location {
                    background: #5a2d5a;
                    color: #ff7fff;
                }
                
                .mem3d-tag.emotion {
                    background: #5a3d2d;
                    color: #ffbf7f;
                }
                
                .mem3d-settings-group {
                    margin-bottom: 20px;
                }
                
                .mem3d-settings-group h4 {
                    color: #4a9eff;
                    margin-bottom: 10px;
                }
                
                .mem3d-setting-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px 0;
                    border-bottom: 1px solid #333;
                }
                
                .mem3d-setting-label {
                    color: #ccc;
                }
                
                .mem3d-setting-input {
                    background: #2a2a2a;
                    border: 1px solid #444;
                    border-radius: 4px;
                    padding: 8px;
                    color: #fff;
                    width: 150px;
                }
                
                .mem3d-setting-toggle {
                    position: relative;
                    width: 50px;
                    height: 26px;
                    background: #333;
                    border-radius: 13px;
                    cursor: pointer;
                    transition: background 0.3s;
                }
                
                .mem3d-setting-toggle.active {
                    background: #4a9eff;
                }
                
                .mem3d-setting-toggle::after {
                    content: '';
                    position: absolute;
                    width: 22px;
                    height: 22px;
                    background: #fff;
                    border-radius: 50%;
                    top: 2px;
                    left: 2px;
                    transition: left 0.3s;
                }
                
                .mem3d-setting-toggle.active::after {
                    left: 26px;
                }
                
                .mem3d-stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 15px;
                }
                
                .mem3d-stat-card {
                    background: #2a2a2a;
                    border-radius: 8px;
                    padding: 15px;
                    text-align: center;
                }
                
                .mem3d-stat-value {
                    font-size: 28px;
                    font-weight: bold;
                    color: #4a9eff;
                }
                
                .mem3d-stat-label {
                    font-size: 12px;
                    color: #888;
                    margin-top: 5px;
                }
                
                .mem3d-btn {
                    background: #4a9eff;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 20px;
                    color: #fff;
                    cursor: pointer;
                    font-size: 14px;
                    transition: background 0.3s;
                }
                
                .mem3d-btn:hover {
                    background: #3a8eef;
                }
                
                .mem3d-btn.danger {
                    background: #ff4a4a;
                }
                
                .mem3d-btn.danger:hover {
                    background: #ef3a3a;
                }
                
                .mem3d-decay-bar {
                    height: 4px;
                    background: #333;
                    border-radius: 2px;
                    margin-top: 10px;
                    overflow: hidden;
                }
                
                .mem3d-decay-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #4a9eff, #7fff7f);
                    transition: width 0.3s;
                }
                
                .mem3d-importance-bar {
                    height: 4px;
                    background: #333;
                    border-radius: 2px;
                    margin-top: 5px;
                    overflow: hidden;
                }
                
                .mem3d-importance-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #ff7f7f, #ffff7f, #7fff7f);
                    transition: width 0.3s;
                }
            </style>
            
            <div class="mem3d-header">
                <div class="mem3d-title">🧠 Memory3D</div>
                <div>
                    <button class="mem3d-btn" onclick="window.memory3dUI.exportMemories()">匯出</button>
                    <button class="mem3d-btn" onclick="window.memory3dUI.showImportDialog()">匯入</button>
                </div>
            </div>
            
            <div class="mem3d-tabs">
                <button class="mem3d-tab active" data-tab="memories">記憶列表</button>
                <button class="mem3d-tab" data-tab="stats">統計資訊</button>
                <button class="mem3d-tab" data-tab="settings">設定</button>
            </div>
            
            <div class="mem3d-panel active" id="memories-panel">
                <div class="mem3d-memory-list" id="memory-list"></div>
            </div>
            
            <div class="mem3d-panel" id="stats-panel">
                <div class="mem3d-stats-grid" id="stats-grid"></div>
            </div>
            
            <div class="mem3d-panel" id="settings-panel">
                <div class="mem3d-settings-group">
                    <h4>基本設定</h4>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">啟用記憶系統</span>
                        <div class="mem3d-setting-toggle active" data-setting="enabled"></div>
                    </div>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">自動記憶</span>
                        <div class="mem3d-setting-toggle active" data-setting="autoMemory"></div>
                    </div>
                </div>
                
                <div class="mem3d-settings-group">
                    <h4>睡眠週期</h4>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">啟用睡眠週期</span>
                        <div class="mem3d-setting-toggle active" data-setting="sleepCycleEnabled"></div>
                    </div>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">睡眠開始時間</span>
                        <input type="time" class="mem3d-setting-input" data-setting="sleepStartTime" value="02:00">
                    </div>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">睡眠結束時間</span>
                        <input type="time" class="mem3d-setting-input" data-setting="sleepEndTime" value="06:00">
                    </div>
                </div>
                
                <div class="mem3d-settings-group">
                    <h4>權重設定</h4>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">感知層權重</span>
                        <input type="number" class="mem3d-setting-input" data-setting="weights.sensory" value="0.40" min="0" max="1" step="0.05">
                    </div>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">空間層權重</span>
                        <input type="number" class="mem3d-setting-input" data-setting="weights.spatial" value="0.35" min="0" max="1" step="0.05">
                    </div>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">時間層權重</span>
                        <input type="number" class="mem3d-setting-input" data-setting="weights.temporal" value="0.15" min="0" max="1" step="0.05">
                    </div>
                    <div class="mem3d-setting-row">
                        <span class="mem3d-setting-label">情緒層權重</span>
                        <input type="number" class="mem3d-setting-input" data-setting="weights.emotional" value="0.10" min="0" max="1" step="0.05">
                    </div>
                </div>
                
                <div class="mem3d-settings-group">
                    <h4>危險操作</h4>
                    <button class="mem3d-btn danger" onclick="window.memory3dUI.clearAllMemories()">清除所有記憶</button>
                </div>
            </div>
        `;
        
        this.setupEventListeners();
        
        window.memory3dUI = this;
        
        return this.container;
    }
    
    setupEventListeners() {
        const tabs = this.container.querySelectorAll('.mem3d-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const tabName = tab.dataset.tab;
                this.container.querySelectorAll('.mem3d-panel').forEach(panel => {
                    panel.classList.remove('active');
                });
                this.container.querySelector(`#${tabName}-panel`).classList.add('active');
                
                if (tabName === 'memories') {
                    this.renderMemoryList();
                } else if (tabName === 'stats') {
                    this.renderStats();
                }
            });
        });
        
        const toggles = this.container.querySelectorAll('.mem3d-setting-toggle');
        toggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                toggle.classList.toggle('active');
                const setting = toggle.dataset.setting;
                const value = toggle.classList.contains('active');
                this.updateSetting(setting, value);
            });
        });
        
        const inputs = this.container.querySelectorAll('.mem3d-setting-input');
        inputs.forEach(input => {
            input.addEventListener('change', () => {
                const setting = input.dataset.setting;
                const value = input.type === 'number' ? parseFloat(input.value) : input.value;
                this.updateSetting(setting, value);
            });
        });
    }
    
    async renderMemoryList() {
        const listContainer = this.container.querySelector('#memory-list');
        
        if (!this.memoryPool) {
            listContainer.innerHTML = '<p style="color: #888; text-align: center;">記憶池未初始化</p>';
            return;
        }
        
        const memories = await this.memoryPool.getAll();
        
        if (memories.length === 0) {
            listContainer.innerHTML = '<p style="color: #888; text-align: center;">尚未有記憶</p>';
            return;
        }
        
        memories.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        listContainer.innerHTML = memories.slice(0, 50).map(memory => this.renderMemoryItem(memory)).join('');
    }
    
    renderMemoryItem(memory) {
        const timeAgo = this.formatTimeAgo(new Date(memory.timestamp));
        const decayPercent = (memory.decayFactor * 100).toFixed(0);
        const importancePercent = (memory.importance * 100).toFixed(0);
        
        const sensoryTags = [];
        if (memory.sensory) {
            for (const [sense, data] of Object.entries(memory.sensory)) {
                if (data && data.length > 0) {
                    sensoryTags.push(`<span class="mem3d-tag sensory">${this.translateSense(sense)}</span>`);
                }
            }
        }
        
        const locationTag = memory.spatiotemporal?.location 
            ? `<span class="mem3d-tag location">${memory.spatiotemporal.location}</span>` 
            : '';
        
        const emotionTag = memory.emotional?.valence 
            ? `<span class="mem3d-tag emotion">${this.getEmotionLabel(memory.emotional.valence, memory.emotional.arousal)}</span>` 
            : '';
        
        return `
            <div class="mem3d-memory-item">
                <div class="mem3d-memory-header">
                    <span>${timeAgo}</span>
                    <span>重要性: ${importancePercent}%</span>
                </div>
                <div class="mem3d-memory-content">${this.truncateText(memory.content, 200)}</div>
                <div class="mem3d-memory-meta">
                    ${sensoryTags.join('')}
                    ${locationTag}
                    ${emotionTag}
                </div>
                <div class="mem3d-decay-bar">
                    <div class="mem3d-decay-fill" style="width: ${decayPercent}%"></div>
                </div>
            </div>
        `;
    }
    
    async renderStats() {
        const statsContainer = this.container.querySelector('#stats-grid');
        
        if (!this.memoryPool) {
            statsContainer.innerHTML = '<p style="color: #888; text-align: center;">記憶池未初始化</p>';
            return;
        }
        
        const memories = await this.memoryPool.getAll();
        
        const stats = {
            total: memories.length,
            avgImportance: 0,
            avgDecay: 0,
            byRole: {}
        };
        
        if (memories.length > 0) {
            let totalImportance = 0;
            let totalDecay = 0;
            
            for (const memory of memories) {
                totalImportance += memory.importance || 0;
                totalDecay += memory.decayFactor || 0;
                
                const role = memory.role || 'unknown';
                stats.byRole[role] = (stats.byRole[role] || 0) + 1;
            }
            
            stats.avgImportance = totalImportance / memories.length;
            stats.avgDecay = totalDecay / memories.length;
        }
        
        statsContainer.innerHTML = `
            <div class="mem3d-stat-card">
                <div class="mem3d-stat-value">${stats.total}</div>
                <div class="mem3d-stat-label">總記憶數</div>
            </div>
            <div class="mem3d-stat-card">
                <div class="mem3d-stat-value">${(stats.avgImportance * 100).toFixed(0)}%</div>
                <div class="mem3d-stat-label">平均重要性</div>
            </div>
            <div class="mem3d-stat-card">
                <div class="mem3d-stat-value">${(stats.avgDecay * 100).toFixed(0)}%</div>
                <div class="mem3d-stat-label">平均記憶強度</div>
            </div>
            <div class="mem3d-stat-card">
                <div class="mem3d-stat-value">${stats.byRole.user || 0}</div>
                <div class="mem3d-stat-label">用戶訊息</div>
            </div>
            <div class="mem3d-stat-card">
                <div class="mem3d-stat-value">${stats.byRole.assistant || 0}</div>
                <div class="mem3d-stat-label">AI 回覆</div>
            </div>
        `;
    }
    
    updateSetting(setting, value) {
        console.log(`[MemoryUI] 更新設定: ${setting} = ${value}`);
        
        if (this.onSettingChange) {
            this.onSettingChange(setting, value);
        }
    }
    
    async exportMemories() {
        if (!this.memoryPool) return;
        
        const memories = await this.memoryPool.getAll();
        const data = JSON.stringify(memories, null, 2);
        
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `memory3d_export_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
    }
    
    showImportDialog() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const memories = JSON.parse(event.target.result);
                    
                    for (const memory of memories) {
                        await this.memoryPool.store(memory);
                    }
                    
                    alert(`成功匯入 ${memories.length} 條記憶`);
                    this.renderMemoryList();
                } catch (error) {
                    alert('匯入失敗: ' + error.message);
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    }
    
    async clearAllMemories() {
        if (!confirm('確定要清除所有記憶嗎？此操作無法復原！')) return;
        
        await this.memoryPool.clear();
        this.renderMemoryList();
        this.renderStats();
        
        alert('所有記憶已清除');
    }
    
    formatTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (days > 0) return `${days} 天前`;
        if (hours > 0) return `${hours} 小時前`;
        if (minutes > 0) return `${minutes} 分鐘前`;
        return '剛才';
    }
    
    truncateText(text, maxLength) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
    
    translateSense(sense) {
        const translations = {
            visual: '視覺',
            auditory: '聽覺',
            olfactory: '嗅覺',
            tactile: '觸覺',
            gustatory: '味覺'
        };
        return translations[sense] || sense;
    }
    
    getEmotionLabel(valence, arousal) {
        if (valence > 0.5) return arousal > 0.5 ? '興奮' : '愉快';
        if (valence > 0) return '平靜';
        if (valence < -0.5) return arousal > 0.5 ? '憤怒' : '悲傷';
        return '疲憊';
    }
    
    setOnSettingChange(callback) {
        this.onSettingChange = callback;
    }
}