import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import fs from 'fs';
import os from 'os';

// CRITICAL: Setup logging at the ABSOLUTE TOP to catch early import crashes
let logPath: string;
try {
    const userData = app.getPath('userData');
    if (!fs.existsSync(userData)) fs.mkdirSync(userData, { recursive: true });
    logPath = path.join(userData, 'nidhibook-error.log');
} catch (e) {
    logPath = path.join(os.tmpdir(), 'nidhibook-error.log');
}

function logError(error: any) {
    const message = `[${new Date().toISOString()}] ${error.stack || error}\n`;
    try {
        fs.appendFileSync(logPath, message);
    } catch (e) {
        console.error('Failed to write to log file:', e);
    }
}

process.on('uncaughtException', (error) => {
    logError(error);
    process.exit(1);
});

process.on('unhandledRejection', (error) => {
    logError(error);
});

import { fileURLToPath } from 'url';
import { startBackend } from '../backend/index.js';
import { setupSecurity } from './security.js';

const currentDir = typeof __dirname !== 'undefined'
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;
let serverInstance: any = null;

const isDev = !app.isPackaged;
const DIST_ELECTRON = path.join(currentDir, '../');
const DIST = path.join(DIST_ELECTRON, '../dist');
// In dev, VITE_DEV_SERVER_URL is available
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;

async function startLocalBackend(): Promise<void> {
    try {
        serverInstance = await startBackend();
        console.log('[Main] Backend started successfully.');
    } catch (error) {
        console.error('[Main] Failed to start backend:', error);
        throw error;
    }
}

async function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        title: 'NidhiBook',
        webPreferences: {
            preload: path.join(currentDir, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            devTools: true,
        },
    });

    setupSecurity(mainWindow);

    try {
        await startLocalBackend();

        if (isDev) {
            mainWindow.webContents.openDevTools({ mode: 'detach' });
        }

        if (VITE_DEV_SERVER_URL) {
            mainWindow.loadURL(VITE_DEV_SERVER_URL);
        } else {
            mainWindow.loadFile(path.join(DIST, 'index.html'));
        }
    } catch (error) {
        console.error('Failed to start server:', error);
        app.quit();
    }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    app.quit();
});

app.on('quit', () => {
    if (serverInstance) {
        console.log('[Main] Closing backend server...');
        serverInstance.close();
    }
});
