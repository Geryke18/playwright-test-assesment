import { type Locator, type Page, expect } from '@playwright/test';
import { type UserData } from '../types/userData.types';
import { type ProductData } from '../types/product.types';

export type CheckoutPrices = {
  itemTotal: string;
  tax: string;
  total: string;
};

export class CheckoutPage {
  readonly page: Page;
  
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  readonly overviewItems: Locator;
  readonly paymentInfo: Locator;
  readonly shippingInfo: Locator;
  readonly itemTotalPrice: Locator;
  readonly taxPrice: Locator;
  readonly totalPrice: Locator;

  readonly finishButton: Locator;
  readonly completeHeader: Locator;
  readonly backHomeButton: Locator;

  private readonly stepOneURL = '/checkout-step-one.html';
  private readonly stepTwoURL = '/checkout-step-two.html';
  private readonly completeURL = '/checkout-complete.html';

  constructor(page: Page) {
    this.page = page;
    
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');

    this.overviewItems = page.getByTestId('inventory-item');
    this.paymentInfo = page.getByTestId('payment-info-value');
    this.shippingInfo = page.getByTestId('shipping-info-value');
    this.itemTotalPrice = page.getByTestId('subtotal-label');
    this.taxPrice = page.getByTestId('tax-label');
    this.totalPrice = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    this.completeHeader = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async fillInformationAndContinue(user: UserData) {
    await expect(this.page).toHaveURL(this.stepOneURL);
    if (user.firstName) await this.firstNameInput.fill(user.firstName);
    if (user.lastName) await this.lastNameInput.fill(user.lastName);
    if (user.postalCode) await this.postalCodeInput.fill(user.postalCode);
    await this.continueButton.click();
  }

  async verifyValidationError(expectedError: string) {
    await expect(this.page).toHaveURL(this.stepOneURL);
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expectedError);
  }

  async verifyOverviewProduct(product: ProductData) {
    await expect(this.page).toHaveURL(this.stepTwoURL);
    const overviewRow = this.overviewItems.filter({ hasText: product.name });
    
    await expect.soft(overviewRow).toBeVisible();
    await expect.soft(overviewRow.getByTestId('inventory-item-desc')).toContainText(product.description);
    await expect.soft(overviewRow.getByTestId('inventory-item-price')).toContainText(product.price);
    await expect.soft(overviewRow.getByTestId('item-quantity')).toContainText('1');
  }

  async verifyPricesAndPaymentAndShipping(
    prices: CheckoutPrices,
    expectedPaymentInfo = 'SauceCard #31337',
    expectedShippingInfo = 'Free Pony Express Delivery!'
  ) {
    await expect(this.page).toHaveURL(this.stepTwoURL);
    await expect(this.paymentInfo).toContainText(expectedPaymentInfo);
    await expect(this.shippingInfo).toContainText(expectedShippingInfo);
    await expect(this.itemTotalPrice).toContainText('Item total: ' + prices.itemTotal);
    await expect(this.taxPrice).toContainText('Tax: ' + prices.tax);
    await expect(this.totalPrice).toContainText('Total: ' + prices.total);
  }

  async clickFinishButtonAndVerifyConfirmation() {
    await this.finishButton.click();
    await expect(this.page).toHaveURL(this.completeURL);
    await expect(this.completeHeader).toContainText('Thank you for your order!');
  }

}