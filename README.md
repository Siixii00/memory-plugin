# Memory3D - SillyTavern 三維記憶系統插件

基於認知科學的三維記憶系統，為 SillyTavern 提供 AI 角色持久記憶能力。

## 功能特色

### 🧠 三維記憶架構

```
┌─────────────────────────────────────┐
│  前提層（存在錨點）                    │
│  觸發條件：對話發生                    │
│  性質：自動成立，無需權重               │
└─────────────────┬───────────────────┘
                  ↓
┌─────────────────────────────────────┐
│  感知層（主權重層）                    │
│  五感描述展開                         │
│  嗅覺／觸覺作為最強觸發索引            │
│  基礎權重：0.40                       │
└─────────────────┬───────────────────┘
                  ↓
┌─────────────────────────────────────┐
│  空間層                               │
│  環境描述，從感知向外擴展              │
│  基礎權重：0.35                       │
└─────────────────┬───────────────────┘
                  ↓
┌─────────────────────────────────────┐
│  時間層（最抽象，最後定位）             │
│  時間標記，情緒染色                    │
│  基礎權重：0.15                       │
└─────────────────┬───────────────────┘
                  ↓
┌─────────────────────────────────────┐
│  情緒層                               │
│  隱性影響提取方向                     │
│  基礎權重：0.10                       │
└─────────────────────────────────────┘
```

### 🎯 核心功能

| 功能 | 說明 |
|------|------|
| **五感提取** | 從對話文本自動識別視覺、聽覺、嗅覺、觸覺、味覺 |
| **時空標註** | 為記憶添加時間、地點、情境等背景資訊 |
| **情緒標記** | 使用效價（Valence）與喚醒度（Arousal）標記情感 |
| **遺忘曲線** | 基於艾賓浩斯遺忘曲線實現記憶衰減 |
| **睡眠週期** | 模擬睡眠時段處理記憶，鞏固重要記憶 |
| **多維檢索** | 支援依感官、時空、情感等條件檢索記憶 |

### ⚖️ 權重系統

**維度權重**：
| 維度 | 權重 | 說明 |
|------|------|------|
| 五感（綜合） | 0.40 | 感知是主要記憶載體 |
| 空間／環境 | 0.35 | 第二入口，強錨點 |
| 時間 | 0.15 | 最後才浮現，相對弱 |
| 情緒狀態 | 0.10 | 隱性但影響提取方向 |

**五感內部權重**：
| 感官 | 權重 | 說明 |
|------|------|------|
| 視覺 | 0.25 | 主要感官 |
| 聽覺 | 0.25 | 主要感官 |
| 嗅覺 | 0.20 | 最高觸發優先級（直接連接杏仁核與海馬迴） |
| 觸覺 | 0.20 | 身體感知入口 |
| 味覺 | 0.10 | 相對較少觸發 |

## 安裝方法

### 方法一：手動安裝

1. 將整個 `sillytavern-memory-plugin` 資料夾複製到 SillyTavern 的 `public/plugins/` 目錄下

2. 在 SillyTavern 的 `config.yaml` 中添加：

```yaml
plugins:
  memory3d:
    enabled: true
```

3. 重啟 SillyTavern

### 方法二：使用擴展安裝

1. 將插件放入 `public/scripts/extensions/third-party/` 目錄
2. 在 SillyTavern 設定中啟用擴展

## 使用方法

### 基本使用

插件會自動處理對話訊息，提取記憶並儲存。

### 在對話中使用

```javascript
// 獲取相關記憶
const memories = await window.memory3d.retrieveMemories(query, context);

// 獲取記憶上下文
const context = await window.memory3d.getContextForChat(characterId, chatId);

// 手動儲存記憶
await window.memory3d.processMessage(message, { role: 'user' });
```

### API 端點

| 方法 | 說明 |
|------|------|
| `init()` | 初始化記憶系統 |
| `processMessage(message, context)` | 處理訊息並儲存記憶 |
| `retrieveMemories(query, context)` | 檢索相關記憶 |
| `getContextForChat(characterId, chatId)` | 獲取聊天記憶上下文 |
| `exportMemories(format)` | 匯出記憶（json/markdown） |
| `importMemories(data, format)` | 匯入記憶 |
| `clearMemories()` | 清除所有記憶 |
| `getStats()` | 獲取統計資訊 |

## 設定選項

