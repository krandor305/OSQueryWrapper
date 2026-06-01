const { app, BrowserWindow, Menu, ipcMain, screen } = require('electron');
const path = require('path');
const { PowerShell } = require('node-powershell');

let mainWindow;
let currentPowerShell = null;

function createWindow() {
  // Get primary display dimensions
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
  
  // Use 90% of available screen size, with minimum dimensions
  const windowWidth = Math.max(800, Math.round(screenWidth * 0.9));
  const windowHeight = Math.max(600, Math.round(screenHeight * 0.9));
  
  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Center window on screen
  mainWindow.center();
  
  // Load from dist in production, from dev server in development
  const isDev = require('electron-is-dev');
  if (isDev) {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC handler for running PowerShell commands
ipcMain.handle('run-command', async (event, command) => {
  currentPowerShell = new PowerShell({
    executableOptions: {
      '-ExecutionPolicy': 'Bypass',
      '-NoProfile': true
    }
  });

  try {
    const result = await currentPowerShell.invoke(command);
    return result.raw;
  } catch (error) {
    throw new Error(error.message);
  } finally {
    await currentPowerShell.dispose();
    currentPowerShell = null;
  }
});

// IPC handler to stop/cancel the current PowerShell command
ipcMain.handle('stop-command', async () => {
  if (currentPowerShell) {
    try {
      await currentPowerShell.dispose();
      currentPowerShell = null;
      return { success: true, message: 'Command stopped' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
  return { success: false, message: 'No command running' };
});

app.whenReady().then(createWindow);
Menu.setApplicationMenu(null);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});
