import { Injectable, inject, signal } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, orderBy, onSnapshot, Unsubscribe
} from 'firebase/firestore';
import { Auth } from '@angular/fire/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { ExpenseListDoc } from '../../app/components/create-new-todo/expense.model';

@Injectable({ providedIn: 'root' })
export class ExpenseSyncService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);

  private currentUid: string | null = null;
  private listenerUnsub: Unsubscribe | null = null;

  /** Live expense lists for the signed-in user, ordered by `order` */
  expenseLists = signal<ExpenseListDoc[]>([]);

  constructor() {
    onAuthStateChanged(this.auth, (user) => {
      this.listenerUnsub?.();
      this.listenerUnsub = null;
      this.currentUid = user?.uid ?? null;

      if (!user) {
        this.expenseLists.set([]);
        return;
      }

      const ref = collection(this.firestore, `users/${user.uid}/expenseLists`);
      const q = query(ref, orderBy('order'));

      this.listenerUnsub = onSnapshot(q, (snapshot) => {
        const lists = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() } as ExpenseListDoc)
        );
        this.expenseLists.set(lists);
      }, (error) => {
        console.error('Expense lists listener error:', error);
      });
    });
  }

  async addExpenseList(list: Omit<ExpenseListDoc, 'id'>): Promise<string> {
    if (!this.currentUid) throw new Error('Not signed in');
    const ref = collection(this.firestore, `users/${this.currentUid}/expenseLists`);
    const docRef = await addDoc(ref, { ...list, updatedAt: Date.now() });
    return docRef.id;
  }

  async updateExpenseList(listId: string, changes: Partial<ExpenseListDoc>): Promise<void> {
    if (!this.currentUid) throw new Error('Not signed in');
    const ref = doc(this.firestore, `users/${this.currentUid}/expenseLists/${listId}`);
    await updateDoc(ref, { ...changes, updatedAt: Date.now() });
  }

  async deleteExpenseList(listId: string): Promise<void> {
    if (!this.currentUid) throw new Error('Not signed in');
    const ref = doc(this.firestore, `users/${this.currentUid}/expenseLists/${listId}`);
    await deleteDoc(ref);
  }

  async getLatestExpenseList(listId: string): Promise<ExpenseListDoc | null> {
    if (!this.currentUid) throw new Error('Not signed in');
    const { getDoc } = await import('firebase/firestore');
    const ref = doc(this.firestore, `users/${this.currentUid}/expenseLists/${listId}`);
    const snap = await getDoc(ref);
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as ExpenseListDoc) : null;
  }
}