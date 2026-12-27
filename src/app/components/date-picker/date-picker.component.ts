import { Component, EventEmitter, Input, Output, output } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [DatePickerModule, FormsModule],
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.css'],
})
export class DatePickerComponent {
  @Output() selectedDate = new EventEmitter<any>();
  date!: Date;
  minDate: Date;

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
