import { Component, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideLogIn, LucideLogOut, LucideMenu, LucideX, LucideUser } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
    selector: 'app-nav',
    imports: [RouterLink, RouterLinkActive, LucideLogIn, LucideLogOut, LucideMenu, LucideX, LucideUser, ConfirmDialogComponent],
    templateUrl: './nav.component.html',
    // A click anywhere else, or Escape, hides the email again
    host: { '(document:click)': 'hideEmail()', '(document:keydown.escape)': 'hideEmail()' }
})
export class NavComponent {
  isMobileNav: boolean = false;
  showMobileFeedbackForm: boolean = false;
  isLoggingOut: boolean = false;
  isEmailShown: boolean = false; // the tooltip under the name, opened by a click or tap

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

  // Keep this a method: 'isEmailShown = false' in host gives false, and Angular then cancels every click on the page
  hideEmail() {
    this.isEmailShown = false;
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
