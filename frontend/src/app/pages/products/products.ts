import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <h2>Products</h2>
  <form (ngSubmit)="create()">
    <input [(ngModel)]="f.name" name="name" placeholder="Name" />
    <input [(ngModel)]="f.store" name="store" placeholder="Store" />
    <input [(ngModel)]="f.price" name="price" type="number" placeholder="Price" />
    <input [(ngModel)]="f.purchaseDate" name="purchaseDate" type="date" />
    <input [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" placeholder="Months" />
    <button>Add</button>
  </form>
  @for (p of products; track p.id) {
    <div>{{p.name}} - {{p.store}} - {{p.warrantyExpirationDate}} <button (click)="del(p.id)">Delete</button></div>
  }`
})
export class ProductsPage implements OnInit {
  private api = inject(ApiService);
  products: any[] = [];
  f: any = { name: '', store: '', price: 0, purchaseDate: '', warrantyMonths: 12 };
  ngOnInit() { this.load(); }
  load() { this.api.getProducts().subscribe(r => this.products = r); }
  create() { this.api.createProduct(this.f).subscribe(() => this.load()); }
  del(id: string) { this.api.deleteProduct(id).subscribe(() => this.load()); }
}
