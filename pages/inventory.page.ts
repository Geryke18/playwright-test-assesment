import { type Locator, type Page, expect } from '@playwright/test';
import { HeaderPage } from'../pages/header.page';

export class InventoryPage {
  readonly page: Page;
  readonly headerPage: HeaderPage;
  readonly title: Locator;
  readonly products: Locator;
  readonly productName: Locator;

  private readonly URL = '/inventory.html';

  constructor(page: Page) {
    this.page = page;
    this.headerPage = new HeaderPage(page);
    this.title = page.getByTestId('title');
    this.products = page.getByTestId('inventory-item');
    this.productName = page.getByTestId('inventory-item-name');
  }

  async navigate() {
    await this.page.goto(this.URL);
  }

  async verifyIsOnPage(){
    await this.page.waitForURL(this.URL);
    await expect(this.title).toContainText('Products');
  }

  async addToCartAndCheckProductButtonAndBadgeNumber(productName: string) {
    const isBadgeVisible = await this.headerPage.shoppingCartBadge.isVisible();
    const currentCartBadgeNumber = isBadgeVisible ? Number(await this.headerPage.shoppingCartBadge.textContent()) : 0;
    const afterAddCartBadgeNumber = currentCartBadgeNumber + 1;

    await this.products.filter({ hasText: productName }).getByText('Add to cart').click();
    await expect(this.products.filter({ hasText: productName }).getByText('Remove')).toBeVisible();
    await expect(this.headerPage.shoppingCartBadge).toContainText(`${afterAddCartBadgeNumber}`);
  }

  async removeFromCartAndCheckProductButtonAndBadgeNumber(productName: string) {
    await expect(this.headerPage.shoppingCartBadge).toBeVisible();
    const currentCartBadgeNumber = Number(await this.headerPage.shoppingCartBadge.textContent());
    const afterRemoveCartBadgeNumber = currentCartBadgeNumber - 1;

    await this.products.filter({ hasText: productName }).getByText('Remove').click();
    await expect(this.products.filter({ hasText: productName }).getByText('Add to cart')).toBeVisible();
    if (afterRemoveCartBadgeNumber){
      await expect(this.headerPage.shoppingCartBadge).toContainText(`${afterRemoveCartBadgeNumber}`);
    } else {
      await expect(this.headerPage.shoppingCartBadge).not.toBeVisible();
    }
  }

}