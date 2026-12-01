import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <section>
    <h2>Warranties</h2>
    <div class="card filters">
      <div class="card-head">
        <div>
          <h3>Warranty overview</h3>
          <p class="hint">Check what is active, expiring soon or already expired.</p>
        </div>
      </div>
      <div class="filter-row">
        <label>View
          <select [(ngModel)]="filter" name="filter" (ngModelChange)="changeFilter()">
            <option value="all">All</option>
            <option value="expiring">Expiring</option>
            <option value="expired">Expired</option>
          </select>
        </label>
        @if (filter === 'expiring') {
          <label>Days
            <input [(ngModel)]="days" name="days" type="number" min="1" max="365" (ngModelChange)="load()" />
          </label>
        }
      </div>
      @if (error()) { <p class="error">{{error()}}</p> }
    </div>

    <div class="list">
      @for (w of warranties(); track w.productId) {
        <div class="row">
          <div class="row-main">
            <strong>{{w.productName}}</strong>
            <small class="warranty-meta">{{w.store}} · purchased {{w.purchaseDate}} · {{w.warrantyMonths}} months</small>
            <small>Expires {{w.warrantyExpirationDate}}</small>
          </div>
          <div class="row-actions">
            <button (click)="select(w.productId)">Details</button>
          </div>
        </div>
      } @empty {
        <div class="card">
          <p class="hint">No warranties in this view.</p>
        </div>
      }
    </div>

    @if (detail(); as d) {
      <div class="card detail">
        <div class="card-head">
          <div>
            <h3>{{d.productName}}</h3>
            <p class="hint">Warranty details</p>
          </div>
          <button type="button" class="danger" (click)="detail.set(null)">Close</button>
        </div>
        <dl class="detail-grid">
          <div><dt>Store</dt><dd>{{d.store}}</dd></div>
          <div><dt>Purchased</dt><dd>{{d.purchaseDate}}</dd></div>
          <div><dt>Months</dt><dd>{{d.warrantyMonths}}</dd></div>
          <div><dt>Expires</dt><dd>{{d.warrantyExpirationDate}}</dd></div>
        </dl>
      </div>
    }
  </section>`
})
export class WarrantiesPage implements OnInit {
  private api = inject(ApiService);
  warranties = signal<any[]>([]);
  filter: 'all' | 'expiring' | 'expired' = 'all';
  days = 30;
  detail = signal<any | null>(null);
  error = signal('');

  ngOnInit() { this.load(); }

  changeFilter() {
    this.detail.set(null);
    this.load();
  }

  load() {
    this.error.set('');
    const days = Number(this.days) > 0 ? Number(this.days) : 30;
    const request = this.filter === 'expiring'
      ? this.api.getExpiring(days)
      : this.filter === 'expired'
        ? this.api.getExpired()
        : this.api.getWarranties();
    request.subscribe({
      next: r => this.warranties.set(r),
      error: () => this.error.set('Could not load warranties.')
    });
  }

  select(id: string) {
    this.error.set('');
    this.api.getWarranty(id).subscribe({
      next: r => this.detail.set(r),
      error: () => this.error.set('Could not load warranty details.')
    });
  }
}
