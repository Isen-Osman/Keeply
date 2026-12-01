import { Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true,
  template: `
  <section>
    <h2>Dashboard</h2>
    @if (s(); as summary) {
      <div class="grid">
        <div class="stat"><span>Products</span><strong>{{summary.totalProducts}}</strong></div>
        <div class="stat"><span>Active warranties</span><strong>{{summary.activeWarranties}}</strong></div>
        <div class="stat"><span>Expiring</span><strong>{{summary.expiringWarranties}}</strong></div>
        <div class="stat"><span>Expired</span><strong>{{summary.expiredWarranties}}</strong></div>
        <div class="stat"><span>Open claims</span><strong>{{summary.openClaims}}</strong></div>
        <div class="stat"><span>Documents</span><strong>{{summary.totalDocuments}}</strong></div>
      </div>
    }
  </section>`
})
export class DashboardPage implements OnInit {
  private api = inject(ApiService);
  s = signal<any | null>(null);
  ngOnInit() { this.api.getDashboard().subscribe(r => this.s.set(r)); }
}
