import { test as setup } from "../fixtures/base-test";

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page, loginPage, inventoryPage}) => {
  await page.goto('');

  await loginPage.login('standard_user', 'secret_sauce');
  await inventoryPage.verifyIsOnPage();

  await page.context().storageState({ path: authFile });
});