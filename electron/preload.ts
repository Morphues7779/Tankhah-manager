
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  saveData: (data: string) => ipcRenderer.invoke('db:save', data),
  loadData: () => ipcRenderer.invoke('db:load'),
  selectFolder: () => ipcRenderer.invoke('dialog:select-folder'),
  backupData: (data: string, defaultPath: string) => ipcRenderer.invoke('db:backup', data, defaultPath),
  createAutoBackup: (data: string, folderPath: string) => ipcRenderer.invoke('db:auto-backup', data, folderPath),
  restoreData: () => ipcRenderer.invoke('db:restore'),
  closeApp: (force?: boolean) => ipcRenderer.send('app:close', force),
  onCloseRequested: (callback: () => void) => {
    const subscription = (_event: any) => callback();
    ipcRenderer.on('app:request-close', subscription);
    return () => {
      ipcRenderer.removeListener('app:request-close', subscription);
    };
  }
});
