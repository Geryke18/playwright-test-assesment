import { type Locator, type Page, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessageBox: Locator;
  readonly usernameErrorIndicator: Locator;
  readonly passwordErrorIndicator: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessageBox = page.getByTestId('error');
    this.usernameErrorIndicator = page.locator('.form_group').filter({ has: this.usernameInput }).locator('svg');
    this.passwordErrorIndicator = page.locator('.form_group').filter({ has: this.passwordInput }).locator('svg');
  }

  async login(username: string, password: string) {
    await this.usernameInput.click();
    await this.usernameInput.fill(username);
    await this.passwordInput.click();
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async checkLoginErrorFeedbacks(errorMessage: string) {
    await expect(this.page).toHaveURL('/');
    await expect.soft(this.usernameErrorIndicator).toBeVisible();
    await expect.soft(this.passwordErrorIndicator).toBeVisible();
    await expect(this.errorMessageBox).toContainText(errorMessage);
  }

}