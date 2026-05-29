import { test } from "../fixtures/base-test";
import { expect } from '@playwright/test';
import products from '../data/products.json';


// Scenario 11 and 12 together
test('Verify cart displays correct items and Continue Shopping button ', async ({ inventoryPage, headerPage, cartPage, page }) => {
  await inventoryPage.navigate();
  const targetProducts = products.slice(2, 4);  // 3rd and 4th product

  for (const product of targetProducts) {
    await inventoryPage.addToCartAndCheckProductButtonAndBadgeNumber(product.name);
  }
  await headerPage.goToCart();

  await expect(cartPage.cartItems).toHaveCount(targetProducts.length);
  for (const product of targetProducts) {
    await cartPage.verifyAddedProduct(product);
  }

  // Scenario 12
  await cartPage.continueShoppingButton.click();
  await inventoryPage.verifyIsOnPage();
  for (const product of targetProducts) {
    await expect(inventoryPage.products.filter({ hasText: product.name }).getByText('Remove')).toBeVisible();
  }

});