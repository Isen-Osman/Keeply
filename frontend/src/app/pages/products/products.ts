import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <section>
    <h2>Products</h2>
    <form class="card form-grid" (ngSubmit)="create()">
      <label>Name
        <input [(ngModel)]="f.name" name="name" required placeholder="Name" />
      </label>
      <label>Store
        <input [(ngModel)]="f.store" name="store" placeholder="Store" />
      </label>
      <label>Price
        <input [(ngModel)]="f.price" name="price" type="number" placeholder="Price" />
      </label>
      <label>Purchase date
        <input [(ngModel)]="f.purchaseDate" name="purchaseDate" type="date" />
      </label>
      <label>Warranty (months)
        <input [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" placeholder="Months" />
      </label>
      <button>Add product</button>
    </form>
    <div class="list">
      @for (p of products; track p.id) {
        <div class="row">
          <div class="row-main">
            <strong>{{p.name}}</strong>
            <small>{{p.store}} · warranty until {{p.warrantyExpirationDate}}</small>
          </div>
          <button class="danger" (click)="del(p.id)">Delete</button>
        </div>
      } @empty {
        <p class="hint">No products yet.</p>
      }
    </div>
  </section>`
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
