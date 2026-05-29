import { type Locator, type Page, expect } from '@playwright/test';
import { type ProductData } from '../types/product.types';

export class CartPage {
  readonly page: Page;
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  private readonly URL = '/cart.html';

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByTestId('title');
    this.cartItems = page.getByTestId('inventory-item');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async verifyIsOnPage(){
    await this.page.waitForURL(this.URL);
    await expect(this.title).toContainText('Your Cart');
  }

  async  verifyAddedProduct(product: ProductData) {
    const cartRow = this.cartItems.filter({ hasText: product.name });
    
    await expect.soft(cartRow).toBeVisible();
    await expect.soft(cartRow.getByTestId('inventory-item-desc')).toContainText(product.description);
    await expect.soft(cartRow.getByTestId('inventory-item-price')).toContainText(product.price);
    await expect.soft(cartRow.getByTestId('item-quantity')).toContainText('1');
  }

}