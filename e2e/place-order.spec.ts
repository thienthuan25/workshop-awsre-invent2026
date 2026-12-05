import { test, expect } from "@playwright/test";

test.describe("Place an order end-to-end", () => {
  test("full purchase flow", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    // 0. Clear localStorage so cart starts fresh
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());

    // 1. Home page shows 10 products
    await page.waitForLoadState("networkidle");
    const productLinks = page.locator('a[href^="/products/"]');
    await expect(productLinks).toHaveCount(10, { timeout: 10000 });

    // 2. Open Google Pixel 6 (d05)
    await page.goto("/products/d05");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toContainText("Google Pixel 6");

    // 3. Add 1 to cart
    await page.click("button:has-text('Thêm vào giỏ')");
    await expect(page.locator("text=Đã thêm vào giỏ")).toBeVisible({ timeout: 5000 });

    // 4. Go to cart
    await page.goto("/cart");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=Google Pixel 6")).toBeVisible();

    // Increase qty to 2 by clicking +
    await page.click("button:has-text('+')");
    // Wait for badge to show 2
    await expect(page.locator("header")).toContainText("2", { timeout: 5000 });

    // 5. Click Thanh toán
    await page.click("button:has-text('Thanh toán')");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toContainText("Thanh toán");

    // 6. Fill form
    await page.fill('input[name="name"]', "Nguyễn Thị An");
    await page.fill('input[name="phone"]', "0901234567");
    await page.fill('input[name="email"]', "an@example.com");
    await page.fill('input[name="address"]', "123 Đường Láng, Hà Nội");

    // 7. Place order
    await page.click("button[type='submit']");
    await page.waitForLoadState("networkidle");

    // 8. Confirmation page
    await expect(page.locator("text=Đặt hàng thành công")).toBeVisible({ timeout: 10000 });
    const codeText = await page.locator("text=/TO-[A-Z0-9]{6}/").textContent({ timeout: 5000 });
    expect(codeText).toMatch(/TO-[A-Z0-9]{6}/);
    const orderCode = codeText!.trim();

    // 9. Admin orders page shows the order
    await page.goto("/admin/orders");
    await page.waitForLoadState("networkidle");
    await expect(page.locator(`text=${orderCode}`)).toBeVisible({ timeout: 5000 });

    // 10. Product d05 stock reduced to 6 (started at 8, bought 2)
    await page.goto("/products/d05");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=Còn 6 sản phẩm")).toBeVisible({ timeout: 5000 });

    // 11. No console errors
    const realErrors = consoleErrors.filter(
      (e) => !e.includes("favicon") && !e.includes("React DevTools")
    );
    expect(realErrors).toHaveLength(0);
  });
});
