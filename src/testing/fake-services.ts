import { Provider, signal } from '@angular/core';
import { ExpenseListDoc } from '../app/components/create-new-todo/expense.model';
import { TodoListDoc } from '../app/components/create-new-todo/todo.model';
import { AuthService } from '../app/services/auth.service';
import { ExpenseSyncService } from '../app/services/expense-sync.service';
import { TodoSyncService } from '../app/services/todo-sync.service';

/** In-memory stand-ins for the services that talk to Firebase, so tests never go online. */

export class FakeAuthService {
  user = signal<{ displayName: string } | null>({ displayName: 'Asha' });
  loginWithGoogle = jasmine.createSpy('loginWithGoogle');
  logout = jasmine.createSpy('logout');
}

/** Like Firestore: ids are generated, and lists come back sorted by `order`, then by id */
class FakeCollection<T extends { id?: string; order: number }> {
  readonly lists = signal<T[]>([]);
  private nextId = 1;

  set(lists: T[]) {
    this.lists.set([...lists].sort((a, b) => a.order - b.order || a.id!.localeCompare(b.id!)));
  }

  async add(list: Omit<T, 'id'>) {
    const id = `new${this.nextId++}`;
    this.set([...this.lists(), { ...list, id } as T]);
    return id;
  }

  async update(id: string, changes: Partial<T>) {
    this.set(this.lists().map(list => (list.id === id ? { ...list, ...changes } : list)));
  }

  async delete(id: string) {
    this.set(this.lists().filter(list => list.id !== id));
  }
}

export class FakeTodoSyncService {
  readonly store = new FakeCollection<TodoListDoc>();
  todoLists = this.store.lists;
  addTodoList = (list: Omit<TodoListDoc, 'id'>) => this.store.add(list);
  updateTodoList = (id: string, changes: Partial<TodoListDoc>) => this.store.update(id, changes);
  deleteTodoList = (id: string) => this.store.delete(id);
}

export class FakeExpenseSyncService {
  readonly store = new FakeCollection<ExpenseListDoc>();
  expenseLists = this.store.lists;
  addExpenseList = (list: Omit<ExpenseListDoc, 'id'>) => this.store.add(list);
  updateExpenseList = (id: string, changes: Partial<ExpenseListDoc>) => this.store.update(id, changes);
  deleteExpenseList = (id: string) => this.store.delete(id);
}

export const fakeServices: Provider[] = [
  { provide: AuthService, useClass: FakeAuthService },
  { provide: TodoSyncService, useClass: FakeTodoSyncService },
  { provide: ExpenseSyncService, useClass: FakeExpenseSyncService },
];
