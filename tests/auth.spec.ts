import { test } from "../fixtures/base-test";

test.use({ storageState: { cookies: [], origins: [] } });

test.beforeEach(async ({ page }) => {
  await page.goto('');
});


test('Login with empty credentials', async ({ loginPage }) => {
  await loginPage.login('', '');
  await loginPage.checkLoginErrorFeedbacks('Epic sadface: Username is required');
});

test('Login with invalid password', async ({ loginPage }) => {
  await loginPage.login('standard_user', 'wrong_password');
  await loginPage.checkLoginErrorFeedbacks('Epic sadface: Username and password do not match any user in this service');
});

test('Login with locked-out user', async ({ loginPage, inventoryPage }) => {
  await loginPage.login('locked_out_user', 'secret_sauce');
  await loginPage.checkLoginErrorFeedbacks('Epic sadface: Sorry, this user has been locked out.');

  await inventoryPage.navigate();
  await loginPage.checkLoginErrorFeedbacks("Epic sadface: You can only access '/inventory.html' when you are logged in.");
});
