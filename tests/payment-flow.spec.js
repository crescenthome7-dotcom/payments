import { expect, test } from "@playwright/test";

const demoUsername = "demo_user";
const demoPassword = "Password123!";

async function signIn(page) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(demoUsername);
  await page.getByLabel("Password").fill(demoPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/payment$/);
}

test("redirects unauthenticated visitors away from payment", async ({ page }) => {
  await page.goto("/payment");
  await expect(page).toHaveURL(/\/login$/);
});

test("shows an error for invalid login credentials", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Enter both a username and password.",
  );

  await page.getByLabel("Username").fill(demoUsername);
  await page.getByLabel("Password").fill("not-the-demo-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Invalid username or password.",
  );
  await expect(page).toHaveURL(/\/login$/);
});

test("signs in and shows the payment form", async ({ page }) => {
  await signIn(page);
  await expect(
    page.getByRole("heading", { name: "Payment details" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Pay $25.00" })).toBeVisible();
});

test("validates required and malformed payment fields in the browser", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("button", { name: "Pay $25.00" }).click();

  await expect(page.getByText("Enter the name on the card.")).toBeVisible();
  await expect(page.getByText("Enter a 16-digit card number.")).toBeVisible();
  await expect(page.getByText("Enter expiry as MM/YY.")).toBeVisible();
  await expect(page.getByText("Enter a 3-digit security code.")).toBeVisible();

  await page.getByLabel("Name on card").fill("Demo User");
  await page.getByLabel("Card number").fill("1234567890123456");
  await page.getByLabel("Expiry date").fill("13/20");
  await page.getByLabel("Security code").fill("12");
  await page.getByRole("button", { name: "Pay $25.00" }).click();

  await expect(page.getByText("Enter a valid card number.")).toBeVisible();
  await expect(page.getByText("Enter expiry as MM/YY.")).toBeVisible();
  await expect(page.getByText("Enter a 3-digit security code.")).toBeVisible();
});

test("simulates payment without sending card details to the server", async ({
  page,
}) => {
  await signIn(page);

  let paymentRequestBody;
  let paymentRequestAuthorization;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/mock-payment")) {
      paymentRequestBody = request.postDataJSON();
      paymentRequestAuthorization = request.headers().authorization;
    }
  });

  await page.getByLabel("Name on card").fill("Demo User");
  await page.getByLabel("Card number").fill("4242424242424242");
  await page.getByLabel("Expiry date").fill("12/30");
  await page.getByLabel("Security code").fill("123");
  await page.getByRole("button", { name: "Pay $25.00" }).click();

  await expect(page.getByRole("status")).toContainText("Payment simulated");
  expect(paymentRequestBody).toEqual({ amountCents: 2500 });
  expect(paymentRequestAuthorization).toMatch(/^Bearer .+/);
});
