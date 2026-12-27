import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideArrowDownWideNarrow, LucideArrowUpWideNarrow, LucideTrash } from '@lucide/angular';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

/** Move up, move down and delete buttons of a list */
@Component({
    selector: 'app-list-actions',
    imports: [ConfirmDialogComponent, LucideArrowDownWideNarrow, LucideArrowUpWideNarrow, LucideTrash],
    templateUrl: './list-actions.component.html',
    host: { class: 'flex shrink-0 gap-1' }
})
export class ListActionsComponent {
  @Input({ required: true }) title!: string;
  @Input() first = false;
  @Input() last = false;
  @Output() moveUp = new EventEmitter<void>();
  @Output() moveDown = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  confirming = false;
}
