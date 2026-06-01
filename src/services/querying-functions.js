const { runCommand } = require('./client');

function escapeSingleQuotes(str) {
  // In PowerShell single quotes, only single quotes need escaping by doubling
  return str.replace(/'/g, "''");
}

function runOSQuery(query) {
  // Use single quotes in PowerShell to treat the path and query as literal strings
  // This avoids the need to escape most special characters
  const escapedQuery = escapeSingleQuotes(query);
  return runCommand(`& 'C:\\Program Files\\osquery\\osqueryi' --json '${escapedQuery}'`);
}

module.exports = {
  runOSQuery,
};