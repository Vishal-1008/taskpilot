import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe, DecimalPipe, SlicePipe, registerLocaleData } from '@angular/common';
import localeIn from '@angular/common/locales/en-IN';
import { FormsModule } from '@angular/forms';
import { AutoResizeDirective } from '../../directives/auto-resize.directive';
import { ExpenseSyncService } from '../../services/expense-sync.service';
import { NoticeService } from '../../services/notice.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { ListActionsComponent } from '../list-actions/list-actions.component';
import { ExpenseListView, ExpenseRow } from '../create-new-todo/expense.model';

registerLocaleData(localeIn);

@Component({
    selector: 'app-expense-list',
    imports: [DatePipe, DecimalPipe, SlicePipe, FormsModule, AutoResizeDirective, ConfirmDialogComponent, ListActionsComponent],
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

  addExpense(text: string, amount: string) {
    const expense = text.trim();
    if (!expense) {
      this.notices.error('Cannot create item without text or amount. Please enter all fields and try again.');
      return;
    }

    this.list.expenses.unshift({
      expense: expense.charAt(0).toUpperCase() + expense.slice(1),
      expenseAmount: amount,
      date: Date.now(),
      done: false,
      isUpdate: false,
      getConfirmation: false,
    });
    this.save();
  }

  saveExpense(expense: ExpenseRow) {
    expense.isUpdate = false;
    this.save();
  }

  setDone(expense: ExpenseRow, done: boolean) {
    expense.done = done;
    this.save();
  }

  deleteExpense(index: number) {
    const [deleted] = this.list.expenses.splice(index, 1);
    this.notices.success(`${deleted.expense} has been deleted successfully from ${this.list.title} list!`);
    this.save();
  }

  deleteList() {
    this.notices.success(`${this.list.title} has been deleted successfully!`);
    this.expenseSync.deleteExpenseList(this.list.id!);
  }

  setMaxExpense(amount: string) {
    if (!amount || !(Number(amount) >= 0)) {
      this.notices.error('Max. expense amount cannot be empty or negative.', 3000);
      return;
    }
    this.saveMaxExpense(Number(amount), true);
    this.notices.success('Max. expense amount set successfully!', 3000);
  }

  resetMaxExpense() {
    this.saveMaxExpense('Set max. amount', false);
    this.notices.success(`Max. expense amount reset successfully for ${this.list.title}!`, 3000);
  }

  private saveMaxExpense(maxExpenseAmount: number | string, maxExpenseEditable: boolean) {
    this.list.maxExpenseAmount = maxExpenseAmount;
    this.list.maxExpenseEditable = maxExpenseEditable;
    this.expenseSync.updateExpenseList(this.list.id!, { maxExpenseAmount, maxExpenseEditable });
  }

  private sum(expenses: ExpenseRow[]) {
    return expenses.reduce((sum, e) => sum + Number(e.expenseAmount || 0), 0);
  }

  private save() {
    const expenses = this.list.expenses.map(({ isUpdate, getConfirmation, ...expense }) => expense);
    this.expenseSync.updateExpenseList(this.list.id!, { expenses });
  }
}
