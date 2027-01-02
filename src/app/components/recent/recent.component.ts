import { Component, Input } from '@angular/core';
import { LucideListTodo, LucideWallet } from '@lucide/angular';

@Component({
    selector: 'app-recent',
    imports: [LucideListTodo, LucideWallet],
    templateUrl: './recent.component.html'
})
export class RecentComponent {
  @Input() todoCount!: number;
  @Input() expenseCount!: number;
  @Input() todoTitles: { title: string }[] = [];
  @Input() expenseTitles: { title: string }[] = [];
  @Input() type !: string
}
