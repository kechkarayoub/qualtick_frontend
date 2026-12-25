/* eslint-disable no-restricted-globals */
/* eslint-env serviceworker */
/* global importScripts, firebase, firebaseConfig */

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const firebaseConfig = {"apiKey":"AIzaSyBdBoAMDQQMiLhleC0wfxcyVZlGXl2lkdo","authDomain":"qualitick-c8362.firebaseapp.com","projectId":"qualitick-c8362","storageBucket":"qualitick-c8362.firebasestorage.app","messagingSenderId":"853078511557","appId":"1:853078511557:web:98b05a81d5c345b6a585ac"};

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
