import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe, SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideChevronDown, LucidePlus, LucideSave } from '@lucide/angular';
import { AutoResizeDirective } from '../../directives/auto-resize.directive';
import { NoticeService } from '../../services/notice.service';
import { TodoSyncService } from '../../services/todo-sync.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { ListActionsComponent } from '../list-actions/list-actions.component';
import { RowMenuComponent } from '../row-menu/row-menu.component';
import { TodoListView, TodoTask } from '../create-new-todo/todo.model';

@Component({
    selector: 'app-todo-list',
    imports: [
        DatePipe,
        SlicePipe,
        FormsModule,
        AutoResizeDirective,
        ConfirmDialogComponent,
        ListActionsComponent,
        RowMenuComponent,
        LucideChevronDown,
        LucidePlus,
        LucideSave,
    ],
    templateUrl: './todo-list.component.html',
    host: { class: 'block' }
})
export class TodoListComponent {
  private todoSync = inject(TodoSyncService);
  private notices = inject(NoticeService);

  @Input({ required: true }) list!: TodoListView;
  @Input() first = false;
  @Input() last = false;
  @Output() moveUp = new EventEmitter<void>();
  @Output() moveDown = new EventEmitter<void>();

  /** Only one todo can be edited at a time */
  get disableOtherEdit() {
    return this.list.tasks.some(task => task.isUpdate);
  }

  readonly priorityColors: Record<string, string> = {
    High: 'bg-brand-danger/12 text-brand-danger',
    Medium: 'bg-brand/12 text-brand',
    Low: 'bg-brand-accent/12 text-brand-accent',
  };

  /** Adds the task typed in the fields. They are only cleared once it's added. */
  addTask(text: HTMLInputElement, priority: HTMLSelectElement) {
    const todo = text.value.trim();
    if (!todo) {
      this.notices.error('Please fill in all required fields.');
      return;
    } else if (priority.value === 'Priority') {
      priority.value = 'Medium'; // default priority
    }

    this.list.tasks.unshift({
      todo: todo.charAt(0).toUpperCase() + todo.slice(1),
      pri: priority.value,
      done: false,
      isUpdate: false,
      getConfirmation: false,
    });
    this.save();
    text.value = '';
    priority.value = 'Priority';
  }

  saveTask(task: TodoTask) {
    if(!task.todo || !task.todo.trim()) {
      this.notices.error('Todo name cannot be empty.');
      return;
    }
    task.isUpdate = false;
    this.save();
  }

  setDone(task: TodoTask, done: boolean) {
    task.done = done;
    this.save();
  }

  deleteTask(index: number) {
    const [deleted] = this.list.tasks.splice(index, 1);
    this.notices.success(`Item has been deleted successfully.`);
    this.save();
  }

  deleteList() {
    this.notices.success(`${this.list.title} has been deleted successfully!`);
    this.todoSync.deleteTodoList(this.list.id!);
  }

  private save() {
    const tasks = this.list.tasks.map(({ isUpdate, getConfirmation, ...task }) => task);
    this.todoSync.updateTodoList(this.list.id!, { tasks });
  }
}
