import { ComponentFixture, TestBed } from '@angular/core/testing';
import { fakeServices } from '../../../testing/fake-services';
import { ExpenseSyncService } from '../../services/expense-sync.service';
import { NoticeService } from '../../services/notice.service';
import { ExpenseListComponent } from './expense-list.component';

describe('ExpenseListComponent', () => {
  let component: ExpenseListComponent;
  let fixture: ComponentFixture<ExpenseListComponent>;
  let update: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseListComponent],
      providers: [fakeServices, NoticeService],
    }).compileComponents();

    update = spyOn(TestBed.inject(ExpenseSyncService), 'updateExpenseList').and.resolveTo();
    fixture = TestBed.createComponent(ExpenseListComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('list', {
      id: 'trip', order: 0, title: 'Trip', date: 0, isTitle: true, updatedAt: 0, totalExpense: 0,
      maxExpenseAmount: 500, maxExpenseEditable: true,
      expenses: [
        { expense: 'Cab', expenseAmount: '900', date: 0, done: false, isUpdate: false, getConfirmation: false },
        { expense: 'Refund', expenseAmount: '1200', date: 0, done: true, isUpdate: false, getConfirmation: false },
      ],
    });
    fixture.detectChanges();
  });

  const type = (text: string, amount: string) => {
    const el: HTMLElement = fixture.nativeElement;
    const inputs = [...el.querySelectorAll<HTMLInputElement>('input.field')];
    [inputs[0].value, inputs[1].value] = [text, amount];
    el.querySelector<HTMLButtonElement>('button.btn-light')!.click();
    return inputs.map(input => input.value);
  };

  it('adds up expenses and savings separately', () => {
    expect(component.totalExpense).toBe(900);
    expect(component.totalSaving).toBe(1200);
    expect(component.isOverLimit).toBeTrue();
  });

  it('adds an expense and clears the fields', () => {
    expect(type('lunch', '150')).toEqual(['', '']);
    expect(update.calls.mostRecent().args[1].expenses[0])
      .toEqual(jasmine.objectContaining({ expense: 'Lunch', expenseAmount: '150', done: false }));
  });

  it('shows paise instead of rounding them, in the row and in the total', () => {
    type('tea', '99.55');
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('₹99.55');
    expect(text).toContain('Expense: ₹999.55');
    expect(text).toContain('₹1,200'); // whole amounts stay without decimals
    expect(text).not.toContain('₹1,200.00');
  });

  it('cuts amounts to 2 decimals without rounding up', () => {
    expect(['10.999', '4.35', '99.5', 0].map(amount => component.trimAmount(amount))).toEqual([10.99, 4.35, 99.5, 0]);

    type('odd', '10.999');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('₹10.99');
    expect(component.totalExpense).toBe(910.99);

    component.setMaxExpense('500.999');
    expect(component.list.maxExpenseAmount).toBe(500.99);
  });

  it('accepts an amount of 0', () => {
    type('free lunch', '0');
    expect(update).toHaveBeenCalled();
  });

  it('does not add an expense without an amount, and keeps the typed text', () => {
    expect(type('lunch', '')).toEqual(['lunch', '']);
    expect(update).not.toHaveBeenCalled();
    expect(TestBed.inject(NoticeService).notice()?.success).toBeFalse();
  });

  it('does not save an edited expense whose amount was cleared', () => {
    const cab = component.list.expenses[0];
    cab.isUpdate = true;
    cab.expenseAmount = null!; // what an emptied number field gives
    component.saveExpense(cab);
    expect(update).not.toHaveBeenCalled();
    expect(cab.isUpdate).toBeTrue();
  });

  it('sets and removes the limit', () => {
    component.setMaxExpense('5000');
    expect(update).toHaveBeenCalledWith('trip', { maxExpenseAmount: 5000, maxExpenseEditable: true });
    expect(component.isOverLimit).toBeFalse();

    component.resetMaxExpense();
    expect(update).toHaveBeenCalledWith('trip', { maxExpenseAmount: 'Set max. amount', maxExpenseEditable: false });
  });

  it('asks before removing the limit', async () => {
    const el: HTMLElement = fixture.nativeElement;
    const answer = async (label: string) => {
      el.querySelector<HTMLButtonElement>('[title="remove max. expense"]')!.click();
      fixture.detectChanges();
      const dialog = el.querySelector('dialog')!;
      expect(dialog.ariaLabel).toBe('Remove max. amount?');
      expect(update).not.toHaveBeenCalled();
      const closed = new Promise(resolve => dialog.addEventListener('close', resolve)); // after the fade out
      [...dialog.querySelectorAll('button')].find(button => button.textContent === label)!.click();
      await closed;
      fixture.detectChanges();
      expect(el.querySelector('dialog')).toBeNull();
    };

    await answer('Cancel');
    expect(component.list.maxExpenseAmount).toBe(500);

    await answer('Remove');
    expect(update).toHaveBeenCalledOnceWith('trip', { maxExpenseAmount: 'Set max. amount', maxExpenseEditable: false });
  });

  it('allows editing one expense at a time, also after the edited expense is deleted', () => {
    // Opens the menu of the only row that isn't being edited
    const editButton = () => {
      const menus = fixture.nativeElement.querySelectorAll('[title="expense actions"]');
      expect(menus.length).toBe(1);
      menus[0].click();
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('[title="edit expense"]') as HTMLButtonElement;
    };

    component.list.expenses[0].isUpdate = true;
    fixture.componentRef.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(editButton().disabled).toBeTrue();
    document.body.click();
    fixture.detectChanges();

    component.deleteExpense(0);
    fixture.detectChanges();
    expect(editButton().disabled).toBeFalse();
  });
});
