import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <section>
    <h2>Products</h2>
    <form class="card form-grid product-form" (ngSubmit)="save()">
      <label>Name
        <input [(ngModel)]="f.name" name="name" required placeholder="Name" />
      </label>
      <label>Store
        <input [(ngModel)]="f.store" name="store" required placeholder="Store" />
      </label>
      <label>Price
        <input [(ngModel)]="f.price" name="price" type="number" min="0" placeholder="Price" />
      </label>
      <label>Purchased
        <input [(ngModel)]="f.purchaseDate" name="purchaseDate" type="date" required />
      </label>
      <label>Months
        <input [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" min="0" max="600" placeholder="Months" />
      </label>
      <div class="form-actions">
        <button type="submit">{{ editingId ? 'Save changes' : 'Add product' }}</button>
        @if (editingId) {
          <button type="button" class="danger" (click)="cancel()">Cancel</button>
        }
      </div>
    </form>
    <div class="list">
      @for (p of products; track p.id) {
        <div class="row">
          <div class="row-main">
            <strong>{{p.name}}</strong>
            <small>{{p.store}} · warranty until {{p.warrantyExpirationDate}}</small>
          </div>
          <div class="row-actions">
            <button (click)="edit(p)">Edit</button>
            <button class="danger" (click)="del(p.id)">Delete</button>
          </div>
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
  f: any = this.emptyForm();
  editingId: string | null = null;

  ngOnInit() { this.load(); }
  load() { this.api.getProducts().subscribe(r => this.products = r); }
  save() {
    const request = this.editingId
      ? this.api.updateProduct(this.editingId, this.f)
      : this.api.createProduct(this.f);
    request.subscribe(() => { this.cancel(); this.load(); });
  }
  edit(p: any) {
    this.editingId = p.id;
    this.f = {
      name: p.name,
      store: p.store,
      price: p.price,
      purchaseDate: p.purchaseDate,
      warrantyMonths: p.warrantyMonths,
    };
  }
  cancel() {
    this.editingId = null;
    this.f = this.emptyForm();
  }
  del(id: string) {
    this.api.deleteProduct(id).subscribe(() => {
      if (this.editingId === id) this.cancel();
      this.load();
    });
  }
  private emptyForm() { return { name: '', store: '', price: 0, purchaseDate: '', warrantyMonths: 12 }; }
}
