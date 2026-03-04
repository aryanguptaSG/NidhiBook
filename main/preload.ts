import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),
    // Add selective IPCs here if ever needed, React mostly uses HTTP fetch to localhost:4578
});
