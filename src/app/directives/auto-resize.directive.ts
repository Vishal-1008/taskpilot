import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';

/** Focuses the textarea when it appears and keeps it as tall as its text. */
@Directive({
    selector: 'textarea[appAutoResize]',
    host: { '(input)': 'resize()', '(focus)': 'resize()', '(blur)': 'resize()' }
})
export class AutoResizeDirective implements AfterViewInit {
  private textarea = inject<ElementRef<HTMLTextAreaElement>>(ElementRef).nativeElement;

  ngAfterViewInit() {
    // ngModel fills in the text a moment after the textarea is created
    setTimeout(() => {
      this.textarea.focus();
      this.textarea.setSelectionRange(this.textarea.value.length, this.textarea.value.length);
      this.resize();
    });
  }

  resize() {
    this.textarea.style.height = 'auto'; // reset
    this.textarea.style.height = `${this.textarea.scrollHeight}px`;
  }
}
