import { Component, EventEmitter, Output } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { DatePickerPassThrough } from 'primeng/types/datepicker';
import { FormsModule } from '@angular/forms';

const NAV_BUTTON = 'size-8 bg-transparent p-0 text-white hover:bg-white/20';
const TITLE_BUTTON = 'cursor-pointer rounded-sm px-1 py-0 font-bold text-white hover:bg-white/20';
const MONTH_OR_YEAR = 'rounded-lg px-1 py-2 text-white hover:bg-brand-accent hover:text-white';

@Component({
    selector: 'app-date-picker',
    imports: [DatePickerModule, FormsModule],
    templateUrl: './date-picker.component.html',
    host: { class: 'block w-[29%] min-w-23 shrink-0 panels:w-23 lg:w-26 xl:w-32' }
})
export class DatePickerComponent {
  @Output() selectedDate = new EventEmitter<any>();
  date!: Date;
  minDate: Date;

  /** Tailwind classes for the parts inside PrimeNG's date picker */
  readonly styles: DatePickerPassThrough = {
    // Field
    root: 'flex h-10 w-full',
    pcInputText: {
      root: 'w-0 min-w-0 flex-1 cursor-pointer rounded-l-lg rounded-r-none border border-r-0 border-surface-border bg-surface-raised py-0 pr-0 pl-1 text-xs text-brand-accent shadow-none min-[22.5rem]:pl-1.5 max-panels:focus:text-base max-sm:focus:tracking-tighter sm:pl-3 sm:text-sm panels:max-xl:pl-1.5 panels:max-xl:text-xs',
    },
    dropdown:
      'w-auto shrink-0 cursor-pointer rounded-l-none rounded-r-lg border border-l-0 border-surface-border bg-surface-raised py-0 pr-0.5 pl-0 text-brand-accent hover:bg-surface-raised hover:text-brand-accent min-[22.5rem]:pr-1.5 sm:px-3 panels:max-lg:px-1',

    // Popup
    panel: 'mt-1 w-67 min-w-0 overflow-hidden rounded-xl border border-surface-hover bg-surface-border p-0 text-white max-[30rem]:ml-4 sm:w-74',
    header: 'rounded-none border-0 bg-brand-accent p-0 text-white',
    pcPrevButton: { root: NAV_BUTTON },
    pcNextButton: { root: NAV_BUTTON },
    title: 'gap-1 text-sm',
    selectMonth: TITLE_BUTTON,
    selectYear: TITLE_BUTTON,
    table: 'm-0 text-sm',
    weekDayCell: 'px-0 py-1 text-center font-bold',
    weekDay: 'text-brand-accent',
    dayCell: 'p-px',
    day: 'mx-auto size-9 rounded-full border-2 border-transparent p-0 text-xs text-white hover:bg-brand-accent hover:text-white sm:size-10 [&.p-datepicker-day-selected]:bg-brand-accent [&.p-datepicker-day-selected]:font-bold [.p-datepicker-today_&]:border-brand-accent [.p-datepicker-today_&:not(:hover,.p-datepicker-day-selected)]:bg-transparent',
    monthView: 'm-0 p-2 text-sm',
    month: MONTH_OR_YEAR,
    yearView: 'm-0 p-2 text-sm',
    year: MONTH_OR_YEAR,
  };

  constructor() {
    this.minDate = new Date();
  }

  emitDate() {
    this.selectedDate.emit(this.date);
  }

  resetDate() {
    this.date = undefined!;
  }
}
