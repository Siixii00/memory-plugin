# Memory3D SillyTavern 插件安裝指南

## 安裝步驟

### 方法一：作為第三方擴展安裝（推薦）

1. **找到 SillyTavern 的擴展目錄**
   ```
   SillyTavern/public/scripts/extensions/third-party/
   ```

2. **創建插件目錄**
   ```bash
   mkdir -p SillyTavern/public/scripts/extensions/third-party/memory3d
   ```

3. **複製插件文件**
   將以下文件複製到該目錄：
   - `index.js`
   - `extension.js`
   - `memory-pool.js`
   - `sensory-extractor.js`
   - `spatiotemporal-tagger.js`
   - `emotion-tagger.js`
   - `decay-engine.js`
   - `sleep-engine.js`
   - `memory-ui.js`
   - `manifest.json`

4. **重啟 SillyTavern**

5. **啟用擴展**
   - 打開 SillyTavern
   - 進入設定 → 擴展
   - 找到 "Memory3D" 並啟用

### 方法二：作為插件安裝

1. **找到 SillyTavern 的插件目錄**
   ```
   SillyTavern/public/plugins/
   ```

2. **複製整個插件目錄**
   ```bash
   cp -r sillytavern-memory-plugin SillyTavern/public/plugins/memory3d
   ```

3. **修改 SillyTavern 配置**
   編輯 `config.yaml`，添加：
   ```yaml
   plugins:
     memory3d:
       enabled: true
   ```

4. **重啟 SillyTavern**

## 使用方法

### 打開記憶面板

點擊聊天介面中的 🧠 按鈕，或使用命令：
```
/memory3d
```

### API 使用

在 SillyTavern 的腳本中使用：

```javascript
// 獲取記憶上下文
const context = await extension.getContextForChat(characterId, chatId);

// 手動儲存記憶
await extension.processMessage(message, { role: 'user' });

// 匯出記憶
const data = await extension.exportMemories('json');

// 匯入記憶
await extension.importMemories(jsonData, 'json');

// 清除記憶
await extension.clearMemories();

// 獲取統計
const stats = extension.getStats();
```

## 設定

在記憶面板的「設定」標籤中可以調整：

- 啟用/停用記憶系統
- 自動記憶開關
- 睡眠週期時間
- 各維度權重
- 五感權重

## 故障排除

### 插件無法載入

1. 確認文件路徑正確
2. 檢查瀏覽器控制台是否有錯誤
3. 確認 SillyTavern 版本 >= 1.10.0

### 記憶無法儲存

1. 確認瀏覽器支援 IndexedDB
2. 檢查是否有足夠的儲存空間
3. 嘗試清除瀏覽器快取

### UI 無法顯示

1. 確認插件已啟用
2. 檢查是否有 CSS 衝突
3. 嘗試重新整理頁面

## 檔案清單

```
memory3d/
├── manifest.json              # 插件清單
├── index.js                   # 主入口
├── extension.js               # SillyTavern 擴展入口
├── memory-pool.js             # 記憶池
├── sensory-extractor.js       # 五感提取器
├── spatiotemporal-tagger.js   # 時空標註器
├── emotion-tagger.js          # 情緒標記器
├── decay-engine.js            # 遺忘曲線引擎
├── sleep-engine.js            # 睡眠週期引擎
├── memory-ui.js               # UI 組件
├── README.md                  # 說明文件
└── INSTALL.md                 # 安裝指南
```

## 相容性

- SillyTavern >= 1.10.0
- Chrome / Edge / Firefox / Safari
- 需要 IndexedDB 支援

## 更新日誌

### v1.0.0
- 初始版本
- 實現三維記憶架構
- 支援五感提取、時空標註、情緒標記
- 實現遺忘曲線與睡眠週期
- 提供 UI 介面
