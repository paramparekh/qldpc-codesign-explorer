import { test, expect, type Page, type Locator } from "@playwright/test";
import { readFile } from "node:fs/promises";

// Exercise actual tab order instead of programmatically focusing controls.
async function keyboardActivate(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let tabs = 0; tabs < 100; tabs++) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      await page.keyboard.press("Enter");
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error("Control could not be reached with Tab within 100 steps");
}

test("keyboard navigation completes the manual workflow without pointer input", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("heading", { name: "Selected code" }).waitFor();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await keyboardActivate(page, page.getByRole("button", { name: "Save setup", exact: true }));
  await keyboardActivate(page, page.getByRole("button", { name: "Continue to error selection" }));
  await keyboardActivate(page, page.getByRole("button", { name: "Qubit 1, currently I; apply X", exact: true }));
  await expect(page.getByRole("button", { name: "Qubit 1, currently X; apply X", exact: true })).toBeVisible();
  await keyboardActivate(page, page.getByRole("button", { name: "Save error selection", exact: true }));
  await keyboardActivate(page, page.getByRole("button", { name: "Continue to Observe" }));
  await page.getByRole("heading", { name: "Observation summary" }).waitFor();
  await keyboardActivate(page, page.getByRole("button", { name: "Trace Z1 on qubits" }));
  await expect(page.getByLabel("Qubit 1: X", { exact: true })).toHaveClass(/qubit-in-check/);
  await keyboardActivate(page, page.getByRole("button", { name: "Continue to Decode" }));
  await expect(page.getByRole("heading", { name: "Logical information preserved" })).toBeVisible();
  await keyboardActivate(page, page.getByRole("button", { name: "Continue to Results" }));
  await expect(page.getByRole("heading", { name: "Compare several error probabilities" })).toBeVisible();
});

test("invalid batch settings prevent submission and recover after correction", async ({ page }) => {
  await reachObserve(page);
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await page.getByRole("button", { name: "Continue to Results" }).click();
  const probabilities = page.getByRole("textbox", { name: "Physical error probabilities" });
  const start = page.getByRole("button", { name: "Start batch experiment" });
  let submissions = 0;
  page.on("request", request => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/experiments") submissions++;
  });
  for (const [invalid, message] of [
    ["", "Enter at least one physical error probability."],
    ["abc", "Enter probabilities as numbers separated by commas."],
    ["-0.1", "Each probability must be between 0 and 0.5."],
    ["0.6", "Each probability must be between 0 and 0.5."],
    ["0.1, 0.1", "Enter unique probabilities in increasing order."],
    ["0.2, 0.1", "Enter unique probabilities in increasing order."],
    [Array.from({ length: 26 }, (_, i) => i / 100).join(","), "Use no more than 25 probability points in one run."],
    ["0.1,,0.2", "Enter a number between each comma; remove any extra commas."]
  ]) {
    await probabilities.fill(invalid);
    await expect(start).toBeDisabled();
    await expect(probabilities).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#probability-error")).toHaveText(message);
    await expect(page.getByText("Correct the marked fields to continue", { exact: true })).toBeVisible();
  }
  expect(submissions).toBe(0);
  await probabilities.fill("0");
  const seed = page.getByRole("spinbutton", { name: "Random seed" });
  await seed.fill("");
  await expect(start).toBeDisabled();
  await expect(page.locator("#seed-error")).toContainText("non-negative whole-number seed");
  await seed.fill("42");
  const trials = page.getByRole("spinbutton", { name: "Trials per probability" });
  await trials.fill("0");
  await expect(start).toBeDisabled();
  await expect(page.locator("#trials-error")).toContainText("1 to 100,000");
  await page.getByRole("spinbutton", { name: "Trials per probability" }).fill("1");
  await start.click();
  await expect(page.getByText("Run complete", { exact: true })).toBeVisible();
  expect(submissions).toBe(1);
});

