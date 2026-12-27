export interface TodoItem {
  todo: string;
  pri: string;
  done: boolean;
}

export interface TodoListDoc {
  id?: string;
  title: string;
  date: number;
  isTitle: boolean;
  tasks: TodoItem[];
  order: number;  
  updatedAt: number;
}

/** A task on the page: the saved task plus its screen state, which is never saved */
export interface TodoTask extends TodoItem {
  isUpdate: boolean;
  getConfirmation: boolean;
}

export interface TodoListView extends TodoListDoc {
  tasks: TodoTask[];
}
