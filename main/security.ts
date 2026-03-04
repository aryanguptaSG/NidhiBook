import { BrowserWindow, session } from 'electron';

export function setupSecurity(window: BrowserWindow) {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
        callback({
            responseHeaders: {
                ...details.responseHeaders,
                'Content-Security-Policy': ["default-src 'self' 'unsafe-inline' data: http://localhost:4578 ws://localhost:5173 https://*.firebaseio.com https://*.googleapis.com"],
            },
        });
    });

    window.webContents.setWindowOpenHandler(() => {
        return { action: 'deny' }; // Prevent opening new windows
    });
}
