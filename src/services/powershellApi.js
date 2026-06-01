function canUseElectronIpc() {
  return typeof window !== 'undefined' && typeof window.require === 'function';
}

export async function invokeAntivirusChannel(channel) {
  if (!canUseElectronIpc()) {
    return 'PowerShell output is available when running inside Electron.';
  }

  const { ipcRenderer } = window.require('electron');
  return ipcRenderer.invoke(channel);
}
