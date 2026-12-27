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