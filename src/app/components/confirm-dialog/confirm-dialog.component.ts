import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { LucideX } from '@lucide/angular';

/** Asks before deleting. The question goes between the tags; Escape cancels. */
@Component({
    selector: 'app-confirm-dialog',
    imports: [LucideX],
    templateUrl: './confirm-dialog.component.html'
})
export class ConfirmDialogComponent implements AfterViewInit {
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  @ViewChild('dialog') dialog!: ElementRef<HTMLDialogElement>;

  ngAfterViewInit() {
    this.dialog.nativeElement.showModal();
  }

  finish(result: EventEmitter<void>) {
    this.dialog.nativeElement.close(); // gives focus back to the button that opened it
    result.emit();
  }
}
