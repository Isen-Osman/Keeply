import { Component, inject, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true,
  template: `
  <h2>Dashboard</h2>
  @if (s) {
    <div>Products: {{s.totalProducts}}</div>
    <div>Active warranties: {{s.activeWarranties}}</div>
    <div>Expiring: {{s.expiringWarranties}}</div>
    <div>Expired: {{s.expiredWarranties}}</div>
    <div>Open claims: {{s.openClaims}}</div>
    <div>Documents: {{s.totalDocuments}}</div>
  }`
})
export class DashboardPage implements OnInit {
  private api = inject(ApiService); s: any;
  ngOnInit() { this.api.getDashboard().subscribe(r => this.s = r); }
}
