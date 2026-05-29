import { type Locator, type Page, expect } from '@playwright/test';

export class HeaderPage {
  readonly page: Page;
  readonly shoppingCartButton: Locator;
  readonly shoppingCartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutButton: Locator;
  readonly goToProductsButton: Locator;

  private readonly cartURL = '/cart.html';

  constructor(page: Page) {
    this.page = page;
    this.shoppingCartButton = page.getByTestId('shopping-cart-link');
    this.shoppingCartBadge =  page.getByTestId('shopping-cart-badge');
    this.menuButton =  page.getByRole('button', { name: 'Open Menu' });
    this.logoutButton =  page.getByTestId('logout-sidebar-link');
    this.goToProductsButton =  page.getByTestId('inventory-sidebar-link');
  }

  async logout(){
    await this.menuButton.click();
    await this.logoutButton.click();
  }

  async goToProducts(){
    await this.menuButton.click();
    await this.goToProductsButton.click();
  }

  async goToCart(){
    await this.shoppingCartButton.click();
    await expect(this.page).toHaveURL(this.cartURL);
  }
  
}