/**
 * scripts/generate-sw.js
 *
 * Injects Firebase config env vars into public/firebase-messaging-sw.js
 * before the dev server starts or before a production build.
 *
 * Called automatically via the prestart / prebuild npm lifecycle hooks.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ENV_FILE = path.join(ROOT, '.env');
const TEMPLATE = path.join(__dirname, 'firebase-messaging-sw.template.js');
const OUTPUT = path.join(ROOT, 'public', 'firebase-messaging-sw.js');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const values = {};
  fs.readFileSync(filePath, 'utf8').split(/\r?\n/).forEach(line => {
    const match = line.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*)\s*$/);
    if (!match) return;
    values[match[1]] = match[2].replace(/^['"]|['"]$/g, '').trim();
  });
  return values;
}

const env = { ...loadEnvFile(ENV_FILE), ...process.env };

const firebaseConfig = {
  apiKey: env.REACT_APP_FIREBASE_WEB_API_KEY || '',
  authDomain: env.REACT_APP_FIREBASE_WEB_AUTH_DOMAIN || '',
  projectId: env.REACT_APP_FIREBASE_WEB_PROJECT_ID || '',
  storageBucket: env.REACT_APP_FIREBASE_WEB_STORAGE_BUCKET || '',
  messagingSenderId: env.REACT_APP_FIREBASE_WEB_MESSAGING_SENDER_ID || '',
  appId: env.REACT_APP_FIREBASE_WEB_APP_ID || '',
};

const requiredKeys = ['apiKey', 'authDomain', 'projectId', 'messagingSenderId', 'appId'];
const missingKeys = requiredKeys.filter(key => !firebaseConfig[key]);

if (missingKeys.length > 0) {
  console.warn(`[generate-sw] Missing Firebase service-worker configuration: ${missingKeys.join(', ')}`);
}

let content = fs.readFileSync(TEMPLATE, 'utf8');
content = content.replace('__FIREBASE_CONFIG__', JSON.stringify(firebaseConfig));
fs.writeFileSync(OUTPUT, content, 'utf8');

console.log('[generate-sw] firebase-messaging-sw.js generated from environment values.');
