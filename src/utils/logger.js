const fs = require('fs');
const path = require('path');

const LOGS_DIR = path.join(__dirname, '..', '..', 'logs');

if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

const COLORS = {
  error: '\x1b[31m',
  warn:  '\x1b[33m',
  info:  '\x1b[36m',
  debug: '\x1b[90m',
  reset: '\x1b[0m',
};

function getDailyLogPath() {
  const date = new Date().toISOString().slice(0, 10);
  return path.join(LOGS_DIR, `${date}.log`);
}

function writeToFile(filePath, line) {
  try {
    fs.appendFileSync(filePath, line + '\n', 'utf8');
  } catch (err) {
    console.error(`[LOGGER] Falha ao gravar log em arquivo: ${err.message}`);
  }
}

function formatLine(level, layer, message, meta) {
  const ts = new Date().toISOString();
  const metaStr = meta !== undefined ? ` | ${JSON.stringify(meta)}` : '';
  return `[${ts}] [${level.toUpperCase().padEnd(5)}] [${layer}] ${message}${metaStr}`;
}

function log(level, layer, message, meta) {
  const plain = formatLine(level, layer, message, meta);
  const colored = `${COLORS[level] || ''}${plain}${COLORS.reset}`;

  if (level === 'error') {
    console.error(colored);
    writeToFile(path.join(LOGS_DIR, 'error.log'), plain);
  } else if (level === 'warn') {
    console.warn(colored);
  } else {
    console.log(colored);
  }

  writeToFile(getDailyLogPath(), plain);
}

const logger = {
  error: (layer, message, meta) => log('error', layer, message, meta),
  warn:  (layer, message, meta) => log('warn',  layer, message, meta),
  info:  (layer, message, meta) => log('info',  layer, message, meta),
  debug: (layer, message, meta) => log('debug', layer, message, meta),
};

module.exports = logger;
