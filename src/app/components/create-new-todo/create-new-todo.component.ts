import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild, effect } from '@angular/core';
import { RecentComponent } from '../recent/recent.component';
import { FeedbackComponent } from '../feedback/feedback.component';
import { DatePickerComponent } from '../date-picker/date-picker.component';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { text } from 'node:stream/consumers';
import { ButtonDirective } from "primeng/button";
import { registerLocaleData } from '@angular/common';
import localeIn from '@angular/common/locales/en-IN';
import { AuthService } from '../../services/auth.service';
import { TodoSyncService } from '../../services/todo-sync.service';
import { ExpenseSyncService } from '../../services/expense-sync.service';
import { TodoListDoc, TodoItem as TodoItemDoc } from './todo.model';
import { ExpenseListDoc, ExpenseItem as ExpenseItemDoc } from './expense.model';

registerLocaleData(localeIn);

interface TodoItem {
  todo: string;
  pri: string;
  isUpdate: boolean;
  getConfirmation?: boolean;
  done:boolean;
}

interface TodoList {
  title: string;
  date: Date;
  isTitle: boolean;
  getConfirmation: boolean;
  tasks: TodoItem[];
}

interface expenseItem {
  expense: string;
  expenseAmount: string;
  isUpdate: boolean;
  getConfirmation?: boolean;
  date?: number;
  done:boolean;
}

interface ExpenseList {
  title: string;
  date: Date;
  isTitle: boolean;
  getConfirmation: boolean;
  totalExpense: number;
  maxExpenseAmount: any;
  maxExpenseEditable?: boolean;
  expenses: expenseItem[];
}

@Component({
  selector: 'app-create-new-todo',
  standalone: true,
  imports: [
    CommonModule,
    RecentComponent,
    FeedbackComponent,
    DatePickerComponent,
    FormsModule,
  ],
  templateUrl: './create-new-todo.component.html',
  styleUrls: ['./create-new-todo.component.css'],
})
export class CreateNewTodoComponent implements OnInit {
  selDate!: Date;
  errorStatus = false;
  errorMsg = '';
  todoMasterList: TodoList[] = [];
  expenseMasterList: ExpenseList[] = [];
  todoTitles: { title: string }[] = [];
  expenseTitles: { title: string }[] = [];
  listType: string = '';
  globalDate: Date = new Date();
  deleteSuccess: boolean = false;
  maxExpense: number = 0;
  maxExpenseEditable: boolean = true;
  showMobileFeedbackForm: boolean = false;
  private onlineHandler = () => this.isOnline = true;
  private offlineHandler = () => this.isOnline = false;

