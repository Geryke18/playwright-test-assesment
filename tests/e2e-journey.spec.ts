import { test } from "../fixtures/base-test";
import { expect } from '@playwright/test';
import products from '../data/products.json';
import userData from '../data/userData.json';

test.use({ storageState: { cookies: [], origins: [] } });

test('Full purchase journey with cart modifications', async ({ app }) => {
  await app.page.goto('/');
  await app.login.login('standard_user', 'secret_sauce');
  await app.inventory.verifyIsOnPage();

  // Add multiple products
  const itemsToAdd = products.slice(0, 3);

  for (const product of itemsToAdd) {
    await app.inventory.addToCartAndCheckProductButtonAndBadgeNumber(product.name);
  }
  const numberOfItems = itemsToAdd.length;
  await expect(app.header.shoppingCartBadge).toContainText(numberOfItems.toString());

  // Remove one
  await app.inventory.removeFromCartAndCheckProductButtonAndBadgeNumber(itemsToAdd[1].name)
  const newNumberOfItems = numberOfItems - 1;
  await expect(app.header.shoppingCartBadge).toContainText(newNumberOfItems.toString());

  // Proceed through the full checkout flow
  await app.header.goToCart();
  await app.cart.verifyAddedProduct(itemsToAdd[0]);
  await app.cart.verifyAddedProduct(itemsToAdd[2]);
  await expect(app.cart.cartItems).toHaveCount(newNumberOfItems);

  await app.cart.checkoutButton.click();
  
  await app.checkout.fillInformationAndContinue(userData.validUser);

  await app.checkout.verifyOverviewProduct(products[0]);
  await app.checkout.verifyOverviewProduct(products[2]);
  await expect(app.checkout.overviewItems).toHaveCount(newNumberOfItems);

  const expectedPrices = { itemTotal: '$45.98', tax: '$3.68', total: '$49.66' };
  await app.checkout.verifyPaymentAndShippingAndPrices(expectedPrices);
  await expect(app.header.shoppingCartBadge).toContainText(newNumberOfItems.toString());
  
  // Complete the purchase
  await app.checkout.clickFinishButtonAndVerifyConfirmation();

  await app.goHomeAndVerifyEmptyCart();
});