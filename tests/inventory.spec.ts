import { test } from "../fixtures/base-test";
import products from '../data/products.json';

test.beforeEach(async ({ inventoryPage }) => {
  await inventoryPage.navigate();
});


// Scenario 6 and 7 together
const testProducts = products.slice(0, 3);  // first 3 product
test('Add multiple products and verify cart badge and Remove a product from inventory page', async ({ inventoryPage }) => {
  for (const product of testProducts) {
    await inventoryPage.addToCartAndCheckProductButtonAndBadgeNumber(product.name);
  }
  await inventoryPage.removeFromCartAndCheckProductButtonAndBadgeNumber(products[2].name);
});

// Scenario 8
test('Navigate to product detail page', async ({ inventoryPage, productDetailPage }) => {
  const targetProduct = products[0];
  await inventoryPage.productName.filter({ hasText: targetProduct.name }).click();
  await productDetailPage.verifyProductDetails(targetProduct);
});