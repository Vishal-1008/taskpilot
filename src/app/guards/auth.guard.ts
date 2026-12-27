import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { onAuthStateChanged } from 'firebase/auth';

export const authGuard: CanActivateFn = () => {
  // The sign-in is stored in the browser, so the server can't know about it. Without this,
  // every reload is redirected to the home page. The browser runs this guard again.
  if (isPlatformServer(inject(PLATFORM_ID))) return true;

  const router = inject(Router);
  const auth = inject(Auth);

  return new Promise<boolean>((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        resolve(true);
      } else {
        router.navigate(['']);
        resolve(false);
      }
    });
  });
};
