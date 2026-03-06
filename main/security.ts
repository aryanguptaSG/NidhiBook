import { BrowserWindow, session } from 'electron';

export function setupSecurity(window: BrowserWindow) {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
        const responseHeaders = { ...details.responseHeaders };

        // Remove existing CSP to avoid conflicts
        Object.keys(responseHeaders).forEach(key => {
            if (key.toLowerCase() === 'content-security-policy') {
                delete responseHeaders[key];
            }
        });

        // Set our robust CSP
        responseHeaders['Content-Security-Policy'] = [
            "default-src 'self' 'unsafe-inline' data: * http://localhost:4578 ws://localhost:5173 https://*.firebaseio.com https://*.googleapis.com; img-src * data: blob: 'self';"
        ];

        callback({ responseHeaders });
    });

    window.webContents.setWindowOpenHandler(() => {
        return { action: 'deny' }; // Prevent opening new windows
    });
}
