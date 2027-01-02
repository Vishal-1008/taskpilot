import { Injectable, inject, signal } from '@angular/core';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private router = inject(Router);
  private auth = inject(Auth);
  user = signal<User | null>(null);

  constructor() {
    this.listenToAuthState();
  }

  loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({prompt: 'select_account'});

    return signInWithPopup(this.auth, provider)
      .then((result) => {
        this.router.navigate(['/add/expense']);
      })
      .catch((error) => {
        console.error(error.message);
      });
  }

  logout() {
    signOut(this.auth).then(() => {
      this.router.navigate(['']);
    });
  }

  private listenToAuthState() {
    onAuthStateChanged(this.auth, (user) => {
      this.user.set(user);
    });
  }
}