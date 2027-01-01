import { Component, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LucideArrowUpRight, LucideCircleCheckBig, LucideTriangleExclamationPoint, LucideX } from '@lucide/angular';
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
    imports: [
        DatePickerComponent,
        ExpenseListComponent,
        FeedbackComponent,
        RecentComponent,
        TodoListComponent,
        LucideArrowUpRight,
        LucideCircleCheckBig,
        LucideTriangleExclamationPoint,
        LucideX,
    ],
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
  isOnline = globalThis.navigator?.onLine !== false;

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
    const lists = isTodo ? this.todoLists() : this.expenseLists();

    if (!title) {
      this.notices.error('Cannot create list without title. Enter list title and try again.');
      return;
    }
    if (lists.length >= MAX_LISTS) {
      this.notices.error(`Cannot create more than ${MAX_LISTS} ${this.listType} lists at an instance! Please delete some lists and try again.`);
      return;
    }

    const list = {
      title: title.charAt(0).toUpperCase() + title.slice(1),
      date: date.getTime(),
      isTitle: true,
      // After the last list. Counting the lists isn't enough once one has been deleted
      order: Math.max(-1, ...lists.map(l => l.order)) + 1,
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

  /** Moves a todo list up (-1) or down (+1) */
  moveTodoList(index: number, step: -1 | 1) {
    for (const { id, order } of this.positionsAfterMove(this.todoLists(), index, step)) {
      this.todoSync.updateTodoList(id!, { order });
    }
  }

  /** Moves an expense list up (-1) or down (+1) */
  moveExpenseList(index: number, step: -1 | 1) {
    for (const { id, order } of this.positionsAfterMove(this.expenseLists(), index, step)) {
      this.expenseSync.updateExpenseList(id!, { order });
    }
  }

  /**
   * The lists whose position changes when one is moved. Positions are numbered
   * again from 0, which also repairs lists saved with the same position.
   */
  private positionsAfterMove(lists: { id?: string; order: number }[], index: number, step: -1 | 1) {
    if (!lists[index] || !lists[index + step]) return [];

    const moved = [...lists];
    [moved[index], moved[index + step]] = [moved[index + step], moved[index]];
    return moved
      .map(({ id }, order) => ({ id, order }))
      .filter(({ order }, i) => moved[i].order !== order);
  }
}
