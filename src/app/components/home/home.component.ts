import { Component } from '@angular/core';
import { LucideArrowRight, LucideArrowUpRight } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-home',
    imports: [LucideArrowRight, LucideArrowUpRight],
    templateUrl: './home.component.html'
})
export class HomeComponent {
  constructor(private authService: AuthService) {}

  currentYear: number = new Date().getFullYear();

  signInWithGoogle() {
    this.authService.loginWithGoogle();
  }
}
