
export interface IElectronAPI {
  saveData: (data: string) => Promise<boolean>;
  loadData: () => Promise<string | null>;
  selectFolder: () => Promise<string | null>;
  backupData: (data: string, defaultPath: string) => Promise<boolean>; // Manual Save As
  createAutoBackup: (data: string, folderPath: string) => Promise<boolean>; // Silent Auto Backup
  restoreData: () => Promise<string | null>;
  closeApp: (force?: boolean) => void;
  onCloseRequested: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
