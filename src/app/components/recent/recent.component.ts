import { Component, Input } from '@angular/core';
// import { CreateNewTodoComponent } from '../create-new-todo/create-new-todo.component';


@Component({
    selector: 'app-recent',
    imports: [],
    templateUrl: './recent.component.html',
    styleUrls: ['./recent.component.css']
})

export class RecentComponent {
  @Input() todoCount!: number;
  @Input() expenseCount!: number;
  @Input() todoTitles: { title: string }[] = [];
  @Input() expenseTitles: { title: string }[] = [];
  @Input() type !: string
}