test("all workflow stages fit a narrow viewport and editing removes stale outcomes", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const checkWidth = async (stage: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), stage).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`${stage}-mobile.png`), fullPage: true });
  };
  await page.goto("/");
  await page.getByRole("heading", { name: "Selected code" }).waitFor();
  await checkWidth("configure");
  await page.getByRole("button", { name: "Save setup", exact: true }).click();
  await page.getByRole("button", { name: "Continue to error selection" }).click();
  await page.getByRole("button", { name: "Qubit 1, currently I; apply X", exact: true }).click();
  await checkWidth("inject");
  await page.getByRole("button", { name: "Save error selection", exact: true }).click();
  await page.getByRole("button", { name: "Continue to Observe" }).click();
  await page.getByRole("heading", { name: "Observation summary" }).waitFor();
  await checkWidth("observe");
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await expect(page.getByRole("heading", { name: "Logical information preserved" })).toBeVisible();
  await checkWidth("decode");
  await page.getByRole("button", { name: "Continue to Results" }).click();
  await checkWidth("results-setup");
  await page.getByRole("button", { name: "Back to Decode" }).click();
  await page.getByRole("button", { name: "Back to Observe" }).click();
  await page.getByRole("button", { name: "Back to error selection" }).first().click();
  await page.getByRole("button", { name: "Change errors", exact: true }).click();
  await expect(page.getByRole("button", { name: "Continue to Observe" })).toHaveCount(0);
  await page.getByRole("button", { name: "Clear all", exact: true }).click();
  await page.getByRole("button", { name: "Save with no errors", exact: true }).click();
  await page.getByRole("button", { name: "Continue to Observe" }).click();
  await page.getByRole("heading", { name: "Observation summary" }).waitFor();
  await expect(page.getByLabel("Qubit 1: I", { exact: true })).toBeVisible();
  const summary = page.getByRole("region", { name: "Observation summary" });
  await expect(summary.getByText("Errors", { exact: true }).locator("..").locator("strong")).toHaveText("0");
  await expect(summary.getByText("Total signals", { exact: true }).locator("..").locator("strong")).toHaveText("0");
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await expect(page.getByRole("heading", { name: "Logical information preserved" })).toBeVisible();
  await expect(page.getByText("Correction weight", { exact: true }).locator("..").locator("strong")).toHaveText("0");
});

