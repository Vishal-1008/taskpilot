import { Component, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePickerComponent } from '../date-picker/date-picker.component';
import { ExpenseListComponent } from '../expense-list/expense-list.component';
import { FeedbackComponent } from '../feedback/feedback.component';
import { RecentComponent } from '../recent/recent.component';
import { TodoListComponent } from '../todo-list/todo-list.component';
import { ExpenseSyncService } from '../../services/expense-sync.service';
import { LocalDataMigrationService } from '../../services/local-data-migration.service';
import { NoticeService } from '../../services/notice.service';
import { TodoSyncService } from '../../services/todo-sync.service';
import { ExpenseListView } from './expense.model';
import { TodoListView } from './todo.model';

const MAX_LISTS = 30;

/** The todo and expense page (/add/todo and /add/expense) */
@Component({
    selector: 'app-create-new-todo',
    imports: [DatePickerComponent, ExpenseListComponent, FeedbackComponent, RecentComponent, TodoListComponent],
    providers: [NoticeService],
    templateUrl: './create-new-todo.component.html',
    host: { '(window:online)': 'isOnline = true', '(window:offline)': 'isOnline = false' }
})
export class CreateNewTodoComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private todoSync = inject(TodoSyncService);
  private expenseSync = inject(ExpenseSyncService);
  private migration = inject(LocalDataMigrationService);
  readonly notices = inject(NoticeService);

  /** 'todo' or 'expense', from the address */
  listType = '';
  selDate?: Date;
  showMobileFeedbackForm = false;
  // Unknown while rendering on the server, so only an explicit "false" counts as offline
  isOnline = navigator.onLine !== false;

  readonly todoLists = computed<TodoListView[]>(() =>
    this.todoSync.todoLists().map(list => ({
      ...list,
      tasks: list.tasks.map(task => ({ ...task, isUpdate: false, getConfirmation: false })),
    })));

  readonly expenseLists = computed<ExpenseListView[]>(() =>
    this.expenseSync.expenseLists().map(list => ({
      ...list,
      expenses: list.expenses.map(expense => ({ ...expense, isUpdate: false, getConfirmation: false })),
    })));

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      this.listType = params.get('type')!;
    });
    this.migration.run();
  }

  openMobileFeedbackForm() {
    this.showMobileFeedbackForm = false; // reset first

    setTimeout(() => {
      this.showMobileFeedbackForm = true; // then reopen
    });
  }

  createList(text: string) {
    const isTodo = this.listType === 'todo';
    if (!isTodo && this.listType !== 'expense') return;

    const title = text.trim();
    const date = this.selDate ?? new Date();
    this.selDate = undefined;
    const order = isTodo ? this.todoLists().length : this.expenseLists().length;

    if (!title) {
      this.notices.error('Cannot create list without title. Enter list title and try again.');
      return;
    }
    if (order >= MAX_LISTS) {
      this.notices.error(`Cannot create more than ${MAX_LISTS} ${this.listType} lists at an instance! Please delete some lists and try again.`);
      return;
    }

    const list = {
      title: title.charAt(0).toUpperCase() + title.slice(1),
      date: date.getTime(),
      isTitle: true,
      order,
      updatedAt: Date.now(),
    };

    if (isTodo) {
      this.todoSync.addTodoList({
        ...list,
        tasks: [{ todo: 'your todo here!', pri: 'Medium', done: false }],
      });
    } else {
      this.expenseSync.addExpenseList({
        ...list,
        totalExpense: 0,
        maxExpenseAmount: 'Set max. amount',
        expenses: [{ expense: 'your expense here!', expenseAmount: '0', date: Date.now(), done: false }],
      });
    }
  }

  /** Moves a todo list up (-1) or down (+1) by swapping places with its neighbour */
  moveTodoList(index: number, step: -1 | 1) {
    const a = this.todoLists()[index];
    const b = this.todoLists()[index + step];
    if (!a || !b) return;
    this.todoSync.updateTodoList(a.id!, { order: b.order });
    this.todoSync.updateTodoList(b.id!, { order: a.order });
  }

  /** Moves an expense list up (-1) or down (+1) by swapping places with its neighbour */
  moveExpenseList(index: number, step: -1 | 1) {
    const a = this.expenseLists()[index];
    const b = this.expenseLists()[index + step];
    if (!a || !b) return;
    this.expenseSync.updateExpenseList(a.id!, { order: b.order });
    this.expenseSync.updateExpenseList(b.id!, { order: a.order });
  }
}
