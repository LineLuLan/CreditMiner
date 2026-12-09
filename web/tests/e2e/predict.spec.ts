import { expect, test } from "@playwright/test";

test("reference profile predicts No with a persona", async ({ page }) => {
  await page.goto("/predict");
  await page.getByRole("button", { name: "Predict", exact: true }).click();

  const result = page.getByTestId("predict-result");
  await expect(result).toBeVisible({ timeout: 15_000 });
  await expect(result).toContainText("Default probability");
  await expect(result).toContainText("Default next month: No");
  await expect(result).toContainText("Low risk");
  await expect(result).toContainText("RANDOMFOREST_COST");
  await expect(result).toContainText("Top model drivers");
  await expect(result).toContainText("Recommendation");
  await expect(result).toContainText("Nearest persona");
  await expect(result).toContainText("Revolvers, never late");
  await expect(result.getByText("Unavailable")).toHaveCount(0);
});

test("two months late on the latest statement predicts Yes and High risk", async ({ page }) => {
  await page.goto("/predict");
  await page.getByRole("combobox", { name: "September 2005" }).first().click();
  await page.getByRole("option", { name: "2 months late" }).click();
  await page.getByRole("button", { name: "Predict", exact: true }).click();

  const result = page.getByTestId("predict-result");
  await expect(result).toBeVisible({ timeout: 15_000 });
  await expect(result).toContainText("High risk");
  await expect(result).toContainText("Default next month: Yes");
});

test("age below 18 is rejected inline before any request", async ({ page }) => {
  await page.goto("/predict");
  await page.getByLabel("Age", { exact: true }).fill("17");
  let predictionRequests = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/predict")) predictionRequests++;
  });
  await page.getByRole("button", { name: "Predict", exact: true }).click();

  await expect(page.getByText("Age must be between 18 and 100")).toBeVisible();
  expect(predictionRequests).toBe(0);
  await expect(page.getByTestId("predict-result")).toHaveCount(0);
});
