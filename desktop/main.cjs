'use strict';

const {app, BrowserWindow, Menu, net, protocol, session, shell, systemPreferences} = require('electron');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const scheme = 'soundsprout';
const host = 'app';
const origin = scheme + '://' + host;
const webRoot = path.resolve(__dirname, '..', 'dist');
const noticesUrl = origin + '/licenses/notices.txt';
const documentPolicy = [
  "default-src 'self'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "media-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'"
].join('; ');

app.setName('声芽英语');
protocol.registerSchemesAsPrivileged([{
  scheme,
  privileges: {standard:true, secure:true, supportFetchAPI:true, stream:true}
}]);

function isAppUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === scheme + ':' && url.host === host && !url.username && !url.password;
  } catch {
    return false;
  }
}

async function serveApp(request) {
  if (!isAppUrl(request.url) || !['GET','HEAD'].includes(request.method)) {
    return new Response(null, {status:404});
  }
  try {
    const url = new URL(request.url);
    const requested = decodeURIComponent(url.pathname);
    const file = path.resolve(webRoot, '.' + (requested === '/' ? '/index.html' : requested));
    const relative = path.relative(webRoot, file);
    if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      return new Response(null, {status:404});
    }
    const response = await net.fetch(pathToFileURL(file).href, {method:request.method});
    if (relative !== 'index.html') return response;
    const headers = new Headers(response.headers);
    headers.set('Content-Security-Policy', documentPolicy);
    return new Response(response.body, {status:response.status, headers});
  } catch {
    return new Response(null, {status:404});
  }
}

function configureMicrophone() {
  const appSession = session.defaultSession;
  appSession.setPermissionCheckHandler((contents, permission, requestingOrigin, details) =>
    Boolean(contents && isAppUrl(contents.getURL()) && isAppUrl(details.requestingUrl || requestingOrigin) &&
      details.isMainFrame && permission === 'media' && details.mediaType === 'audio')
  );
  appSession.setPermissionRequestHandler((contents, permission, respond, details) => {
    const microphone = contents && isAppUrl(contents.getURL()) && isAppUrl(details.requestingUrl) &&
      details.isMainFrame && permission === 'media' && details.mediaTypes?.length === 1 && details.mediaTypes[0] === 'audio';
    if (!microphone) return respond(false);
    if (process.platform === 'darwin') {
      systemPreferences.askForMediaAccess('microphone').then(respond, () => respond(false));
    } else {
      respond(true);
    }
  });
}

function configureNavigation(window, allowNotices) {
  window.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(event.url || url)) event.preventDefault();
  });
  window.webContents.setWindowOpenHandler(({url}) => {
    if (allowNotices && url === noticesUrl) {
      const notices = new BrowserWindow({
        width:720, height:600, parent:window, title:'素材与授权说明', autoHideMenuBar:true
      });
      configureNavigation(notices, false);
      notices.loadURL(noticesUrl);
    } else if (new URL(url).protocol === 'https:') {
      shell.openExternal(url).catch(() => {});
    }
    return {action:'deny'};
  });
}

function openApp() {
  const window = new BrowserWindow({
    width:1200, height:850, minWidth:400, minHeight:530, show:false,
    title:'声芽英语', backgroundColor:'#fafbf7', autoHideMenuBar:true,
    webPreferences:{contextIsolation:true, nodeIntegration:false, sandbox:true}
  });
  configureNavigation(window, true);
  window.once('ready-to-show', () => window.show());
  window.loadURL(origin + '/index.html');
}

app.whenReady().then(() => {
  protocol.handle(scheme, serveApp);
  configureMicrophone();
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      {role:'appMenu'}, {role:'editMenu'}, {role:'windowMenu'}
    ]));
  }
  openApp();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) openApp();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
