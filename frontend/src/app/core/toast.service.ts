import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  toasts = signal<Toast[]>([]);

  show(message: string, kind: ToastKind = 'success') {
    const id = ++this.seq;
    this.toasts.update(list => [...list, { id, message, kind }]);
    setTimeout(() => this.dismiss(id), 3800);
  }

  dismiss(id: number) {
    this.toasts.update(list => list.filter(toast => toast.id !== id));
  }
}
