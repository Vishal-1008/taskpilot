import { Component } from '@angular/core';

interface FlowStep {
  /** When it appears: the chart draws itself in this order */
  turn: number;
  kind: 'step' | 'question' | 'end';
  /** The middle of the shape */
  x: number;
  y: number;
  width: number;
  height: number;
  name: string;
  text?: string;
  /** The number of the matching entry in HOW_IT_WORKS */
  step?: number;
}

const MAIN = { x: 130, width: 170, height: 50 };
const SIDE = { x: 290, width: 100, height: 50 };
const QUESTION = { x: 130, width: 150, height: 72 };

/** The way from opening your lists to a synced change, on the Developers tab. It draws itself when it's shown. */
@Component({
    selector: 'app-flowchart',
    templateUrl: './flowchart.component.html',
    styleUrl: './flowchart.component.css',
    host: { class: 'block' }
})
export class FlowchartComponent {
  readonly steps: FlowStep[] = [
    { turn: 0, kind: 'end', ...MAIN, y: 21, height: 38, name: 'Open your lists' },
    { turn: 2, kind: 'question', ...QUESTION, y: 104, name: 'Signed in?', step: 1 },
    { turn: 4, kind: 'step', ...SIDE, y: 104, name: 'Home page', text: 'Google sign-in' },
    { turn: 4, kind: 'step', ...MAIN, y: 196, name: 'Todos or Expenses', text: 'shows your lists', step: 2 },
    { turn: 6, kind: 'step', ...MAIN, y: 274, name: 'You change a list', text: 'add, edit, tick or delete' },
    { turn: 8, kind: 'step', ...MAIN, y: 352, name: 'Sync service saves it', text: 'to a copy in the browser', step: 3 },
    { turn: 10, kind: 'question', ...QUESTION, y: 441, name: 'Online?', step: 4 },
    { turn: 12, kind: 'step', ...SIDE, y: 441, name: 'Wait', text: 'for connection' },
    { turn: 12, kind: 'step', ...MAIN, y: 533, name: 'Cloud Firestore', text: 'checks it\'s your data', step: 5 },
    { turn: 14, kind: 'end', ...MAIN, y: 611, name: 'Your other devices', text: 'update by themselves' },
  ];

  readonly arrows = [
    { turn: 1, path: 'M130 40V69' },
    { turn: 3, path: 'M130 136V170' },
    { turn: 3, path: 'M198 104H239' }, // not signed in
    { turn: 5, path: 'M290 129V184Q290 196 278 196H216' },
    { turn: 5, path: 'M130 221V248' },
    { turn: 7, path: 'M130 299V326' },
    { turn: 9, path: 'M130 377V406' },
    { turn: 11, path: 'M130 473V507' },
    { turn: 11, path: 'M198 441H239' }, // offline
    { turn: 13, path: 'M290 466V521Q290 533 278 533H216' },
    { turn: 13, path: 'M130 558V585' },
  ];

  readonly answers = [
    { turn: 3, x: 146, y: 157, text: 'Yes' },
    { turn: 3, x: 220, y: 97, text: 'No' },
    { turn: 11, x: 146, y: 494, text: 'Yes' },
    { turn: 11, x: 220, y: 434, text: 'No' },
  ];

  /** Where the step number goes: the top left corner, or the top left edge of a diamond */
  badge({ kind, x, y, width, height }: FlowStep) {
    return kind === 'question'
      ? { x: x - width / 4 - 3, y: y - height / 4 - 3 }
      : { x: x - width / 2 + 3, y: y - height / 2 + 3 };
  }

  /** The outline of a question: a diamond with rounded corners */
  diamond({ x, y, width, height }: FlowStep) {
    const [w, h] = [width / 2, height / 2];
    const [dx, dy] = [w * 0.12, h * 0.12]; // where the rounding starts, a higher number is rounder
    return `M${x + dx} ${y - h + dy}L${x + w - dx} ${y - dy}Q${x + w} ${y} ${x + w - dx} ${y + dy}`
      + `L${x + dx} ${y + h - dy}Q${x} ${y + h} ${x - dx} ${y + h - dy}`
      + `L${x - w + dx} ${y + dy}Q${x - w} ${y} ${x - w + dx} ${y - dy}`
      + `L${x - dx} ${y - h + dy}Q${x} ${y - h} ${x + dx} ${y - h + dy}Z`;
  }
}
