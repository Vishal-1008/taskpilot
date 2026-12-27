import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-recent',
    templateUrl: './recent.component.html'
})
export class RecentComponent {
  @Input() todoCount!: number;
  @Input() expenseCount!: number;
  @Input() todoTitles: { title: string }[] = [];
  @Input() expenseTitles: { title: string }[] = [];
  @Input() type !: string
}
