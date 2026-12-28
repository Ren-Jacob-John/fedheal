const { app, BrowserWindow, Menu, shell, dialog } = require("electron");
const fs = require("fs"), path = require("path");
const { createServer } = require("./server");
const DEFAULTS = { server: "http://localhost:8000" };

if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  const cfg = path.join(app.getPath("userData"), "server.json");
  if (!fs.existsSync(cfg)) fs.writeFileSync(cfg, JSON.stringify(DEFAULTS, null, 2));
  let address;
  try {
    address = JSON.parse(fs.readFileSync(cfg, "utf8")).server;
    new URL(address);
  } catch {
    dialog.showErrorBox("FedHeal settings are invalid", `Fix or delete this file:\n${cfg}`);
    return app.quit();
  }
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "FedHeal", submenu: [
      { label: "Server settings (restart after saving)", click: () => shell.openPath(cfg) },
      { role: "reload" }, { role: "quit" },
    ] },
    { role: "editMenu" },
  ]));
  const server = createServer(path.join(__dirname, "ui"), address);
  server.listen(0, "127.0.0.1", () => {
    const win = new BrowserWindow({ width: 1280, height: 820, title: "FedHeal" });
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.loadURL(`http://localhost:${server.address().port}`);
  });
});
app.on("window-all-closed", () => app.quit());
