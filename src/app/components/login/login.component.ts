import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private authService = inject(AuthService);

  signInWithGoogle() {
    this.authService.loginWithGoogle();
  }

  get getLoggedInUserData() {
    return this.authService.user()?.displayName;
  }
}