
import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import fs from 'fs';

// Database Path Logic:
// If packaged (Production): Save next to the .exe file
// If development: Save in the project root
const dbPath = app.isPackaged
  ? path.join(path.dirname(app.getPath('exe')), 'database.json')
  : path.join(__dirname, '../database.json');

console.log('Database Path:', dbPath); // Log path for debugging

declare const require: any;
declare const __dirname: string;

let mainWindow: BrowserWindow | null = null;
let isQuitting = false; // Flag to check if we should really quit

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false, // Don't show immediately to prevent flickering
    webPreferences: {
      nodeIntegration: false, // Security best practice
      contextIsolation: true, // Security best practice
      preload: path.join(__dirname, 'preload.js'), // Load the preload script
    },
    autoHideMenuBar: true,
    // آیکون پنجره در حال اجرا (تسک‌بار و نوار بالا) از پوشه build خوانده می‌شود
    icon: path.join(__dirname, '../build/icon.png')
  });

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // FORCE FOCUS LOGIC:
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });

  // --- Intercept Close Event ---
  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault(); // Prevent closing
      mainWindow?.webContents.send('app:request-close'); // Ask renderer what to do
    }
    // Note: Old auto-backup logic removed from here. 
    // It is now handled by the frontend calling 'db:auto-backup' before forcing close.
  });
}

app.whenReady().then(() => {
  // --- IPC Handlers for Database ---

  // 1. Main Save
  ipcMain.handle('db:save', async (event, data) => {
    try {
      fs.writeFileSync(dbPath, data, 'utf-8');
      return true;
    } catch (error) {
      console.error('Failed to save data:', error);
      return false;
    }
  });

  // 2. Load
  ipcMain.handle('db:load', async () => {
    try {
      if (fs.existsSync(dbPath)) {
        return fs.readFileSync(dbPath, 'utf-8');
      }
      return null;
    } catch (error) {
      console.error('Failed to load data:', error);
      return null;
    }
  });

  // 3. Select Folder
  ipcMain.handle('dialog:select-folder', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win || undefined, {
      properties: ['openDirectory']
    });
    
    // FIX: Force focus back
    if (win) win.focus();
    
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    return result.filePaths[0];
  });

  // 4. Manual Backup
  ipcMain.handle('db:backup', async (event, data, defaultPath) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const defaultName = `PettyCash_Manual_Export_${new Date().toISOString().split('T')[0]}.json`;
    const targetPath = defaultPath ? path.join(defaultPath, defaultName) : defaultName;

    const result = await dialog.showSaveDialog(win || undefined, {
      title: 'ذخیره فایل پشتیبان (دستی)',
      defaultPath: targetPath,
      filters: [{ name: 'JSON Database', extensions: ['json'] }]
    });

    // FIX: Force focus back
    if (win) win.focus();

    if (result.canceled || !result.filePath) return false;

    try {
      fs.writeFileSync(result.filePath, data, 'utf-8');
      return true;
    } catch (e) {
      return false;
    }
  });

  // 5. Auto Backup
  ipcMain.handle('db:auto-backup', async (event, data, folderPath) => {
    try {
      if (!folderPath || !fs.existsSync(folderPath)) {
        return false;
      }
      
      const now = new Date();
      const timestamp = now.toISOString().replace(/T/, '_').replace(/:/g, '-').split('.')[0];
      const filename = `AutoBackup_OnClose_${timestamp}.json`;
      const fullPath = path.join(folderPath, filename);

      fs.writeFileSync(fullPath, data, 'utf-8');
      console.log('Auto backup created at:', fullPath);
      return true;
    } catch (e) {
      console.error('Auto backup failed:', e);
      return false;
    }
  });

  // 6. Restore
  ipcMain.handle('db:restore', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win || undefined, {
      title: 'انتخاب فایل پشتیبان برای جایگزینی',
      filters: [{ name: 'JSON Database', extensions: ['json'] }],
      properties: ['openFile']
    });

    // FIX: Force focus back to the window after dialog interaction
    if (win) win.focus();

    if (result.canceled || result.filePaths.length === 0) return null;

    try {
      return fs.readFileSync(result.filePaths[0], 'utf-8');
    } catch (e) {
      return null;
    }
  });

  // 7. App Close
  ipcMain.on('app:close', (event, force) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      if (force) {
        isQuitting = true;
      }
      win.close();
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if ((process as any).platform !== 'darwin') {
    app.quit();
  }
});
