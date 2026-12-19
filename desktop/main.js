// Desktop wrapper: opens the website from the bundled site/ folder, so the app works offline.
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const siteDir = () => (app.isPackaged ? path.join(process.resourcesPath, 'site') : path.join(__dirname, '..', 'site'));

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#03141a',
    title: 'Brain Hologram Lab',
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(siteDir(), 'index.html'), { hash: 'explore' });

  // Any outside link opens in the normal browser, never inside the app window.
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); }
  });
}

app.setAboutPanelOptions({ applicationName: 'Brain Hologram Lab', applicationVersion: app.getVersion(), credits: '3D engine: three.js (MIT). Fonts: Chakra Petch and IBM Plex Sans (SIL OFL).' });
app.whenReady().then(createWindow);
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
