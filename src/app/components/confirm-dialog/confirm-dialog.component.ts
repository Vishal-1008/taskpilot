import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { LucideX } from '@lucide/angular';

/** Asks before deleting or logging out. The details go between the tags; Escape cancels. */
@Component({
    selector: 'app-confirm-dialog',
    imports: [LucideX],
    host: { class: 'contents' }, // no box of its own, so it can't push its neighbours in a flex row
    templateUrl: './confirm-dialog.component.html'
})
export class ConfirmDialogComponent implements AfterViewInit {
  @Input({ required: true }) heading!: string; // "Delete todo?"
  @Input({ required: true }) action!: string; // the red button, "Delete"
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  @ViewChild('dialog') dialog!: ElementRef<HTMLDialogElement>;

  ngAfterViewInit() {
    this.dialog.nativeElement.showModal();
  }

  async finish(result: EventEmitter<void>) {
    const dialog = this.dialog.nativeElement;
    if (dialog.dataset['closing']) return; // a double click must not confirm twice

    dialog.dataset['closing'] = 'true'; // starts the fade out, see data-closing: in the template
    await Promise.allSettled(dialog.getAnimations({ subtree: true }).map(animation => animation.finished));

    dialog.close(); // gives focus back to the button that opened it
    result.emit();
  }
}
