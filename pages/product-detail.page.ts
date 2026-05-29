import { type Locator, type Page, expect, test } from '@playwright/test';
import { type ProductData } from '../types/product.types';

export class ProductDetailPage {
  readonly page: Page;
  readonly productName: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productName = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.image = page.locator('img.inventory_details_img');
    this.addToCartButton = page.getByRole('button').getByText('Add to cart');
  }

  async verifyProductDetails(product: ProductData) {
    await expect.soft(this.productName).toContainText(product.name);
    await expect.soft(this.description).toContainText(product.description);
    await expect.soft(this.price).toContainText(product.price);
    await expect.soft(this.addToCartButton).toBeVisible();
    await expect.soft(this.image).toHaveAttribute('alt', product.name);
    const isHeadless = test.info().config.projects[0].use.headless !== false;
    if (isHeadless) {
      await expect(this.image).toHaveScreenshot(`${product.name.toLowerCase().replace(/ /g, '-')}.png`, {
        threshold: 0.1,
        maxDiffPixelRatio: 0.0004,
      });
    }
  }
}