/**
 * MemoryPool - 三維記憶池
 * 
 * 使用 IndexedDB 儲存記憶，支援：
 * - 多維度檢索
 * - 時間範圍查詢
 * - 角色與聊天室關聯
 */

const DB_NAME = 'Memory3D';
const DB_VERSION = 1;
const STORE_NAME = 'memories';

export class MemoryPool {
    constructor(settings) {
        this.settings = settings;
        this.db = null;
    }
    
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            
            request.onerror = () => {
                console.error('[MemoryPool] IndexedDB 開啟失敗:', request.error);
                reject(request.error);
            };
            
            request.onsuccess = () => {
                this.db = request.result;
                console.log('[MemoryPool] IndexedDB 已開啟');
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    
                    store.createIndex('timestamp', 'timestamp', { unique: false });
                    store.createIndex('role', 'role', { unique: false });
                    store.createIndex('characterId', 'characterId', { unique: false });
                    store.createIndex('chatId', 'chatId', { unique: false });
                    store.createIndex('importance', 'importance', { unique: false });
                    store.createIndex('decayFactor', 'decayFactor', { unique: false });
                    
                    console.log('[MemoryPool] IndexedDB schema 已建立');
                }
            };
        });
    }
    
    async store(memory) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            
            const request = store.put(memory);
            
            request.onerror = () => {
                console.error('[MemoryPool] 儲存失敗:', request.error);
                reject(request.error);
            };
            
            request.onsuccess = () => {
                resolve(memory.id);
            };
        });
    }
    
    async get(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            
            const request = store.get(id);
            
            request.onerror = () => {
                reject(request.error);
            };
            
            request.onsuccess = () => {
                resolve(request.result);
            };
        });
    }
    
    async update(memory) {
        return this.store(memory);
    }
    
    async remove(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            
            const request = store.delete(id);
            
            request.onerror = () => {
                reject(request.error);
            };
            
            request.onsuccess = () => {
                resolve();
            };
        });
    }
    
    async getAll() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            
            const request = store.getAll();
            
            request.onerror = () => {
                reject(request.error);
            };
            
            request.onsuccess = () => {
                resolve(request.result || []);
            };
        });
    }
    
    async getRecent(days = 7) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        const cutoffStr = cutoff.toISOString();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('timestamp');
            
            const range = IDBKeyRange.lowerBound(cutoffStr);
            const request = index.getAll(range);
            
            request.onerror = () => {
                reject(request.error);
            };
            
            request.onsuccess = () => {
                resolve(request.result || []);
            };
        });
    }
    
    async getByCharacter(characterId, chatId = null) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            
            const request = store.getAll();
            
            request.onerror = () => {
                reject(request.error);
            };
            
            request.onsuccess = () => {
                let results = request.result || [];
                
                if (characterId) {
                    results = results.filter(m => m.characterId === characterId);
                }
                
                if (chatId) {
                    results = results.filter(m => m.chatId === chatId);
                }
                
                resolve(results);
            };
        });
    }
    
    async retrieve(query) {
        const allMemories = await this.getAll();
        
        const scored = allMemories.map(memory => {
            const score = this.calculateRelevanceScore(memory, query);
            return { memory, score };
        });
        
        scored.sort((a, b) => b.score - a.score);
        
        const filtered = scored
            .filter(s => s.score >= query.minImportance)
            .slice(0, query.limit)
            .map(s => s.memory);
        
        return filtered;
    }
    
    calculateRelevanceScore(memory, query) {
        let score = memory.importance * memory.decayFactor;
        
        const sensoryScore = this.matchSensory(memory.sensory, query.sensory);
        score += sensoryScore * this.settings.weights.sensory;
        
        const spatialScore = this.matchSpatial(memory.spatiotemporal, query.spatiotemporal);
        score += spatialScore * this.settings.weights.spatial;
        
        const temporalScore = this.matchTemporal(memory.spatiotemporal, query.spatiotemporal);
        score += temporalScore * this.settings.weights.temporal;
        
        const emotionalScore = this.matchEmotional(memory.emotional, query.emotional);
        score += emotionalScore * this.settings.weights.emotional;
        
        return score;
    }
    
    matchSensory(memorySensory, querySensory) {
        if (!memorySensory || !querySensory) return 0;
        
        let matchCount = 0;
        let totalSenses = 0;
        
        for (const [sense, memoryData] of Object.entries(memorySensory)) {
            const queryData = querySensory[sense];
            
            if (memoryData && memoryData.length > 0) {
                totalSenses++;
                
                if (queryData && queryData.length > 0) {
                    const overlap = this.calculateOverlap(memoryData, queryData);
                    if (overlap > 0) {
                        matchCount += this.settings.sensoryWeights[sense] || 0.2;
                    }
                }
            }
        }
        
        return totalSenses > 0 ? matchCount / totalSenses : 0;
    }
    
    matchSpatial(memorySpatial, querySpatial) {
        if (!memorySpatial || !querySpatial) return 0;
        
        let score = 0;
        
        if (memorySpatial.location && querySpatial.location) {
            if (memorySpatial.location === querySpatial.location) {
                score += 0.5;
            } else if (this.similarLocation(memorySpatial.location, querySpatial.location)) {
                score += 0.3;
            }
        }
        
        if (memorySpatial.context && querySpatial.context) {
            if (memorySpatial.context === querySpatial.context) {
                score += 0.3;
            }
        }
        
        return score;
    }
    
    matchTemporal(memoryTemporal, queryTemporal) {
        if (!memoryTemporal || !queryTemporal) return 0;
        
        const memoryTime = new Date(memoryTemporal.timestamp);
        const queryTime = new Date(queryTemporal.timestamp);
        
        const diffHours = Math.abs(memoryTime - queryTime) / 3600000;
        
        if (diffHours < 1) return 1.0;
        if (diffHours < 24) return 0.8;
        if (diffHours < 168) return 0.5;
        if (diffHours < 720) return 0.3;
        
        return 0.1;
    }
    
    matchEmotional(memoryEmotional, queryEmotional) {
        if (!memoryEmotional || !queryEmotional) return 0;
        
        let score = 0;
        
        const valenceDiff = Math.abs(memoryEmotional.valence - queryEmotional.valence);
        score += (1 - valenceDiff) * 0.5;
        
        const arousalDiff = Math.abs(memoryEmotional.arousal - queryEmotional.arousal);
        score += (1 - arousalDiff) * 0.5;
        
        return score;
    }
    
    calculateOverlap(arr1, arr2) {
        if (!arr1 || !arr2) return 0;
        
        const set1 = new Set(arr1.map(s => s.toLowerCase()));
        const set2 = new Set(arr2.map(s => s.toLowerCase()));
        
        let overlap = 0;
        for (const item of set1) {
            if (set2.has(item)) overlap++;
        }
        
        return overlap / Math.max(set1.size, set2.size);
    }
    
    similarLocation(loc1, loc2) {
        const keywords1 = this.extractLocationKeywords(loc1);
        const keywords2 = this.extractLocationKeywords(loc2);
        
        for (const kw of keywords1) {
            if (keywords2.includes(kw)) return true;
        }
        
        return false;
    }
    
    extractLocationKeywords(location) {
        const commonKeywords = [
            '咖啡廳', '餐廳', '公園', '家', '學校', '公司',
            'cafe', 'restaurant', 'park', 'home', 'school', 'office',
            '室內', '室外', '城市', '郊區'
        ];
        
        const found = [];
        const lower = location.toLowerCase();
        
        for (const kw of commonKeywords) {
            if (lower.includes(kw.toLowerCase())) {
                found.push(kw);
            }
        }
        
        return found;
    }
    
    async storeSummary(summary) {
        summary.id = `summary_${Date.now()}`;
        summary.type = 'summary';
        
        return this.store(summary);
    }
    
    async getSummaries() {
        const all = await this.getAll();
        return all.filter(m => m.type === 'summary');
    }
    
    async clear() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            
            const request = store.clear();
            
            request.onerror = () => {
                reject(request.error);
            };
            
            request.onsuccess = () => {
                resolve();
            };
        });
    }
    
    getStats() {
        return {
            totalMemories: 0,
            byRole: {},
            avgImportance: 0,
            avgDecayFactor: 0
        };
    }
    
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
    }
}