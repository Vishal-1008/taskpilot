import { Injectable, inject, signal } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, orderBy, onSnapshot, Unsubscribe
} from 'firebase/firestore';
import { Auth } from '@angular/fire/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { TodoListDoc } from '../../app/components/create-new-todo/todo.model';

@Injectable({ providedIn: 'root' })
export class TodoSyncService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);

  private currentUid: string | null = null;
  private listenerUnsub: Unsubscribe | null = null;

  /** Live todo lists for the signed-in user, ordered by `order` */
  todoLists = signal<TodoListDoc[]>([]);

  constructor() {
    onAuthStateChanged(this.auth, (user) => {
      // Stop listening to the previous user's data before switching
      this.listenerUnsub?.();
      this.listenerUnsub = null;
      this.currentUid = user?.uid ?? null;

      if (!user) {
        this.todoLists.set([]);
        return;
      }

      const ref = collection(this.firestore, `users/${user.uid}/todoLists`);
      const q = query(ref, orderBy('order'));

      this.listenerUnsub = onSnapshot(q, (snapshot) => {
        const lists = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() } as TodoListDoc)
        );
        this.todoLists.set(lists);
      }, (error) => {
        console.error('Todo lists listener error:', error);
      });
    });
  }

  async addTodoList(list: Omit<TodoListDoc, 'id'>): Promise<string> {
    if (!this.currentUid) throw new Error('Not signed in');
    const ref = collection(this.firestore, `users/${this.currentUid}/todoLists`);
    const docRef = await addDoc(ref, { ...list, updatedAt: Date.now() });
    return docRef.id;
  }

  async updateTodoList(listId: string, changes: Partial<TodoListDoc>): Promise<void> {
    if (!this.currentUid) throw new Error('Not signed in');
    const ref = doc(this.firestore, `users/${this.currentUid}/todoLists/${listId}`);
    await updateDoc(ref, { ...changes, updatedAt: Date.now() });
  }

  async deleteTodoList(listId: string): Promise<void> {
    if (!this.currentUid) throw new Error('Not signed in');
    const ref = doc(this.firestore, `users/${this.currentUid}/todoLists/${listId}`);
    await deleteDoc(ref);
  }

  async getLatestTodoList(listId: string): Promise<TodoListDoc | null> {
    if (!this.currentUid) throw new Error('Not signed in');
    const { getDoc } = await import('firebase/firestore');
    const ref = doc(this.firestore, `users/${this.currentUid}/todoLists/${listId}`);
    const snap = await getDoc(ref);
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as TodoListDoc) : null;
  }
}