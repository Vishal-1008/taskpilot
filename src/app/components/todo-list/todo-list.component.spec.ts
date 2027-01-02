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

  it('uses Medium when no priority is picked', () => {
    const input = type('call bank', 'Priority');
    expect(update.calls.mostRecent().args[1].tasks[0]).toEqual({ todo: 'Call bank', pri: 'Medium', done: false });
    expect(input.value).toBe('');
  });

  it('needs a text', () => {
    type('  ', 'Low');
    expect(update).not.toHaveBeenCalled();
    expect(TestBed.inject(NoticeService).notice()?.success).toBeFalse();
  });

  it('deletes a task', () => {
    component.deleteTask(0);
    expect(update).toHaveBeenCalledOnceWith('work', { tasks: [] });
  });

  it('allows editing a finished task', () => {
    component.list.tasks[0].done = true;
    fixture.componentRef.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const click = (title: string) => {
      fixture.nativeElement.querySelector(`[title="${title}"]`).click();
      fixture.detectChanges();
    };

    click('todo actions');
    click('edit todo');
    expect(fixture.nativeElement.querySelector('textarea')).not.toBeNull();
    click('save todo');
    expect(update).toHaveBeenCalledOnceWith('work', { tasks: [{ todo: 'Report', pri: 'High', done: true }] });
  });

  it('allows editing one task at a time, also after the edited task is deleted', () => {
    type('call bank', 'Low');
    fixture.detectChanges();
    // Opens the menu of the only row that isn't being edited
    const editButton = () => {
      const menus = fixture.nativeElement.querySelectorAll('[title="todo actions"]');
      expect(menus.length).toBe(1);
      menus[0].click();
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('[title="edit todo"]') as HTMLButtonElement;
    };

    component.list.tasks[0].isUpdate = true;
    fixture.componentRef.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(editButton().disabled).toBeTrue();
    document.body.click();
    fixture.detectChanges();

    component.deleteTask(0);
    fixture.detectChanges();
    expect(editButton().disabled).toBeFalse();
  });
});
