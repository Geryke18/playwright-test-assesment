import { type Page, expect } from '@playwright/test';
import { LoginPage } from './login.page';
import { InventoryPage } from './inventory.page';
import { CartPage } from './cart.page';
import { CheckoutPage } from './checkout.page';
import { HeaderPage } from'../pages/header.page';
import { ProductDetailPage } from '../pages/product-detail.page';

export class SauceDemoApp {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get login() { return new LoginPage(this.page); }
  get inventory() { return new InventoryPage(this.page); }
  get cart() { return new CartPage(this.page); }
  get checkout() { return new CheckoutPage(this.page); }
  get header() { return new HeaderPage(this.page); }
  get productDetail() { return new ProductDetailPage(this.page); }

  async goHomeAndVerifyEmptyCart() {
    await this.checkout.backHomeButton.click();
    
    await expect(this.inventory.title).toContainText('Products');
    await expect(this.inventory.headerPage.shoppingCartBadge).not.toBeVisible();
    await this.inventory.headerPage.shoppingCartButton.click();
    await expect(this.cart.cartItems).toHaveCount(0);
  }
}