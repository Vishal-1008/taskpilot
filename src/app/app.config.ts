import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient } from '@angular/common/http';
import { providePrimeNG } from 'primeng/config';
import Lara from '@primeuix/themes/lara';
import { routes } from './app.routes';
import { provideFirebaseApp, initializeApp, getApp } from '@angular/fire/app';
import {
  provideFirestore, initializeFirestore, getFirestore,
  persistentLocalCache, persistentMultipleTabManager
} from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyAy4StPXn5x8eLi2o4tT_lDxQ1JCFVXL6o',
  authDomain: 'taskpilot-4a52d.firebaseapp.com',
  projectId: 'taskpilot-4a52d',
  storageBucket: 'taskpilot-4a52d.firebasestorage.app',
  messagingSenderId: '188120541190',
  appId: '1:188120541190:web:4de39ff2358588e511fb87',
  measurementId: 'G-5LFE6ZZHG6',
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: Lara,
        options: {
          darkModeSelector: '.app-dark',
          // Same layer order as styles.css: above Tailwind's reset, below its utilities
          cssLayer: { name: 'primeng', order: 'theme, base, primeng, components, utilities' },
        },
      },
    }),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth()),
    provideFirestore(() => {
      // The server has no offline storage and shares one Firestore between all requests
      if (typeof window === 'undefined') return getFirestore();

      return initializeFirestore(getApp(), {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    }),
  ],
};