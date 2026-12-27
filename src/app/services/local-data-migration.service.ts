import { Injectable, inject } from '@angular/core';
import { TodoSyncService } from './todo-sync.service';
import { ExpenseSyncService } from './expense-sync.service';
import { TodoListDoc } from '../components/create-new-todo/todo.model';
import { ExpenseListDoc } from '../components/create-new-todo/expense.model';

/** Moves lists saved in localStorage by older versions of the app to Firestore, once per browser. */
@Injectable({ providedIn: 'root' })
export class LocalDataMigrationService {
  private todoSync = inject(TodoSyncService);
  private expenseSync = inject(ExpenseSyncService);

  async run() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (localStorage.getItem('migratedToFirestore')) return;

    const storedTodo = localStorage.getItem('todoMasterList');
    if (storedTodo) {
      const localLists: TodoListDoc[] = JSON.parse(storedTodo);
      for (const [i, l] of localLists.entries()) {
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
      const localLists: ExpenseListDoc[] = JSON.parse(storedExpense);
      for (const [i, l] of localLists.entries()) {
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
}
