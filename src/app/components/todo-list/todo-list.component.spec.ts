import { ComponentFixture, TestBed } from '@angular/core/testing';
import { fakeServices } from '../../../testing/fake-services';
import { NoticeService } from '../../services/notice.service';
import { TodoSyncService } from '../../services/todo-sync.service';
import { TodoListComponent } from './todo-list.component';

describe('TodoListComponent', () => {
  let component: TodoListComponent;
  let fixture: ComponentFixture<TodoListComponent>;
  let update: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoListComponent],
      providers: [fakeServices, NoticeService],
    }).compileComponents();

    update = spyOn(TestBed.inject(TodoSyncService), 'updateTodoList').and.resolveTo();
    fixture = TestBed.createComponent(TodoListComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('list', {
      id: 'work', order: 0, title: 'Work', date: 0, isTitle: true, updatedAt: 0,
      tasks: [{ todo: 'Report', pri: 'High', done: false, isUpdate: false, getConfirmation: false }],
    });
    fixture.detectChanges();
  });

  const type = (text: string, priority: string) => {
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('input[type=text]')!;
    input.value = text;
    el.querySelector('select')!.value = priority;
    el.querySelector<HTMLButtonElement>('button.btn-light')!.click();
    return input;
  };

  it('adds a task first and saves it without screen-only fields', () => {
    const input = type('call bank', 'Low');
    expect(update).toHaveBeenCalledOnceWith('work', {
      tasks: [{ todo: 'Call bank', pri: 'Low', done: false }, { todo: 'Report', pri: 'High', done: false }],
    });
    expect(input.value).toBe('');
  });

  it('keeps the typed text when the priority is missing', () => {
    const input = type('call bank', 'Priority');
    expect(update).not.toHaveBeenCalled();
    expect(TestBed.inject(NoticeService).notice()?.success).toBeFalse();
    expect(input.value).toBe('call bank');
  });

  it('deletes a task', () => {
    component.deleteTask(0);
    expect(update).toHaveBeenCalledOnceWith('work', { tasks: [] });
  });

  it('allows editing one task at a time, also after the edited task is deleted', () => {
    type('call bank', 'Low');
    fixture.detectChanges();
    const editButtons = () => [...fixture.nativeElement.querySelectorAll('[title="edit todo"]')] as HTMLButtonElement[];

    editButtons()[0].click();
    fixture.detectChanges();
    expect(editButtons().map(button => button.disabled)).toEqual([true]);

    component.deleteTask(0);
    fixture.detectChanges();
    expect(editButtons().map(button => button.disabled)).toEqual([false]);
  });
});
