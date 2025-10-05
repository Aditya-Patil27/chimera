import { app, BrowserWindow } from 'electron';
import path from 'path';

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      // In a real app, ensure contextIsolation is true and use a preload script
      // for secure communication between main and renderer processes.
    },
  });

  // Load the React app. In development, this would point to the dev server.
  mainWindow.loadURL('http://localhost:3000'); 

  // Open DevTools.
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});