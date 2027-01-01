import { Component, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideLogIn, LucideLogOut, LucideMenu, LucideX } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
    selector: 'app-nav',
    imports: [RouterLink, RouterLinkActive, LucideLogIn, LucideLogOut, LucideMenu, LucideX, ConfirmDialogComponent],
    templateUrl: './nav.component.html'
})
export class NavComponent {
  isMobileNav: boolean = false;
  showMobileFeedbackForm: boolean = false;
  isLoggingOut: boolean = false;

  authService = inject(AuthService);

  get isUserLoggedIn() {
    return !!this.authService.user();
  }

  userName = computed(() => this.authService.user()?.displayName || 'User');
  email = computed(() => this.authService.user()?.email || 'your Google account');

  signInWithGoogle() {
    this.authService.loginWithGoogle();
  }

  logout() {
    this.isLoggingOut = false;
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
