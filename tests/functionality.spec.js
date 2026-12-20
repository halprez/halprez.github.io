const { test, expect } = require('@playwright/test');

test.describe('Website Functionality', () => {
  test('should load the main page correctly', async ({ page }) => {
    await page.goto('/');
    
    // Check if main elements are present
    await expect(page.locator('.name')).toBeVisible();
    await expect(page.locator('.role')).toBeVisible();
    await expect(page.locator('.bio')).toBeVisible();
    
    // Check navigation menu
    await expect(page.locator('.floating-menu')).toBeVisible();
    await expect(page.locator('.menu-link')).toHaveCount(5);
  });

  test('should have working navigation links', async ({ page }) => {
    await page.goto('/');
    
    // Wait for content to load
    await page.waitForSelector('.floating-menu', { timeout: 10000 });
    
    // Test navigation clicks
    const menuLinks = await page.locator('.menu-link').all();
    expect(menuLinks.length).toBeGreaterThan(0);
    
    for (const link of menuLinks) {
      const href = await link.getAttribute('href');
      if (href && href.startsWith('#')) {
        // The desktop dock auto-hides until the pointer nears the bottom edge
        const viewport = page.viewportSize();
        await page.mouse.move(viewport.width / 2, viewport.height - 10);
        await link.click();
        // Wait a bit for scroll animation
        await page.waitForTimeout(500);
      }
    }
  });

  test('should load contact icons', async ({ page }) => {
    await page.goto('/');
    
    // Wait for content to load
    await page.waitForSelector('.contact-links', { timeout: 10000 });
    
    // Check if contact links are present
    const contactLinks = await page.locator('.contact-link').count();
    expect(contactLinks).toBeGreaterThan(0);
  });

  test('should be responsive', async ({ page }) => {
    await page.goto('/');
    
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('.floating-menu')).toBeVisible();
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('.floating-menu')).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('.floating-menu')).toBeVisible();
  });
});
