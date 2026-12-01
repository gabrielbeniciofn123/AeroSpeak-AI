import { test, expect } from "@playwright/test";
const publicRoutes = [
  "/",
  "/login/",
  "/signup/",
  "/forgot-password/",
  "/reset-password/",
  "/privacy/",
  "/terms/",
];
const demoRoutes = [
  "/demo/dashboard/",
  "/demo/dashboard/simulations/",
  "/demo/dashboard/examiner/",
  "/demo/dashboard/training/",
  "/demo/dashboard/listening/",
  "/demo/dashboard/questions/",
  "/demo/dashboard/study-plan/",
  "/demo/dashboard/performance/",
  "/demo/dashboard/history/",
  "/demo/dashboard/settings/",
  "/demo/dashboard/subscription/",
  "/demo/onboarding/",
];
for (const width of [1440, 768, 390])
  test(`public and separate demo screens at ${width}px`, async ({ page }, info) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    for (const route of [...publicRoutes, ...demoRoutes]) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForFunction(() => document.fonts.status === "loaded");
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          `Overflow: ${route}`,
        )
        .toBe(true);
      expect(
        await page
          .locator("img")
          .evaluateAll((images) =>
            images.flatMap((image) =>
              image instanceof HTMLImageElement && image.complete && !image.naturalWidth
                ? [image.src]
                : [],
            ),
          ),
      ).toEqual([]);
      if (["/", "/demo/dashboard/", "/login/"].includes(route))
        await page.screenshot({
          path: info.outputPath(`${route.replaceAll("/", "-") || "home"}-${width}.png`),
          fullPage: false,
        });
    }
    expect(errors).toEqual([]);
  });
test("dashboard and onboarding cannot be unlocked by demo storage or a forged local session", async ({
  page,
}) => {
  await page.goto("/login/");
  await page.evaluate(() =>
    localStorage.setItem(
      "aerospeak.demo.v1",
      JSON.stringify({ signedIn: true, profile: { name: "Forged User", onboarded: true } }),
    ),
  );
  for (const route of [
    "/dashboard/",
    "/dashboard/settings/",
    "/dashboard/history/",
    "/onboarding/",
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bem-vindo de volta.");
  }
  const response = await page.request.get("/api/workspace");
  expect([401, 503]).toContain(response.status());
});
test("unconfigured auth never pretends to create an account or send email", async ({ page }) => {
  await page.goto("/signup/");
  test.skip(
    !(await page.locator(".configuration-notice").count()),
    "Supabase configured; use live auth tests.",
  );
  await expect(page.getByRole("button", { name: "Criar minha conta", exact: true })).toBeDisabled();
  await expect(page.locator(".configuration-notice")).toContainText(
    "Nenhuma conta foi criada e nenhum e-mail foi enviado",
  );
  await page.goto("/forgot-password/");
  await expect(page.getByRole("button", { name: "Enviar link de recuperação" })).toBeDisabled();
  await page.goto("/reset-password/");
  await expect(page.getByRole("button", { name: "Atualizar senha" })).toBeDisabled();
});
test("invalid confirmation and callback links cannot establish a session", async ({ page }) => {
  for (const route of [
    "/auth/callback?code=invalid&next=https://attacker.test",
    "/auth/confirm?token_hash=invalid&type=recovery&next=//attacker.test",
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/login/);
  }
});
test("demo preferences and saved questions persist only in the demo namespace", async ({
  page,
}) => {
  await page.goto("/demo/dashboard/questions/");
  await page.getByRole("button", { name: "Salvar questão", exact: true }).first().click();
  await page.getByRole("button", { name: /Salvas 1/ }).click();
  await expect(page.locator(".question-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Switch to English" }).click();
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Good answers start with practice.",
  );
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("aerospeak.demo.v1")!));
  expect(state.savedQuestions.length).toBe(1);
  await page.goto("/dashboard/");
  await expect(page).toHaveURL(/\/login/);
});
test("demo study activities can be added, completed and removed", async ({ page }) => {
  await page.goto("/demo/dashboard/study-plan/");
  await page
    .getByRole("button", { name: "Marcar como concluída: Readback de autorizações", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Marcar como pendente: Readback de autorizações" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Adicionar atividade", exact: true }).click();
  await page.getByLabel("Atividade", { exact: true }).selectOption("0");
  await page.getByLabel("Dia da semana").selectOption("1");
  await page.getByRole("button", { name: "Adicionar ao plano" }).click();
  await expect(
    page.getByRole("heading", { name: "Pronúncia e tonicidade", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remover atividade adicionada" }).click();
  await expect(
    page.getByRole("heading", { name: "Pronúncia e tonicidade", exact: true }),
  ).not.toBeVisible();
});
test("demo interview remains navigable and does not create real-account results", async ({
  page,
}) => {
  await page.goto("/demo/dashboard/examiner/?mode=part-1");
  await page.getByRole("button", { name: "Entrar na sala de demonstração" }).click();
  await page.getByRole("button", { name: "Avançar para minha resposta", exact: true }).click();
  await page.getByRole("button", { name: "Iniciar minha resposta", exact: true }).click();
  await page.getByRole("button", { name: "Concluir minha resposta", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mais um passo na sua trajetória.",
  );
  await page.getByRole("link", { name: "Ver relatório demonstrativo" }).click();
  await expect(page).toHaveURL(/\/demo\/dashboard\/performance/);
  await expect(page.locator(".overall-level > strong")).toHaveText("4");
  expect([401, 503]).toContain((await page.request.get("/api/workspace")).status());
});
test("local microphone test and mobile navigation remain functional", async ({ page, context }) => {
  await context.grantPermissions(["microphone", "camera"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo/dashboard/examiner/");
  await page.getByRole("button", { name: "Testar microfone", exact: true }).click();
  await expect(page.getByText("Teste local ativo", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Encerrar teste", exact: true }).click();
  await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  await page.locator(".sidebar").getByRole("link", { name: "Plano de estudos" }).click();
  await expect(page).toHaveURL(/\/demo\/dashboard\/study-plan/);
});
test("real login, database persistence and logout when test credentials are supplied", async ({
  page,
  context,
}) => {
  test.skip(
    !process.env.TEST_USER_EMAIL || !process.env.TEST_USER_PASSWORD,
    "No Supabase test credentials supplied. Real Auth and SMTP were not validated.",
  );
  await page.goto("/login/");
  await page.getByLabel("E-mail", { exact: true }).fill(process.env.TEST_USER_EMAIL!);
  await page.locator("#password").fill(process.env.TEST_USER_PASSWORD!);
  await page.getByRole("button", { name: "Entrar na minha conta", exact: true }).click();
  await expect(page).toHaveURL(/\/(onboarding|dashboard)/);
  if (page.url().includes("onboarding")) {
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByRole("button", { name: "Preparar meu painel" }).click();
  }
  await expect(page.locator(".demo-tag")).toHaveText("PRIVADO");
  const authCookies = (await context.cookies()).filter(
    (c) => c.name.startsWith("sb-") && c.name.includes("auth-token"),
  );
  expect(authCookies.length).toBeGreaterThan(0);
  expect(authCookies.every((c) => c.httpOnly)).toBe(true);
  const response = await page.request.get("/api/workspace");
  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(data.state.records.every((r: { demo: boolean }) => !r.demo)).toBe(true);
  const saved = await page.evaluate(() => localStorage.getItem("aerospeak.demo.v1"));
  expect(saved).toBeNull();
  await page.getByRole("button", { name: "Sair da conta", exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard/");
  await expect(page).toHaveURL(/\/login/);
});
