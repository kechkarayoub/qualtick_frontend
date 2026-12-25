/* eslint-disable no-restricted-globals */
/* eslint-env serviceworker */
/* global importScripts, firebase, firebaseConfig */

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const firebaseConfig = __FIREBASE_CONFIG__;

firebase.initializeApp(firebaseConfig);

const firebaseMessaging = firebase.messaging();

firebaseMessaging.onBackgroundMessage((payload) => {
  const { title = 'Qualitick', body = '' } = payload.notification || {};
  self.registration.showNotification(title, {
    body,
    icon: '/logo192.png',
    data: payload.data,
  });
});
