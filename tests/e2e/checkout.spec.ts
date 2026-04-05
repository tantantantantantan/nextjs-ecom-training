import { test, expect } from "@playwright/test";

test.describe("E2E: Browse → Add to Cart → Checkout → Order Success", () => {
  test("user can browse products, add to cart, and complete checkout", async ({ page }) => {
    // Visit products page
    await page.goto("/products");
    await expect(page.locator("h1")).toContainText("Products");

    // Click on first product
    const firstProductLink = page.locator('[data-testid^="product-link-"]').first();
    await firstProductLink.click();

    // On product detail page, add to cart
    await page.waitForSelector('[data-testid="add-to-cart-button"]');
    await page.click('[data-testid="add-to-cart-button"]');

    // Wait for success message
    await expect(page.locator("text=Added to cart")).toBeVisible({ timeout: 5000 });

    // Navigate to cart
    await page.goto("/cart");
    await expect(page.locator("h1")).toContainText("Cart");

    // Cart should have items - go to checkout
    await page.click('[data-testid="checkout-link"]');

    // Fill checkout form
    await page.fill('[data-testid="checkout-email"]', "test@example.com");
    await page.fill('[data-testid="checkout-name"]', "Test User");
    await page.fill('[data-testid="checkout-address"]', "123 Main St");
    await page.fill('[data-testid="checkout-city"]', "Bangkok");
    await page.fill('[data-testid="checkout-postal"]', "10100");
    await page.fill('[data-testid="checkout-country"]', "Thailand");

    // Place order
    await page.click('[data-testid="place-order-button"]');

    // Expect order success page
    await expect(page.locator('[data-testid="order-success-heading"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-testid="order-success-heading"]')).toContainText("Order Placed Successfully");
  });
});
