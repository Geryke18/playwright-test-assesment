import { test } from "../fixtures/base-test";
import { expect } from '@playwright/test';
import products from '../data/products.json';
import userData from '../data/userData.json';

test.beforeEach(async ({ app }) => {
  await app.inventory.navigate();
  await app.inventory.addToCartAndCheckProductButtonAndBadgeNumber(products[0].name);
  await app.header.goToCart();
  await app.cart.checkoutButton.click(); 
});


test('Complete checkout – happy path', async ({ app }) => {
  const user = userData.validUser;

  await app.checkout.fillInformationAndContinue(user);

  await app.checkout.verifyOverviewProduct(products[0]);
  const expectedPrices = { itemTotal: '$29.99', tax: '$2.40', total: '$32.39' };
  await app.checkout.verifyPricesAndPaymentAndShipping(expectedPrices);
  
  await app.checkout.clickFinishButtonAndVerifyConfirmation();

  await app.goHomeAndVerifyEmptyCart();
});


const validationTests = [
  { data: userData.missingFirstName, error: 'Error: First Name is required' },
  { data: userData.missingLastName, error: 'Error: Last Name is required' },
  { data: userData.missingPostalCode, error: 'Error: Postal Code is required' }
];

for (const { data, error } of validationTests) {
  test(`Checkout validation – missing required fields: ${error}`, async ({ checkoutPage, page }) => {
    await checkoutPage.fillInformationAndContinue(data);
    
    await checkoutPage.verifyValidationError(error);
  });
}

test('Cancel checkout returns to cart', async ({ app }) => {
  await app.checkout.cancelButton.click();

  await app.cart.verifyIsOnPage();
  await expect(app.header.shoppingCartBadge).toContainText('1');
  await expect(app.cart.cartItems).toHaveCount(1);
});