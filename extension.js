/**
 * Memory3D - SillyTavern Extension Entry
 * 
 * 這是 SillyTavern 擴展的入口文件
 * 將此文件放入 SillyTavern 的 public/scripts/extensions/third-party/memory3d/ 目錄
 */

import memory3d from './index.js';

const extensionName = 'memory3d';
const extensionVersion = '1.0.0';

let isEnabled = false;

async function loadSettings() {
    const savedSettings = localStorage.getItem('memory3d_settings');
    if (savedSettings) {
        return JSON.parse(savedSettings);
    }
    return null;
}

async function saveSettings(settings) {
    localStorage.setItem('memory3d_settings', JSON.stringify(settings));
}

async function initExtension() {
    console.log(`[Memory3D] 初始化擴展 v${extensionVersion}`);
    
    const settings = await loadSettings();
    if (settings) {
        await memory3d.saveSettings(settings);
    }
    
    await memory3d.init();
    
    isEnabled = true;
    
    console.log('[Memory3D] 擴展初始化完成');
}

function onMessageReceived(message) {
    if (!isEnabled) return;
    
    const context = {
        role: message.is_user ? 'user' : 'assistant',
        characterId: message.avatar,
        chatId: message.chat_id
    };
    
    memory3d.processMessage(message.mes, context);
}

async function onGenerateRequest(request) {
    if (!isEnabled) return;
    
    try {
        const characterId = request.avatar;
        const chatId = request.chat_id;
        
        const memoryContext = await memory3d.getContextForChat(characterId, chatId);
        
        if (memoryContext) {
            request.prompt = memoryContext + '\n\n' + request.prompt;
        }
    } catch (error) {
        console.error('[Memory3D] 處理請求失敗:', error);
    }
}

function onChatChanged(chatId) {
    console.log(`[Memory3D] 聊天切換: ${chatId}`);
}

function onCharacterDeleted(characterId) {
    console.log(`[Memory3D] 角色刪除: ${characterId}`);
}

function onChatDeleted(chatId) {
    console.log(`[Memory3D] 聊天刪除: ${chatId}`);
}

function showMemoryPanel() {
    const ui = memory3d.getUI();
    const container = ui.createContainer();
    
    const existingPanel = document.getElementById('memory3d-panel');
    if (existingPanel) {
        existingPanel.remove();
        return;
    }
    
    const panel = document.createElement('div');
    panel.id = 'memory3d-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50px;
        right: 20px;
        width: 400px;
        max-height: 80vh;
        background: #1e1e1e;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        z-index: 10000;
        overflow-y: auto;
    `;
    
    panel.appendChild(container);
    document.body.appendChild(panel);
    
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: #333;
        border: none;
        color: #fff;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 16px;
    `;
    closeBtn.onclick = () => panel.remove();
    panel.appendChild(closeBtn);
}

function addMemoryButton() {
    const existingBtn = document.getElementById('memory3d-btn');
    if (existingBtn) return;
    
    const btn = document.createElement('div');
    btn.id = 'memory3d-btn';
    btn.innerHTML = '🧠';
    btn.title = 'Memory3D 記憶系統';
    btn.style.cssText = `
        cursor: pointer;
        font-size: 24px;
        padding: 5px;
        margin-left: 10px;
    `;
    btn.onclick = showMemoryPanel;
    
    const sendButton = document.getElementById('send_but');
    if (sendButton && sendButton.parentElement) {
        sendButton.parentElement.insertBefore(btn, sendButton.nextSibling);
    }
}

function removeMemoryButton() {
    const btn = document.getElementById('memory3d-btn');
    if (btn) btn.remove();
}

const extension = {
    name: extensionName,
    version: extensionVersion,
    
    init: initExtension,
    
    onMessageReceived,
    onGenerateRequest,
    onChatChanged,
    onCharacterDeleted,
    onChatDeleted,
    
    enable: () => {
        isEnabled = true;
        addMemoryButton();
        console.log('[Memory3D] 已啟用');
    },
    
    disable: () => {
        isEnabled = false;
        removeMemoryButton();
        console.log('[Memory3D] 已停用');
    },
    
    getSettings: async () => {
        return loadSettings();
    },
    
    saveSettings: async (settings) => {
        await saveSettings(settings);
        await memory3d.saveSettings(settings);
    },
    
    exportMemories: async (format = 'json') => {
        return memory3d.exportMemories(format);
    },
    
    importMemories: async (data, format = 'json') => {
        return memory3d.importMemories(data, format);
    },
    
    clearMemories: async () => {
        await memory3d.clearMemories();
    },
    
    getStats: () => {
        return memory3d.getStats();
    }
};

export default extension;
