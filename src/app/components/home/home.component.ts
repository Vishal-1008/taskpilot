import { Component } from '@angular/core';
import { LucideArrowRight, LucideArrowUpRight, LucideSparkles } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-home',
    imports: [LucideArrowRight, LucideArrowUpRight, LucideSparkles],
    templateUrl: './home.component.html'
})
export class HomeComponent {
  constructor(private authService: AuthService) {}

  currentYear: number = new Date().getFullYear();

  signInWithGoogle() {
    this.authService.loginWithGoogle();
  }
}
