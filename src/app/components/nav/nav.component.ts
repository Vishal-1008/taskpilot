import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideLogIn, LucideLogOut, LucideMenu, LucideX } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-nav',
    imports: [RouterLink, RouterLinkActive, LucideLogIn, LucideLogOut, LucideMenu, LucideX],
    templateUrl: './nav.component.html'
})
export class NavComponent {
  isMobileNav: boolean = false;
  showMobileFeedbackForm: boolean = false;

  authService = inject(AuthService);

  get isUserLoggedIn() {
    return !!this.authService.user();
  }

  get getLoggedInUserData() {
    return this.authService.user()?.displayName || 'User';
  }

  signInWithGoogle() {
    this.authService.loginWithGoogle();
  }

  logout() {
    this.authService.logout();
  }

  openMobileNav() {
    this.isMobileNav = !this.isMobileNav; 
  }

    openMobileFeedbackForm() {
    this.openMobileNav()
    this.showMobileFeedbackForm = false; // reset first

    setTimeout(() => {
      this.showMobileFeedbackForm = true; // then reopen
    });
  }
}
