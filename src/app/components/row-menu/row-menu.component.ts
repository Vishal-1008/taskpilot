import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, inject } from '@angular/core';
import { LucideEllipsisVertical, LucidePencil, LucideTrash } from '@lucide/angular';

/** Edit and delete for a todo or expense: two icons, or a ⋮ button with a floating menu on phones */
@Component({
    selector: 'app-row-menu',
    imports: [LucideEllipsisVertical, LucidePencil, LucideTrash],
    templateUrl: './row-menu.component.html',
    host: { class: 'relative -mr-2' }
})
export class RowMenuComponent {
  private host: HTMLElement = inject(ElementRef).nativeElement;
  @ViewChild('trigger') private trigger!: ElementRef<HTMLButtonElement>;

  /** What the row is, for the button titles: todo or expense */
  @Input({ required: true }) type!: string;
  @Input() editDisabled = false;
  @Output() edit = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  isOpen = false;
  opensUp = false;

  toggle() {
    this.isOpen = !this.isOpen;
    // About the height of the menu and the footer together
    this.opensUp = window.innerHeight - this.trigger.nativeElement.getBoundingClientRect().bottom < 150;
  }

  choose(action: EventEmitter<void>) {
    this.close();
    action.emit();
  }

  /** Puts the keyboard focus back on the button, as the focused menu item goes away */
  close() {
    this.isOpen = false;
    this.trigger.nativeElement.focus();
  }

  closeOnOutsideClick(event: Event) {
    if (!this.host.contains(event.target as Node)) this.isOpen = false;
  }
}
