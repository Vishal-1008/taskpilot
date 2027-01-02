import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe, DecimalPipe, SlicePipe, registerLocaleData } from '@angular/common';
import localeIn from '@angular/common/locales/en-IN';
import { FormsModule } from '@angular/forms';
import { LucideCheck, LucidePencil, LucidePlus, LucideSave, LucideX } from '@lucide/angular';
import { AutoResizeDirective } from '../../directives/auto-resize.directive';
import { ExpenseSyncService } from '../../services/expense-sync.service';
import { NoticeService } from '../../services/notice.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { ListActionsComponent } from '../list-actions/list-actions.component';
import { RowMenuComponent } from '../row-menu/row-menu.component';
import { ExpenseListView, ExpenseRow } from '../create-new-todo/expense.model';

registerLocaleData(localeIn);

@Component({
    selector: 'app-expense-list',
    imports: [
        DatePipe,
        DecimalPipe,
        SlicePipe,
        FormsModule,
        AutoResizeDirective,
        ConfirmDialogComponent,
        ListActionsComponent,
        RowMenuComponent,
        LucideCheck,
        LucidePencil,
        LucidePlus,
        LucideSave,
        LucideX,
    ],
    templateUrl: './expense-list.component.html',
    host: { class: 'block' }
})
export class ExpenseListComponent {
  private expenseSync = inject(ExpenseSyncService);
  private notices = inject(NoticeService);

  @Input({ required: true }) list!: ExpenseListView;
  @Input() first = false;
  @Input() last = false;
  @Output() moveUp = new EventEmitter<void>();
  @Output() moveDown = new EventEmitter<void>();

  /** Asking before the max. amount is removed */
  confirmingReset = false;

  /** Only one expense can be edited at a time */
  get disableOtherEdit() {
    return this.list.expenses.some(expense => expense.isUpdate);
  }

  /** Expenses ticked as done are savings */
  get totalExpense() {
    return this.sum(this.list.expenses.filter(e => !e.done));
  }

  get totalSaving() {
    return this.sum(this.list.expenses.filter(e => e.done));
  }

  get isOverLimit() {
    // Without a limit this is text ("Set max. amount"), so the comparison is false
    return this.totalExpense > Number(this.list.maxExpenseAmount);
  }

  /** Adds the expense typed in the fields. They are only cleared once it's added. */
  addExpense(text: HTMLInputElement, amount: HTMLInputElement) {
    const expense = text.value.trim();
    if (!expense || !amount.value) {
      this.notices.error('Please fill in all required fields.');
      return;
    }

    this.list.expenses.unshift({
      expense: expense.charAt(0).toUpperCase() + expense.slice(1),
      expenseAmount: amount.value,
      date: Date.now(),
      done: false,
      isUpdate: false,
      getConfirmation: false,
    });
    this.save();
    text.value = '';
    amount.value = '';
  }

  saveExpense(expense: ExpenseRow) {
    // An emptied number field gives null; 0 is a valid amount
    if (expense.expenseAmount === null || expense.expenseAmount === '' || Number(expense.expenseAmount) < 0) {
      this.notices.error('Expense amount cannot be empty or negative.');
      return;
    } else if(!expense.expense || !expense.expense.trim()) {
      this.notices.error('Expense name cannot be empty.');
      return;
    }
    expense.isUpdate = false;
    this.save();
  }

  setDone(expense: ExpenseRow, done: boolean) {
    expense.done = done;
    this.save();
  }

  deleteExpense(index: number) {
    const [deleted] = this.list.expenses.splice(index, 1);
    this.notices.success(`Item has been deleted successfully.`);
    this.save();
  }

  deleteList() {
    this.notices.success(`${this.list.title} has been deleted successfully!`);
    this.expenseSync.deleteExpenseList(this.list.id!);
  }

  setMaxExpense(amount: string) {
    if (!amount || !(Number(amount) >= 0)) {
      this.notices.error('Max. expense amount cannot be empty or negative.');
      return;
    }
    this.saveMaxExpense(this.trimAmount(amount), true);
    this.notices.success('Max. expense amount set successfully!');
  }

  resetMaxExpense() {
    this.confirmingReset = false;
    this.saveMaxExpense('Set max. amount', false);
    this.notices.success(`Max. amount removed from ${this.list.title}.`);
  }

  private saveMaxExpense(maxExpenseAmount: number | string, maxExpenseEditable: boolean) {
    this.list.maxExpenseAmount = maxExpenseAmount;
    this.list.maxExpenseEditable = maxExpenseEditable;
    this.expenseSync.updateExpenseList(this.list.id!, { maxExpenseAmount, maxExpenseEditable });
  }

  /** Cuts an amount to 2 decimals without rounding it up: 10.999 becomes 10.99 */
  trimAmount(amount: number | string) {
    // toFixed first, because 4.35 * 100 is 434.99999999999994 in JavaScript
    return Math.trunc(Number((Number(amount) * 100).toFixed(4))) / 100;
  }

  private sum(expenses: ExpenseRow[]) {
    return this.trimAmount(expenses.reduce((sum, e) => sum + this.trimAmount(e.expenseAmount || 0), 0));
  }

  private save() {
    const expenses = this.list.expenses.map(({ isUpdate, getConfirmation, ...expense }) => expense);
    this.expenseSync.updateExpenseList(this.list.id!, { expenses });
  }
}
