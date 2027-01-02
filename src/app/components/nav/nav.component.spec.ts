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
      providers: [provideRouter([]), fakeServices]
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
    const names = [...fixture.nativeElement.querySelectorAll('button')].filter(button => button.textContent.includes('Hello'));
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

  it('does not block clicks on the rest of the page', () => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    document.body.append(checkbox);

    checkbox.click();
    expect(checkbox.checked).toBeTrue();
    checkbox.remove();
  });
});
