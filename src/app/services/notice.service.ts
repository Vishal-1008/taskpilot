import { Injectable, signal } from '@angular/core';

export interface Notice {
  text: string;
  success: boolean;
}

/** The message shown over the todo and expense page. It closes by itself. */
@Injectable()
export class NoticeService {
  readonly notice = signal<Notice | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  success(text: string, duration = 2500) {
    this.show({ text, success: true }, duration);
  }

  error(text: string, duration = 4000) {
    this.show({ text, success: false }, duration);
  }

  close() {
    clearTimeout(this.timer);
    this.notice.set(null);
  }

  private show(notice: Notice, duration: number) {
    clearTimeout(this.timer);
    this.notice.set(notice);
    this.timer = setTimeout(() => this.notice.set(null), duration);
  }
}
