// React Web App Configuration
export interface Config {
  backendEndpoint: string;
  wsEndpoint: string;
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    vapidKey: string;
  };
  app: {
    name: string;
    version: string;
  };
}

const backendEndpoint = process.env.REACT_APP_BACKEND_ENDPOINT || 'http://localhost:8080';
const wsProtocol = backendEndpoint.startsWith('https://') ||
  (typeof window !== 'undefined' && window.location.protocol === 'https:')
  ? 'wss'
  : 'ws';

const config: Config = {
  backendEndpoint,
  wsEndpoint: process.env.REACT_APP_WS_BACKEND_HOST && process.env.REACT_APP_WS_BACKEND_PORT
    ? `${wsProtocol}://${process.env.REACT_APP_WS_BACKEND_HOST}:${process.env.REACT_APP_WS_BACKEND_PORT}`
    : `${wsProtocol}://localhost:9000`,
  firebase: {
    apiKey: process.env.REACT_APP_FIREBASE_WEB_API_KEY || '',
    authDomain: process.env.REACT_APP_FIREBASE_WEB_AUTH_DOMAIN || '',
    projectId: process.env.REACT_APP_FIREBASE_WEB_PROJECT_ID || '',
    storageBucket: process.env.REACT_APP_FIREBASE_WEB_STORAGE_BUCKET || '',
    messagingSenderId: process.env.REACT_APP_FIREBASE_WEB_MESSAGING_SENDER_ID || '',
    appId: process.env.REACT_APP_FIREBASE_WEB_APP_ID || '',
    vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY || '',
  },
  app: {
    name: process.env.REACT_APP_NAME || 'Qualitick',
    version: process.env.REACT_APP_VERSION || '1.0.0',
  },
};

export default config;
