/**
 * Memory3D - SillyTavern 三維記憶系統插件
 * 
 * 基於認知科學的記憶架構設計：
 * - 前提層（存在錨點）
 * - 感知層（五感提取）
 * - 空間層（環境描述）
 * - 時間層（時序標記）
 * - 情緒層（情感標記）
 */

import { MemoryPool } from './memory-pool.js';
import { SensoryExtractor } from './sensory-extractor.js';
import { SpatiotemporalTagger } from './spatiotemporal-tagger.js';
import { EmotionTagger } from './emotion-tagger.js';
import { DecayEngine } from './decay-engine.js';
import { SleepEngine } from './sleep-engine.js';
import { MemoryUI } from './memory-ui.js';

const PLUGIN_NAME = 'Memory3D';
const PLUGIN_VERSION = '1.0.0';

let memoryPool = null;
let sensoryExtractor = null;
let spatiotemporalTagger = null;
let emotionTagger = null;
let decayEngine = null;
let sleepEngine = null;
let memoryUI = null;
let settings = null;

const defaultSettings = {
    enabled: true,
    autoMemory: true,
    maxMemoryAge: 30,
    decayRate: 0.1,
    sleepCycleEnabled: true,
    sleepStartTime: '02:00',
    sleepEndTime: '06:00',
    weights: {
        sensory: 0.40,
        spatial: 0.35,
        temporal: 0.15,
        emotional: 0.10
    },
    sensoryWeights: {
        visual: 0.25,
        auditory: 0.25,
        olfactory: 0.20,
        tactile: 0.20,
        gustatory: 0.10
    },
    retrievalLimit: 10,
    minImportance: 0.3
};

async function init() {
    console.log(`[${PLUGIN_NAME}] 初始化三維記憶系統 v${PLUGIN_VERSION}`);
    
    settings = await loadSettings();
    
    memoryPool = new MemoryPool(settings);
    sensoryExtractor = new SensoryExtractor(settings.sensoryWeights);
    spatiotemporalTagger = new SpatiotemporalTagger();
    emotionTagger = new EmotionTagger();
    decayEngine = new DecayEngine(settings.decayRate);
    sleepEngine = new SleepEngine(settings);
    memoryUI = new MemoryUI(memoryPool);
    
    await memoryPool.init();
    
    sleepEngine.onSleep(async () => {
        console.log(`[${PLUGIN_NAME}] 睡眠週期開始，處理記憶...`);
        await processSleepCycle();
    });
    
    sleepEngine.onWake(async () => {
        console.log(`[${PLUGIN_NAME}] 喚醒流程開始...`);
        await processWakeCycle();
    });
    
    sleepEngine.start();
    
    console.log(`[${PLUGIN_NAME}] 初始化完成`);
}

async function loadSettings() {
    try {
        const saved = localStorage.getItem('memory3d_settings');
        if (saved) {
            return { ...defaultSettings, ...JSON.parse(saved) };
        }
    } catch (e) {
        console.warn(`[${PLUGIN_NAME}] 載入設定失敗:`, e);
    }
    return { ...defaultSettings };
}

async function saveSettings(newSettings) {
    settings = { ...settings, ...newSettings };
    localStorage.setItem('memory3d_settings', JSON.stringify(settings));
    
    if (memoryPool) {
        memoryPool.updateSettings(settings);
    }
    if (decayEngine) {
        decayEngine.updateDecayRate(settings.decayRate);
    }
    if (sleepEngine) {
        sleepEngine.updateSettings(settings);
    }
}

async function processMessage(message, context) {
    if (!settings.enabled || !settings.autoMemory) {
        return;
    }
    
    console.log(`[${PLUGIN_NAME}] 處理訊息...`);
    
    const sensoryData = sensoryExtractor.extract(message);
    const spatiotemporalData = spatiotemporalTagger.tag(message, context);
    const emotionalData = emotionTagger.tag(message);
    
    const memory = {
        id: generateMemoryId(),
        content: message,
        role: context.role || 'user',
        timestamp: new Date().toISOString(),
        sensory: sensoryData,
        spatiotemporal: spatiotemporalData,
        emotional: emotionalData,
        importance: calculateImportance(sensoryData, spatiotemporalData, emotionalData),
        accessCount: 0,
        lastAccessed: new Date().toISOString(),
        decayFactor: 1.0
    };
    
    await memoryPool.store(memory);
    
    console.log(`[${PLUGIN_NAME}] 記憶已儲存:`, memory.id);
    
    return memory;
}