  @ViewChild('ta') ta!: ElementRef<HTMLTextAreaElement>;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private todoSync: TodoSyncService,
    private expenseSync: ExpenseSyncService
  ) {
    effect(() => {
      const lists = this.todoSync.todoLists();
      this.todoMasterList = lists.map(l => ({
        title: l.title,
        date: new Date(l.date),
        isTitle: l.isTitle,
        getConfirmation: false,
        tasks: l.tasks.map(t => ({ ...t, isUpdate: false, getConfirmation: false })),
        id: l.id,
        order: l.order,
      } as any));
      this.todoTitles = this.todoMasterList.map(list => ({ title: list.title }));
    });

    effect(() => {
      const lists = this.expenseSync.expenseLists();
      this.expenseMasterList = lists.map(l => ({
        title: l.title,
        date: new Date(l.date),
        isTitle: l.isTitle,
        getConfirmation: false,
        totalExpense: l.totalExpense,
        maxExpenseAmount: l.maxExpenseAmount,
        maxExpenseEditable: l.maxExpenseEditable,
        expenses: l.expenses.map(e => ({ ...e, isUpdate: false, getConfirmation: false })),
        id: l.id,
        order: l.order,
      } as any));
      this.expenseTitles = this.expenseMasterList.map(list => ({ title: list.title }));
    });
  }

  isOnline: boolean = navigator.onLine;

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      this.listType = params.get('type')!;
    });

    if (!this.isBrowser()) return;
    this.migrateLocalDataIfNeeded();

    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);
  }

  get getLoggedInUserData() {
    return this.authService.user()?.displayName || 'User';
  }

  openMobileFeedbackForm() {
    this.showMobileFeedbackForm = false; // reset first

    setTimeout(() => {
      this.showMobileFeedbackForm = true; // then reopen
    });
  }

  async addTitle(title: string, type: string) {
    if (type == 'todo') {
      if (this.todoMasterList.length < 30 && title && title.trim().length > 0) {
        const newList = {
          title: title.trim().charAt(0).toUpperCase() + title.trim().slice(1),
          date: (this.selDate ?? new Date()).getTime(),
          isTitle: true,
          tasks: [
            { todo: 'your todo here!', pri: 'Medium', done: false },
          ],
          order: this.todoMasterList.length,
          updatedAt: Date.now(),
        };

        const id = await this.todoSync.addTodoList(newList);

        this.selDate = undefined!;
      } else if (this.todoMasterList.length >= 5) {
        this.errorStatus = true;
        this.errorMsg =
          'Cannot create more than 30 todo lists at an instance! Please delete some lists and try again.';
        setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; }, 4000);
      } else if (!title && this.todoMasterList.length <= 5) {
        this.errorStatus = true;
        this.errorMsg = 'Cannot create list without title. Enter list title and try again.';
        setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; }, 4000);
      }
    } else if (type == 'expense') {
      if (this.expenseMasterList.length < 30 && title && title.trim().length > 0) {
        const newList = {
          title: title.trim().charAt(0).toUpperCase() + title.trim().slice(1),
          date: (this.selDate ?? new Date()).getTime(),
          isTitle: true,
          totalExpense: 0,
          maxExpenseAmount: 'Set max. amount',
          expenses: [
            { expense: 'your expense here!', expenseAmount: '0', date: Date.now(), done: false },
          ],
          order: this.expenseMasterList.length,
          updatedAt: Date.now(),
        };

        await this.expenseSync.addExpenseList(newList);
        this.selDate = undefined!;
      } else if (this.expenseMasterList.length >= 5) {
        this.errorStatus = true;
        this.errorMsg =
          'Cannot create more than 30 expense lists at an instance! Please delete some lists and try again.';
        setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; }, 4000);
      } else if (!title && this.expenseMasterList.length <= 5) {
        this.errorStatus = true;
        this.errorMsg = 'Cannot create list without title. Enter list title and try again.';
        setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; }, 4000);
      }
    }
  }

  autoResize(textarea: HTMLTextAreaElement) {
    textarea.style.height = 'auto'; // reset
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  enterEditMode() {
    setTimeout(() => this.autoResize(this.ta.nativeElement));
  }

  setMaxExpense(listIndex: number, maxExpenseAmount: string | number) {
    const list = this.expenseMasterList[listIndex] as any;

    if (this.listType === 'expense' && maxExpenseAmount && Number(maxExpenseAmount) >= 0) {
      list.maxExpenseAmount = Number(maxExpenseAmount);
      list.maxExpenseEditable = true;
      this.expenseSync.updateExpenseList(list.id, {
        maxExpenseAmount: list.maxExpenseAmount,
        maxExpenseEditable: true,
      });
      this.deleteSuccess = true;
      this.errorStatus = true;
      this.errorMsg = 'Max. expense amount set successfully!';
      setTimeout(() => { this.deleteSuccess = false; this.errorStatus = false; this.errorMsg = ''; }, 3000);
    } else if (maxExpenseAmount === 0) {
      list.maxExpenseAmount = 'Set max. amount';
      list.maxExpenseEditable = false;
      list.getConfirmation = false;
      this.expenseSync.updateExpenseList(list.id, {
        maxExpenseAmount: 'Set max. amount',
        maxExpenseEditable: false,
      });
      this.errorStatus = true;
      this.deleteSuccess = true;
      this.errorMsg = `Max. expense amount reset successfully for ${list.title}!`;
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; this.deleteSuccess = false; }, 3000);
    } else {
      this.errorStatus = true;
      this.errorMsg = 'Max. expense amount cannot be empty or negative.';
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; }, 3000);
    }
  }

  addTodo(listIndex: number, text: string, priorityOrAmount: string) {
    if (!text.trim() || priorityOrAmount === 'Priority') {
      this.errorStatus = true;
      this.errorMsg = 'Cannot create item without text or priority/amount. Please enter all fields and try again.';
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; }, 4000);
      return;
    }

    const formattedText = text.trim().charAt(0).toUpperCase() + text.trim().slice(1);

    if (this.listType === 'todo') {
      const list = this.todoMasterList[listIndex] as any;
      list.tasks.unshift({ todo: formattedText, pri: priorityOrAmount, isUpdate: false, getConfirmation: false, done: false });
      this.todoSync.updateTodoList(list.id, { tasks: this.stripTodoUiFlags(list.tasks) });
    }

    if (this.listType === 'expense') {
      const list = this.expenseMasterList[listIndex] as any;
      list.expenses.unshift({ expense: formattedText, expenseAmount: priorityOrAmount, isUpdate: false, getConfirmation: false, date: Date.now(), done: false });
      this.expenseSync.updateExpenseList(list.id, { expenses: this.stripExpenseUiFlags(list.expenses) });
    }
  }

  saveTodo(listIndex: number, taskIndex: number, updateTodoOrExpense: string, updateExpenseAmount?: string) {
    if (this.listType === 'todo') {
      const list = this.todoMasterList[listIndex] as any;
      list.tasks[taskIndex].todo = updateTodoOrExpense;
      list.tasks[taskIndex].isUpdate = false;
      this.todoSync.updateTodoList(list.id, { tasks: this.stripTodoUiFlags(list.tasks) });
    }

    if (this.listType === 'expense') {
      const list = this.expenseMasterList[listIndex] as any;
      list.expenses[taskIndex].expense = updateTodoOrExpense;
      list.expenses[taskIndex].expenseAmount = updateExpenseAmount!;
      list.expenses[taskIndex].isUpdate = false;
      this.expenseSync.updateExpenseList(list.id, { expenses: this.stripExpenseUiFlags(list.expenses) });
    }
  }

  markAsDone(listIndex: number, taskIndex: number) {
    if (this.listType === 'todo') {
      const list = this.todoMasterList[listIndex] as any;
      list.tasks[taskIndex].done = !list.tasks[taskIndex].done;
      this.todoSync.updateTodoList(list.id, { tasks: list.tasks });
    }

    if (this.listType === 'expense') {
      const list = this.expenseMasterList[listIndex] as any;
      list.expenses[taskIndex].done = !list.expenses[taskIndex].done;
      this.expenseSync.updateExpenseList(list.id, { expenses: list.expenses });
    }
  }

  deleteTodo(listIndex: number, itemIndex: number) {
    if (this.listType === 'todo') {
      const list = this.todoMasterList[listIndex] as any;
      const deletedTask = list.tasks[itemIndex].todo;
      list.tasks.splice(itemIndex, 1);
      this.deleteSuccess = true;
      this.errorStatus = true;
      this.errorMsg = `${deletedTask} has been deleted successfully from ${list.title} list!`;
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; this.deleteSuccess = false; }, 4000);
      this.todoSync.updateTodoList(list.id, { tasks: this.stripTodoUiFlags(list.tasks) });
    }

    if (this.listType === 'expense') {
      const list = this.expenseMasterList[listIndex] as any;
      const deletedExpense = list.expenses[itemIndex].expense;
      list.expenses.splice(itemIndex, 1);
      this.deleteSuccess = true;
      this.errorStatus = true;
      this.errorMsg = `${deletedExpense} has been deleted successfully from ${list.title} list!`;
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; this.deleteSuccess = false; }, 4000);
      this.expenseSync.updateExpenseList(list.id, { expenses: this.stripExpenseUiFlags(list.expenses) });
    }
  }

  deleteList(listIndex: number) {
    if (this.listType === 'todo') {
      const list = this.todoMasterList[listIndex] as any;
      const deletedList = list.title;
      this.deleteSuccess = true;
      this.errorStatus = true;
      this.errorMsg = `${deletedList} has been deleted successfully!`;
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; this.deleteSuccess = false; }, 4000);
      this.todoSync.deleteTodoList(list.id);
    }

    if (this.listType === 'expense') {
      const list = this.expenseMasterList[listIndex] as any;
      const deletedList = list.title;
      this.deleteSuccess = true;
      this.errorStatus = true;
      this.errorMsg = `${deletedList} has been deleted successfully!`;
      setTimeout(() => { this.errorStatus = false; this.errorMsg = ''; this.deleteSuccess = false; }, 4000);
      this.expenseSync.deleteExpenseList(list.id);
    }
  }

  moveUp(listIndex: number, type: 'todo' | 'expense') {
    if (listIndex === 0) return;

    if (type === 'todo') {
      const listA = this.todoMasterList[listIndex] as any;
      const listB = this.todoMasterList[listIndex - 1] as any;
      const orderA = listA.order, orderB = listB.order;
      this.todoSync.updateTodoList(listA.id, { order: orderB });
      this.todoSync.updateTodoList(listB.id, { order: orderA });
    } else {
      const listA = this.expenseMasterList[listIndex] as any;
      const listB = this.expenseMasterList[listIndex - 1] as any;
      const orderA = listA.order, orderB = listB.order;
      this.expenseSync.updateExpenseList(listA.id, { order: orderB });
      this.expenseSync.updateExpenseList(listB.id, { order: orderA });
    }
  }

  moveDown(listIndex: number, type: 'todo' | 'expense') {
    if (type === 'todo') {
      if (listIndex === this.todoMasterList.length - 1) return;
      const listA = this.todoMasterList[listIndex] as any;
      const listB = this.todoMasterList[listIndex + 1] as any;
      const orderA = listA.order, orderB = listB.order;
      this.todoSync.updateTodoList(listA.id, { order: orderB });
      this.todoSync.updateTodoList(listB.id, { order: orderA });
    } else {
      if (listIndex === this.expenseMasterList.length - 1) return;
      const listA = this.expenseMasterList[listIndex] as any;
      const listB = this.expenseMasterList[listIndex + 1] as any;
      const orderA = listA.order, orderB = listB.order;
      this.expenseSync.updateExpenseList(listA.id, { order: orderB });
      this.expenseSync.updateExpenseList(listB.id, { order: orderA });
    }
  }

  date(date: Date) {
    if (date) {
      this.selDate = date;
    }
  }

  calculateTotalExpense(listIndex: ExpenseList) {
    const totalExpense = listIndex.expenses
      .filter((expense) => !expense.done)
      .reduce((sum, e) => sum + Number(e.expenseAmount || 0), 0);
    return totalExpense;
  }

  calculateTotalSaving(listIndex: ExpenseList) {
    const totalSaving = listIndex.expenses
      .filter((saving) => saving.done)
      .reduce((sum, e) => sum + Number(e.expenseAmount || 0), 0);
    return totalSaving;
  }

  private stripTodoUiFlags(items: any[]): TodoItemDoc[] {
    return items.map(item => ({
      todo: item.todo,
      pri: item.pri,
      done: item.done,
    }));
  }

  private stripExpenseUiFlags(items: any[]): ExpenseItemDoc[] {
    return items.map(item => ({
      expense: item.expense,
      expenseAmount: item.expenseAmount,
      date: item.date,
      done: item.done,
    }));
  }

  isBrowser(): boolean {
    return typeof window !== 'undefined' && !!window.localStorage;
  }

  private async migrateLocalDataIfNeeded() {
    if (localStorage.getItem('migratedToFirestore')) return;

    const storedTodo = localStorage.getItem('todoMasterList');
    if (storedTodo) {
      const localLists: TodoList[] = JSON.parse(storedTodo);
      for (let i = 0; i < localLists.length; i++) {
        const l = localLists[i];
        await this.todoSync.addTodoList({
          title: l.title,
          date: new Date(l.date).getTime(),
          isTitle: l.isTitle,
          tasks: l.tasks.map(t => ({ todo: t.todo, pri: t.pri, done: t.done })),
          order: i,
          updatedAt: Date.now(),
        });
      }
    }

    const storedExpense = localStorage.getItem('expenseMasterList');
    if (storedExpense) {
      const localLists: ExpenseList[] = JSON.parse(storedExpense);
      for (let i = 0; i < localLists.length; i++) {
        const l = localLists[i];
        await this.expenseSync.addExpenseList({
          title: l.title,
          date: new Date(l.date).getTime(),
          isTitle: l.isTitle,
          totalExpense: l.totalExpense,
          maxExpenseAmount: l.maxExpenseAmount,
          maxExpenseEditable: l.maxExpenseEditable,
          expenses: l.expenses.map(e => ({
            expense: e.expense, expenseAmount: e.expenseAmount,
            date: e.date ?? Date.now(), done: e.done,
          })),
          order: i,
          updatedAt: Date.now(),
        });
      }
    }

    localStorage.setItem('migratedToFirestore', 'true');
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onlineHandler);
    window.removeEventListener('offline', this.offlineHandler);
  }
}
