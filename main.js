const { app, BrowserWindow } = require("electron");
const path = require("path");
app.commandLine.appendSwitch("no-sandbox");
app.commandLine.appendSwitch("disable-gpu");
app.commandLine.appendSwitch("disable-software-rasterizer");
app.commandLine.appendSwitch("in-process-gpu");

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1200, height: 800,
    minWidth: 900, minHeight: 600,
    title: "回声编年史 - Echo Chronicles",
    webPreferences: { nodeIntegration: false, contextIsolation: true },
    backgroundColor: "#0a0a1a",
    show: true
  });
  win.loadFile(path.join(__dirname, "game", "index.html"));
  win.setMenuBarVisibility(false);
});