async function reachObserve(page: Page, errors: number[] = []) {
  await page.goto("/");
  await page.getByRole("heading", { name: "Selected code" }).waitFor();
  await page.getByRole("button", { name: "Save setup", exact: true }).click();
  await page
    .getByRole("button", { name: "Continue to error selection" })
    .click();
  for (const qubit of errors)
    await page
      .getByRole("button", {
        name: `Qubit ${qubit}, currently I; apply X`,
        exact: true,
      })
      .click();
  await page
    .getByRole("button", {
      name: errors.length ? "Save error selection" : "Save with no errors",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Continue to Observe" }).click();
  await page.getByRole("heading", { name: "Observation summary" }).waitFor();
}

test("real workflow compares decoders, downloads reproducible results, and reopens saved failures", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await reachObserve(page, [1]);
  await page.getByRole("button", { name: "Trace Z1 on qubits" }).click();
  await expect(page.getByLabel("Qubit 1: X", { exact: true })).toHaveClass(
    /qubit-in-check/,
  );
  await page.screenshot({
    path: testInfo.outputPath("observe-desktop.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await expect(
    page.getByRole("heading", { name: "Logical information preserved" }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Decoder", exact: true })
    .selectOption("bp-osd-css-v1");
  await expect(
    page.getByRole("heading", { name: "BP+OSD CSS decoder" }),
  ).toBeVisible();
  await expect(page.getByText("Not enumerated by BP+OSD")).toHaveCount(2);
  await page.screenshot({
    path: testInfo.outputPath("decode-desktop.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Continue to Results" }).click();
  await page
    .getByRole("combobox", { name: "Decoder", exact: true })
    .selectOption("exact-css-min-weight-v1");
  await page
    .getByRole("textbox", { name: "Physical error probabilities" })
    .fill("0, 0.1, 0.3");
  await page
    .getByRole("spinbutton", { name: "Trials per probability" })
    .fill("60");
  await page.getByRole("spinbutton", { name: "Random seed" }).fill("42");
  await page.getByRole("button", { name: "Start batch experiment" }).click();
  await expect(
    page.getByRole("heading", { name: "Where decoder outcomes differ" }),
  ).toBeVisible({ timeout: 30_000 });
  await page.getByText("Show result values", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Batch experiment values" })
      .getByRole("row"),
  ).toHaveCount(7);

  const jsonDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download JSON" }).click();
  const downloaded = await jsonDownload;
  const payload = JSON.parse(
    await readFile((await downloaded.path())!, "utf8"),
  );
  expect(payload.result.total_trials_completed).toBe(180);
  expect(payload.result.comparison.decoder_id).toBe("bp-osd-css-v1");
  expect(typeof payload.result.saved_failures[0].trial_seed).toBe("string");
  const csvDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download CSV" }).click();
  expect(await readFile((await (await csvDownload).path())!, "utf8")).toContain(
    "bp-osd-css-v1",
  );
  await page.screenshot({
    path: testInfo.outputPath("results-desktop.png"),
    fullPage: true,
  });

  await page.getByText("Failure 1", { exact: true }).first().click();
  await page
    .getByRole("button", { name: "Inspect this error in Observe" })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Observation summary" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Return to saved results" }).click();
  await expect(
    page.getByRole("heading", { name: "Where decoder outcomes differ" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Set up another run", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: /seed 42.*Decoder comparison/ }).first(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /seed 42.*Decoder comparison/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Where decoder outcomes differ" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("results-mobile.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("explains stabilizer success and silent logical failure", async ({
  page,
}) => {
  await reachObserve(page, [1, 4]);
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await expect(
    page.getByRole("heading", { name: "Logical information preserved" }),
  ).toBeVisible();
  await expect(
    page.getByText("Stabilizer — logical state preserved", { exact: true }),
  ).toBeVisible();
  await reachObserve(page, [1, 2]);
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await expect(
    page.getByRole("heading", { name: "Logical decoding failure" }),
  ).toBeVisible();
  await expect(
    page.getByText("Residual signals", { exact: true }).locator(".."),
  ).toContainText("0");
});

test("reports a lost polling connection and exports a cancelled comparison", async ({ page }) => {
  await reachObserve(page);
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await page.getByRole("button", { name: "Continue to Results" }).click();
  await page.getByRole("textbox", { name: "Physical error probabilities" }).fill("0.3");
  await page.getByRole("spinbutton", { name: "Trials per probability" }).fill("100000");
  await page.route("**/api/experiments/*", (route) => route.request().method() === "GET" ? route.abort() : route.continue());
  await page.getByRole("button", { name: "Start batch experiment" }).click();
  await expect(page.getByRole("alert")).toContainText("Connection lost. Retrying automatically");
  await page.unroute("**/api/experiments/*");
  await page.getByRole("button", { name: "Stop experiment", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Logical-error rate by physical error probability" })).toBeVisible();
  await expect(page.getByText("Run stopped", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download JSON" }).click();
  const result = JSON.parse(await readFile((await (await download).path())!, "utf8")).result;
  expect(result.cancelled).toBe(true);
  expect(result.total_trials_completed).toBeLessThan(100000);
  expect(result.comparison.total_trials_completed).toBe(result.total_trials_completed);
});


test("learner help, example presets, undo, and compact checks work together", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.getByRole("heading", { name: "Selected code" }).waitFor();
  await page.screenshot({ path: testInfo.outputPath("configure-improved-desktop.png") });
  await page.getByText("Help: terms and guided examples", { exact: true }).click();
  await page.getByRole("searchbox", { name: "Search terms" }).fill("Wilson");
  await expect(page.locator(".term-count")).toContainText("1 terms found");
  await expect(page.locator(".learning-glossary")).toContainText("Zero observed failures");
  await page.getByRole("searchbox", { name: "Search terms" }).fill("no-match-word");
  await expect(page.locator(".term-count")).toContainText("0 terms found");
  await page.getByText("Help: terms and guided examples", { exact: true }).click();
  await page.getByRole("button", { name: "Save setup", exact: true }).click();
  await page.getByRole("button", { name: "Continue to error selection" }).click();
  for (const [preset, outcome] of [["Single error", "Logical information preserved"], ["Stabilizer success", "Logical information preserved"], ["Logical failure", "Logical decoding failure"]]) {
    await page.getByRole("button", { name: preset, exact: true }).click();
    await page.getByRole("button", { name: "Clear all", exact: true }).click();
    await expect(page.getByRole("button", { name: "Qubit 1, currently I; apply X", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Undo error edit" }).click();
    await expect(page.getByRole("button", { name: "Qubit 1, currently X; apply X", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Save error selection", exact: true }).click();
    await page.getByRole("button", { name: "Continue to Observe" }).click();
    await page.getByRole("heading", { name: "Observation summary" }).waitFor();
    const summary = page.getByRole("region", { name: "Observation summary" });
    expect(await summary.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector(".check-groups")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await expect(page.getByRole("button", { name: "Trace X1 on qubits" })).toHaveCount(0);
    await page.getByRole("button", { name: "Show all x-type checks" }).click();
    await page.getByRole("button", { name: "Trace X1 on qubits" }).click();
    await expect(page.getByLabel("Qubit 1: X", { exact: true })).toHaveClass(/qubit-in-check/);
    await page.getByRole("button", { name: "Hide quiet x-type checks" }).click();
    if (preset === "Single error") {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: testInfo.outputPath("observe-improved-mobile.png"), fullPage: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.setViewportSize({ width: 1440, height: 1000 });
    }
    await page.getByRole("button", { name: "Continue to Decode" }).click();
    await expect(page.getByRole("heading", { name: outcome, exact: true })).toBeVisible();
    if (preset === "Stabilizer success") await expect(page.getByText("Stabilizer \u2014 logical state preserved", { exact: true })).toBeVisible();
    if (preset === "Logical failure") await expect(page.getByText("Residual signals", { exact: true }).locator("..")).toContainText("0");
    await page.getByRole("button", { name: "Back to Observe" }).click();
    await page.getByRole("button", { name: "Back to error selection" }).first().click();
    await page.getByRole("button", { name: "Change errors", exact: true }).click();
  }
});

test("undo setup restores saved error and new setup clears stale results", async ({ page }) => {
  await reachObserve(page, [1, 2]);
  await page.getByRole("button", { name: "Back to error selection" }).first().click();
  await page.getByRole("button", { name: "Back to setup" }).click();
  await page.getByRole("button", { name: "Change setup", exact: true }).click();
  await page.getByRole("radio", { name: /Generate errors from a seed/ }).check();
  await page.getByRole("button", { name: "Undo setup changes" }).click();
  await expect(page.getByRole("radio", { name: /Choose errors by hand/ })).toBeChecked();
  await page.getByRole("button", { name: "Continue to error selection" }).click();
  await page.getByRole("button", { name: "Continue to Observe" }).click();
  await page.getByRole("button", { name: "Continue to Decode" }).click();
  await expect(page.getByRole("heading", { name: "Logical decoding failure" })).toBeVisible();
  await page.getByRole("button", { name: "Back to Observe" }).click();
  await page.getByRole("button", { name: "Back to error selection" }).first().click();
  await page.getByRole("button", { name: "Back to setup" }).click();
  await page.getByRole("button", { name: "Change setup", exact: true }).click();
  await page.getByRole("button", { name: "Save setup", exact: true }).click();
  await expect(page.getByRole("button", { name: "Undo setup changes" })).toHaveCount(0);
  await page.getByRole("button", { name: "Continue to error selection" }).click();
  await expect(page.getByRole("button", { name: "Save with no errors" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue to Observe" })).toHaveCount(0);
});
