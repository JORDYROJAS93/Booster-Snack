import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC8Z0QReKGYLMrLLzhoiLqzi_3IWA9aPQw",
  authDomain: "booster--snack.firebaseapp.com",
  projectId: "booster--snack",
  storageBucket: "booster--snack.firebasestorage.app",
  messagingSenderId: "142687036189",
  appId: "1:142687036189:web:2e888181a4e98e4a16b7f4",
  measurementId: "G-D27P3418JK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);


export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes)
  ]
};