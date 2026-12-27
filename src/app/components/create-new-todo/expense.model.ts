export interface ExpenseItem {
  expense: string;
  expenseAmount: string;
  date: number;
  done: boolean;
}

export interface ExpenseListDoc {
  id?: string;
  title: string;
  date: number;
  isTitle: boolean;
  totalExpense: number;
  maxExpenseAmount: number | string;
  maxExpenseEditable?: boolean;
  expenses: ExpenseItem[];
  order: number;
  updatedAt: number;
}

/** An expense on the page: the saved expense plus its screen state, which is never saved */
export interface ExpenseRow extends ExpenseItem {
  isUpdate: boolean;
  getConfirmation: boolean;
}

export interface ExpenseListView extends ExpenseListDoc {
  expenses: ExpenseRow[];
}
