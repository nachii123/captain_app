import type { Order } from '@/data/mockData';

export interface TableInput {
  id: string;
  number: string;
  guestCount?: number;
  guestName?: string;
  guestPhone?: string;
}

interface StoreInput {
  table: TableInput;
  order: Order | null;
}

type Listener = () => void;

class OrderStore {
  input: StoreInput | null = null;
  private pendingUpdate: Order | null = null;
  private listeners: Listener[] = [];

  setInput(input: StoreInput): void {
    this.input = input;
  }

  setPendingUpdate(order: Order): void {
    this.pendingUpdate = order;
    this.listeners.forEach(fn => fn());
  }

  consumeUpdate(): Order | null {
    const val = this.pendingUpdate;
    this.pendingUpdate = null;
    return val;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(fn => fn !== listener);
    };
  }
}

export const orderStore = new OrderStore();
