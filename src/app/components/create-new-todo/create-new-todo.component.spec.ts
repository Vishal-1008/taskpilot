import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { FakeExpenseSyncService, FakeTodoSyncService, fakeServices } from '../../../testing/fake-services';
import { ExpenseSyncService } from '../../services/expense-sync.service';
import { LocalDataMigrationService } from '../../services/local-data-migration.service';
import { TodoSyncService } from '../../services/todo-sync.service';
import { CreateNewTodoComponent } from './create-new-todo.component';
import { ExpenseListDoc } from './expense.model';
import { TodoListDoc } from './todo.model';

const todoList = (id: string, order: number): TodoListDoc =>
  ({ id, order, title: id, date: 0, isTitle: true, tasks: [], updatedAt: 0 });
const expenseList = (id: string, order: number): ExpenseListDoc =>
  ({ id, order, title: id, date: 0, isTitle: true, totalExpense: 0, maxExpenseAmount: 'Set max. amount', expenses: [], updatedAt: 0 });

describe('CreateNewTodoComponent', () => {
  let component: CreateNewTodoComponent;
  let fixture: ComponentFixture<CreateNewTodoComponent>;
  let todos: FakeTodoSyncService;
  let expenses: FakeExpenseSyncService;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  const titles = (lists: { title: string }[]) => lists.map(list => list.title);

  beforeEach(async () => {
    params = new BehaviorSubject(convertToParamMap({ type: 'todo' }));
    await TestBed.configureTestingModule({
      imports: [CreateNewTodoComponent],
      providers: [
        fakeServices,
        provideHttpClient(),
        { provide: ActivatedRoute, useValue: { paramMap: params } },
        { provide: LocalDataMigrationService, useValue: { run: () => Promise.resolve() } },
      ],
    }).compileComponents();

    todos = TestBed.inject(TodoSyncService) as unknown as FakeTodoSyncService;
    expenses = TestBed.inject(ExpenseSyncService) as unknown as FakeExpenseSyncService;
    fixture = TestBed.createComponent(CreateNewTodoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the lists of the type in the address', () => {
    todos.store.set([todoList('Work', 0)]);
    expenses.store.set([expenseList('Trip', 0)]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-todo-list h2').textContent).toBe('Work');

    params.next(convertToParamMap({ type: 'expense' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-todo-list')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-expense-list h2').textContent).toBe('Trip');
  });

  it('closes the message when it is clicked', () => {
    component.notices.error('Something is missing');
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.fixed > [role=alert]').click();
    expect(component.notices.notice()).toBeNull();
  });

  describe('createList', () => {
    it('saves the list with the picked date, then forgets the date', () => {
      component.selDate = new Date(2025, 0, 2);
      component.createList(' groceries ');
      expect(todos.todoLists()[0]).toEqual(jasmine.objectContaining({
        title: 'Groceries',
        order: 0,
        date: new Date(2025, 0, 2).getTime(),
      }));
      expect(component.selDate).toBeUndefined();
    });

    it('needs a title', () => {
      component.createList('  ');
      expect(todos.todoLists().length).toBe(0);
      expect(component.notices.notice()?.text).toBe('Please enter a list title.');
    });

    it('stops at 30 lists', () => {
      todos.store.set(Array.from({ length: 30 }, (_, i) => todoList(`L${i}`, i)));
      component.createList('One more');
      expect(todos.todoLists().length).toBe(30);
      expect(component.notices.notice()?.text).toContain('more than 30');
    });

    it('puts each new todo list at the top, with its own position', () => {
      todos.store.set([todoList('A', 0), todoList('B', 1)]);
      component.createList('C');
      component.createList('D');
      expect(titles(todos.todoLists())).toEqual(['D', 'C', 'A', 'B']);
      expect(new Set(todos.todoLists().map(list => list.order)).size).toBe(4);
    });

    it('puts a new expense list at the top', () => {
      params.next(convertToParamMap({ type: 'expense' }));
      expenses.store.set([expenseList('A', 0), expenseList('B', 1)]);
      component.createList('C');
      expect(titles(expenses.expenseLists())).toEqual(['C', 'A', 'B']);
    });

    it('can still move a list after it was added at the top', () => {
      todos.store.set([todoList('A', 0), todoList('B', 1)]);
      component.createList('C');
      component.moveTodoList(0, 1);
      expect(titles(todos.todoLists())).toEqual(['A', 'C', 'B']);
      component.createList('D');
      expect(titles(todos.todoLists())).toEqual(['D', 'A', 'C', 'B']);
    });
  });

  describe('reordering', () => {
    it('moves todo lists up and down', () => {
      todos.store.set([todoList('A', 0), todoList('B', 1), todoList('C', 2)]);
      component.moveTodoList(0, 1);
      expect(titles(todos.todoLists())).toEqual(['B', 'A', 'C']);
      component.moveTodoList(2, -1);
      expect(titles(todos.todoLists())).toEqual(['B', 'C', 'A']);
    });

    it('does nothing past the ends', () => {
      todos.store.set([todoList('A', 0), todoList('B', 1)]);
      component.moveTodoList(0, -1);
      component.moveTodoList(1, 1);
      expect(titles(todos.todoLists())).toEqual(['A', 'B']);
    });

    it('works for lists already saved with the same position', () => {
      todos.store.set([todoList('A', 1), todoList('B', 2), todoList('C', 2), todoList('D', 2)]);
      component.moveTodoList(1, 1);
      expect(titles(todos.todoLists())).toEqual(['A', 'C', 'B', 'D']);

      expenses.store.set([expenseList('A', 2), expenseList('B', 2)]);
      component.moveExpenseList(1, -1);
      expect(titles(expenses.expenseLists())).toEqual(['B', 'A']);
    });
  });
});
