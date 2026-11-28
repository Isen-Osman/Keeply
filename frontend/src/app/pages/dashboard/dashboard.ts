import { Component, inject, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true,
  template: `
  <section>
    <h2>Dashboard</h2>
    @if (s) {
      <div class="grid">
        <div class="stat"><span>Products</span><strong>{{s.totalProducts}}</strong></div>
        <div class="stat"><span>Active warranties</span><strong>{{s.activeWarranties}}</strong></div>
        <div class="stat"><span>Expiring</span><strong>{{s.expiringWarranties}}</strong></div>
        <div class="stat"><span>Expired</span><strong>{{s.expiredWarranties}}</strong></div>
        <div class="stat"><span>Open claims</span><strong>{{s.openClaims}}</strong></div>
        <div class="stat"><span>Documents</span><strong>{{s.totalDocuments}}</strong></div>
      </div>
    }
  </section>`
})
export class DashboardPage implements OnInit {
  private api = inject(ApiService); s: any;
  ngOnInit() { this.api.getDashboard().subscribe(r => this.s = r); }
}
