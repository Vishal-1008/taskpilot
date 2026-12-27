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