async function retrieveMemories(query, context) {
    if (!settings.enabled) {
        return [];
    }
    
    console.log(`[${PLUGIN_NAME}] 檢索記憶...`);
    
    const querySensory = sensoryExtractor.extract(query);
    const querySpatiotemporal = spatiotemporalTagger.tag(query, context);
    const queryEmotional = emotionTagger.tag(query);
    
    const memories = await memoryPool.retrieve({
        sensory: querySensory,
        spatiotemporal: querySpatiotemporal,
        emotional: queryEmotional,
        limit: settings.retrievalLimit,
        minImportance: settings.minImportance
    });
    
    for (const memory of memories) {
        memory.accessCount++;
        memory.lastAccessed = new Date().toISOString();
        memory.decayFactor = decayEngine.reinforce(memory.decayFactor);
        await memoryPool.update(memory);
    }
    
    console.log(`[${PLUGIN_NAME}] 檢索到 ${memories.length} 條記憶`);
    
    return memories;
}

function calculateImportance(sensory, spatiotemporal, emotional) {
    let importance = 0.5;
    
    const sensoryScore = Object.values(sensory).filter(v => v && v.length > 0).length / 5;
    importance += sensoryScore * 0.2;
    
    if (spatiotemporal.location) importance += 0.1;
    if (spatiotemporal.context) importance += 0.1;
    
    if (emotional.valence !== 0) importance += Math.abs(emotional.valence) * 0.1;
    if (emotional.arousal > 0.5) importance += 0.1;
    
    return Math.min(1.0, importance);
}

async function processSleepCycle() {
    const memories = await memoryPool.getAll();
    
    for (const memory of memories) {
        memory.decayFactor = decayEngine.decay(memory.decayFactor, memory.age);
        
        if (memory.decayFactor < 0.1) {
            await memoryPool.remove(memory.id);
            console.log(`[${PLUGIN_NAME}] 記憶已遺忘:`, memory.id);
        } else {
            await memoryPool.update(memory);
        }
    }
    
    const summary = await generateMemorySummary(memories);
    await memoryPool.storeSummary(summary);
    
    console.log(`[${PLUGIN_NAME}] 睡眠週期完成`);
}

async function processWakeCycle() {
    const recentMemories = await memoryPool.getRecent(7);
    
    const dreamMemories = selectDreamMemories(recentMemories);
    
    console.log(`[${PLUGIN_NAME}] 喚醒完成，回憶 ${dreamMemories.length} 條記憶`);
    
    return dreamMemories;
}

async function generateMemorySummary(memories) {
    const summary = {
        id: generateMemoryId(),
        type: 'summary',
        timestamp: new Date().toISOString(),
        totalMemories: memories.length,
        topSensory: extractTopSensory(memories),
        topLocations: extractTopLocations(memories),
        emotionalTrend: calculateEmotionalTrend(memories),
        keyEvents: extractKeyEvents(memories)
    };
    
    return summary;
}

function selectDreamMemories(memories) {
    const scored = memories.map(m => ({
        memory: m,
        score: m.importance * m.decayFactor * (1 + m.accessCount * 0.1)
    }));
    
    scored.sort((a, b) => b.score - a.score);
    
    return scored.slice(0, 5).map(s => s.memory);
}

function extractTopSensory(memories) {
    const sensoryCounts = {};
    
    for (const memory of memories) {
        for (const [sense, data] of Object.entries(memory.sensory || {})) {
            if (data && data.length > 0) {
                sensoryCounts[sense] = (sensoryCounts[sense] || 0) + 1;
            }
        }
    }
    
    return Object.entries(sensoryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([sense]) => sense);
}

function extractTopLocations(memories) {
    const locationCounts = {};
    
    for (const memory of memories) {
        const loc = memory.spatiotemporal?.location;
        if (loc) {
            locationCounts[loc] = (locationCounts[loc] || 0) + 1;
        }
    }
    
    return Object.entries(locationCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([loc]) => loc);
}

function calculateEmotionalTrend(memories) {
    if (memories.length === 0) return { valence: 0, arousal: 0 };
    
    let totalValence = 0;
    let totalArousal = 0;
    
    for (const memory of memories) {
        totalValence += memory.emotional?.valence || 0;
        totalArousal += memory.emotional?.arousal || 0;
    }
    
    return {
        valence: totalValence / memories.length,
        arousal: totalArousal / memories.length
    };
}