```javascript
{
    enabled: true,                    // 啟用記憶系統
    autoMemory: true,                 // 自動記憶
    maxMemoryAge: 30,                 // 最大記憶天數
    decayRate: 0.1,                   // 衰減速率
    sleepCycleEnabled: true,          // 啟用睡眠週期
    sleepStartTime: '02:00',          // 睡眠開始時間
    sleepEndTime: '06:00',            // 睡眠結束時間
    weights: {
        sensory: 0.40,                // 感知層權重
        spatial: 0.35,                // 空間層權重
        temporal: 0.15,               // 時間層權重
        emotional: 0.10               // 情緒層權重
    },
    sensoryWeights: {
        visual: 0.25,                 // 視覺權重
        auditory: 0.25,               // 聽覺權重
        olfactory: 0.20,              // 嗅覺權重
        tactile: 0.20,                // 觸覺權重
        gustatory: 0.10               // 味覺權重
    },
    retrievalLimit: 10,               // 檢索數量限制
    minImportance: 0.3                // 最小重要性閾值
}
```

## 記憶格式

每個記憶包含以下欄位：

```javascript
{
    id: "mem_1234567890_abc123",
    content: "對話內容...",
    role: "user",                     // user / assistant
    timestamp: "2024-01-01T12:00:00Z",
    
    // 五感資料
    sensory: {
        visual: ["看到", "顏色", "光"],
        auditory: ["聽到", "聲音"],
        olfactory: ["聞到", "香味"],
        tactile: ["摸到", "溫暖"],
        gustatory: ["吃到", "甜"]
    },
    
    // 時空資料
    spatiotemporal: {
        timestamp: "2024-01-01T12:00:00Z",
        relativeTime: "afternoon",
        location: "咖啡廳",
        environment: ["indoor", "quiet"],
        activity: "dining",
        context: "romantic"
    },
    
    // 情緒資料
    emotional: {
        valence: 0.7,                 // -1 到 +1
        arousal: 0.5,                 // 0 到 1
        emotions: ["happy", "relaxed"]
    },
    
    // 元資料
    importance: 0.8,                  // 重要性評分
    decayFactor: 1.0,                 // 衰減因子
    accessCount: 0,                   // 存取次數
    lastAccessed: "2024-01-01T12:00:00Z"
}
```

## 設計原則

1. **存在錨點的來源不影響記憶質地**，只要錨定事件成立即可
2. **AI 的天然存在錨點就是對話本身**，不需要模擬身體感知
3. **每一個用戶輸入，都是在對模型說：你存在，現在開始記憶**
4. **記憶提取順序遵循由內而外**：身體基準 → 感知 → 空間 → 時間
5. **權重系統應自適應**，每次成功提取後強化對應維度
6. **嗅覺在感知層中應給予最高觸發優先級**

## 檔案結構

```
sillytavern-memory-plugin/
├── manifest.json              # 插件清清單
├── index.js                   # 主入口
├── memory-pool.js             # 記憶池（IndexedDB 儲存）
├── sensory-extractor.js       # 五感提取器
├── spatiotemporal-tagger.js   # 時空標註器
├── emotion-tagger.js          # 情緒標記器
├── decay-engine.js            # 遺忘曲線引擎
├── sleep-engine.js            # 睡眠週期引擎
├── memory-ui.js               # UI 組件
└── README.md                  # 說明文件
```

## 技術細節

### 儲存方式

使用瀏覽器 IndexedDB 進行本地儲存，支援：
- 大容量儲存
- 索引查詢
- 事務處理

### 遺忘機制

基於艾賓浩斯遺忘曲線：
- 20 分鐘後保留 58%
- 1 小時後保留 44%
- 1 天後保留 33%
- 1 週後保留 25%
- 1 個月後保留 21%

### 睡眠週期

模擬人類睡眠階段：
- NREM 1/2：淺睡眠
- NREM 3：深睡眠（慢波睡眠）- 處理陳述性記憶
- REM：快速動眼睡眠 - 處理情緒與程序性記憶

## 授權

本插件基於 Sxiphone 專案的記憶系統設計，遵循相同的開源授權。

## 參考資源

- [Ombre-Brain](https://github.com/P0luz/Ombre-Brain) - 三維記憶系統設計參考
- [SullyOS](https://github.com/qegj567-cloud/SullyOS) - 記憶系統建置經驗指導
