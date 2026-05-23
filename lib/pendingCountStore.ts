type Listener = (count: number) => void;

class PendingCountStore {
  private count = 0;
  private listeners: Listener[] = [];

  set(count: number) {
    this.count = count;
    this.listeners.forEach(fn => fn(count));
  }

  get() { return this.count; }

  subscribe(listener: Listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(fn => fn !== listener);
    };
  }
}

export const pendingCountStore = new PendingCountStore();