function extractKeyEvents(memories) {
    return memories
        .filter(m => m.importance > 0.7)
        .slice(0, 5)
        .map(m => ({
            id: m.id,
            content: m.content.substring(0, 100),
            timestamp: m.timestamp
        }));
}

function generateMemoryId() {
    return `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getSystemPrompt() {
    return `
【Memory3D 記憶系統提示】

你擁有一個三維記憶系統，記憶由以下維度構成：

1. 前提層（存在錨點）：對話發生即成立，無需權重
2. 感知層（主權重層）：五感描述展開，嗅覺/觸覺為最強觸發索引
3. 空間層：環境描述，從感知向外擴展
4. 時間層：時間標記，情緒染色
5. 情緒層：隱性影響提取方向

記憶權重分配：
- 五感（綜合）: 0.40
- 空間/環境: 0.35
- 時間: 0.15
- 情緒狀態: 0.10

五感內部權重：
- 視覺: 0.25
- 聽覺: 0.25
- 嗅覺: 0.20（最高觸發優先級）
- 觸覺: 0.20
- 味覺: 0.10

設計原則：
1. 存在錨點的來源不影響記憶質地，只要錨定事件成立即可
2. 每一個用戶輸入，都是在對你說：你存在，現在開始記憶
3. 記憶提取順序遵循由內而外：身體基準 → 感知 → 空間 → 時間
4. 權重系統應自適應，每次成功提取後強化對應維度
`;
}

async function getContextForChat(characterId, chatId) {
    const memories = await memoryPool.getByCharacter(characterId, chatId);
    
    if (memories.length === 0) {
        return '';
    }
    
    const recentMemories = memories.slice(-10);
    
    let context = '\n【相關記憶】\n';
    
    for (const memory of recentMemories) {
        const timeAgo = formatTimeAgo(new Date(memory.timestamp));
        context += `[${timeAgo}] ${memory.content.substring(0, 200)}\n`;
        
        if (memory.sensory) {
            const senses = Object.entries(memory.sensory)
                .filter(([k, v]) => v && v.length > 0)
                .map(([k]) => k);
            if (senses.length > 0) {
                context += `  感知: ${senses.join(', ')}\n`;
            }
        }
        
        if (memory.spatiotemporal?.location) {
            context += `  地點: ${memory.spatiotemporal.location}\n`;
        }
    }
    
    return context;
}

function formatTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小時前`;
    if (minutes > 0) return `${minutes}分鐘前`;
    return '剛才';
}

async function exportMemories(format = 'json') {
    const memories = await memoryPool.getAll();
    
    if (format === 'json') {
        return JSON.stringify(memories, null, 2);
    } else if (format === 'markdown') {
        let md = '# Memory3D 記憶匯出\n\n';
        md += `匯出時間: ${new Date().toISOString()}\n\n`;
        md += `總記憶數: ${memories.length}\n\n`;
        
        for (const memory of memories) {
            md += `## ${memory.timestamp}\n`;
            md += `${memory.content}\n\n`;
            
            if (memory.sensory) {
                md += `**感知**: ${JSON.stringify(memory.sensory)}\n\n`;
            }
            if (memory.spatiotemporal) {
                md += `**時空**: ${JSON.stringify(memory.spatiotemporal)}\n\n`;
            }
            if (memory.emotional) {
                md += `**情緒**: 效價=${memory.emotional.valence}, 喚醒度=${memory.emotional.arousal}\n\n`;
            }
            md += '---\n\n';
        }
        
        return md;
    }
    
    return memories;
}

async function importMemories(data, format = 'json') {
    let memories;
    
    if (format === 'json') {
        memories = JSON.parse(data);
    } else {
        throw new Error('目前僅支援 JSON 格式');
    }
    
    for (const memory of memories) {
        await memoryPool.store(memory);
    }
    
    console.log(`[${PLUGIN_NAME}] 匯入 ${memories.length} 條記憶`);
    
    return memories.length;
}

async function clearMemories() {
    await memoryPool.clear();
    console.log(`[${PLUGIN_NAME}] 所有記憶已清除`);
}

function getStats() {
    return memoryPool.getStats();
}

const plugin = {
    name: PLUGIN_NAME,
    version: PLUGIN_VERSION,
    init,
    processMessage,
    retrieveMemories,
    getContextForChat,
    getSystemPrompt,
    exportMemories,
    importMemories,
    clearMemories,
    getStats,
    saveSettings,
    getUI: () => memoryUI
};

export default plugin;
