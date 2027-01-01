import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let dialog: HTMLDialogElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    component.heading = 'Delete todo?';
    component.action = 'Delete';
    fixture.detectChanges();
    dialog = fixture.nativeElement.querySelector('dialog');
  });

  it('should open on its own, with its heading and action', () => {
    expect(dialog.open).toBeTrue();
    expect(dialog.ariaLabel).toBe('Delete todo?');
    expect(dialog.querySelector('h2')?.textContent).toBe('Delete todo?');
    expect([...dialog.querySelectorAll('button')].map(button => button.textContent?.trim())).toEqual(['', 'Cancel', 'Delete']);
  });

  it('should close, then confirm only once on a double click', async () => {
    let confirmed = 0;
    component.confirmed.subscribe(() => {
      expect(dialog.open).toBeFalse();
      confirmed++;
    });

    await Promise.all([component.finish(component.confirmed), component.finish(component.confirmed)]);

    expect(confirmed).toBe(1);
  });

  it('should cancel on Escape', async () => {
    const cancelled = new Promise<void>(resolve => component.cancelled.subscribe(resolve));

    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    await cancelled;

    expect(dialog.open).toBeFalse();
  });
});
