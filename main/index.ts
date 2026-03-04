import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupSecurity } from './security.js';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

let mainWindow: BrowserWindow | null = null;
let expressProcess: any = null;

const isDev = !app.isPackaged;
const DIST_ELECTRON = path.join(currentDir, '../');
const DIST = path.join(DIST_ELECTRON, '../dist');
// In dev, VITE_DEV_SERVER_URL is available
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;

function startExpressServer(): Promise<void> {
    return new Promise((resolve, reject) => {
        // In production, the backend might be bundled or executed via node
        // For now, we simulate starting an express server, wait 1 sec to mock db init
        console.log('Starting Express Server placeholder...');
        resolve();
    });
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
        await startExpressServer();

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
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('quit', () => {
    if (expressProcess) {
        expressProcess.kill();
    }
});
