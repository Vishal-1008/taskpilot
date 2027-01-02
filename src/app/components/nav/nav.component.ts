import { Component, ElementRef, ViewChild, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideLogIn, LucideLogOut, LucideMenu, LucideMessageCircleMore, LucideX, LucideUser } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { FeedbackComponent } from '../feedback/feedback.component';

@Component({
    selector: 'app-nav',
    imports: [RouterLink, RouterLinkActive, LucideLogIn, LucideLogOut, LucideMenu, LucideMessageCircleMore, LucideX, LucideUser, ConfirmDialogComponent, FeedbackComponent],
    templateUrl: './nav.component.html',
    // A click anywhere else, or Escape, hides the email and the mobile menu again
    host: {
      '(document:click)': 'hideEmail()',
      '(document:pointerdown)': 'closeMenuOutside($event)',
      '(document:keydown.escape)': 'hideEmail(); closeMenuWithKey()',
    }
})
export class NavComponent {
  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('mobileMenu') private mobileMenu!: ElementRef<HTMLElement>;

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

  /** The menu button is left out, because it closes the menu itself */
  closeMenuOutside(event: Event) {
    const inside = [this.menuButton, this.mobileMenu].some(part => part?.nativeElement.contains(event.target as Node));
    if (!inside) this.isMobileNav = false;
  }

  /** Puts the keyboard focus back on the menu button, as the focused link goes away */
  closeMenuWithKey() {
    if (!this.isMobileNav) return;
    this.isMobileNav = false;
    this.menuButton?.nativeElement.focus();
  }

    openMobileFeedbackForm() {
    this.openMobileNav()
    this.showMobileFeedbackForm = false; // reset first

    setTimeout(() => {
      this.showMobileFeedbackForm = true; // then reopen
    });
  }
}
