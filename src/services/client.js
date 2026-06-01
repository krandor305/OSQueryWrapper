async function runCommand(command) {
  try {
    const result = await window.electronAPI.runCommand(command);
    return result;
  } catch (error) {
    console.error('Error running command:', error);
    throw error;
  }
}

async function stopCommand() {
  try {
    const result = await window.electronAPI.stopCommand();
    return result;
  } catch (error) {
    console.error('Error stopping command:', error);
    throw error;
  }
}

module.exports = {
  runCommand,
  stopCommand
};
