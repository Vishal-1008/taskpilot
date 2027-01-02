import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fakeServices } from '../../../testing/fake-services';

import { NavComponent } from './nav.component';

describe('NavComponent', () => {
  let component: NavComponent;
  let fixture: ComponentFixture<NavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavComponent],
      providers: [provideRouter([]), provideHttpClient(), fakeServices]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(NavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the email when the name is clicked, until the next click', () => {
    const names = [...fixture.nativeElement.querySelectorAll('button')].filter(button => button.textContent.includes('Hi, '));
    expect(names.length).toBe(2); // desktop and mobile

    for (const name of names) {
      name.click();
      expect(component.isEmailShown).toBeTrue();
      name.click();
      expect(component.isEmailShown).toBeFalse();

      name.click();
      document.body.click();
      expect(component.isEmailShown).toBeFalse();
    }
  });

  it('closes the mobile menu on a press outside and on Escape, but not inside', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-controls="mobile-menu"]');
    const press = (element: Element) => element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    button.click();
    press(fixture.nativeElement.querySelector('#mobile-menu a'));
    expect(component.isMobileNav).toBeTrue();
    press(document.body);
    expect(component.isMobileNav).toBeFalse();

    button.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.isMobileNav).toBeFalse();

    // The button itself still opens and closes it
    for (const open of [true, false]) {
      press(button);
      button.click();
      expect(component.isMobileNav).toBe(open);
    }
  });

  it('opens the feedback popup from the mobile menu, also a second time', async () => {
    const el: HTMLElement = fixture.nativeElement;
    const popup = () => el.querySelector('[role="dialog"][aria-label="Feedback"]');
    const feedback = [...el.querySelectorAll<HTMLButtonElement>('#mobile-menu button')].find(button => button.textContent!.includes('Feedback'))!;

    for (let time = 1; time <= 2; time++) {
      el.querySelector<HTMLButtonElement>('[aria-controls="mobile-menu"]')!.click();
      feedback.click();
      fixture.detectChanges();
      expect(component.isMobileNav).toBeFalse();
      await new Promise(resolve => setTimeout(resolve)); // it opens a moment later
      fixture.detectChanges();
      expect(popup()).not.toBeNull();

      popup()!.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(popup()).toBeNull();
    }
  });

  it('does not block clicks on the rest of the page', () => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    document.body.append(checkbox);

    checkbox.click();
    expect(checkbox.checked).toBeTrue();
    checkbox.remove();
  });
});
