import { test, expect } from "@playwright/test";

const routes = [
  "/",
  "/login/",
  "/signup/",
  "/forgot-password/",
  "/reset-password/",
  "/onboarding/",
  "/dashboard/",
  "/dashboard/simulations/",
  "/dashboard/examiner/",
  "/dashboard/training/",
  "/dashboard/listening/",
  "/dashboard/questions/",
  "/dashboard/study-plan/",
  "/dashboard/performance/",
  "/dashboard/history/",
  "/dashboard/settings/",
  "/dashboard/subscription/",
  "/privacy/",
  "/terms/",
];

for (const width of [1440, 768, 390]) {
  test(`all screens render without overflow, missing images or browser errors at ${width}px`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    const links = new Set<string>();
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForFunction(() => document.fonts.status === "loaded");
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
          `Horizontal overflow: ${route} at ${width}px`,
        )
        .toBe(true);
      const broken = await page
        .locator("img")
        .evaluateAll((images) =>
          images.flatMap((image) =>
            image instanceof HTMLImageElement && image.complete && image.naturalWidth === 0
              ? [image.src]
              : [],
          ),
        );
      expect(broken, `Missing images on ${route}`).toEqual([]);
      for (const href of await page
        .locator("a[href^='/']")
        .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")!)))
        links.add(href.split("?")[0]);
      if (["/", "/dashboard/", "/dashboard/examiner/", "/dashboard/performance/"].includes(route))
        await page.screenshot({
          path: testInfo.outputPath(
            `${route === "/" ? "landing" : route.split("/").filter(Boolean).join("-")}-${width}.png`,
          ),
          fullPage: true,
        });
    }
    for (const href of links)
      expect((await page.request.get(href)).status(), `Broken link: ${href}`).toBe(200);
    expect(errors).toEqual([]);
  });
}

test("signup, onboarding, language and theme persist without retaining credentials", async ({
  page,
}) => {
  await page.goto("/signup/");
  await page.getByLabel("Nome completo").fill("Marina Costa");
  await page.getByLabel("E-mail", { exact: true }).fill("marina@example.test");
  await page.locator("#password").fill("DemoFlight26");
  await page.locator("#confirm-password").fill("DemoFlight26");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Criar perfil demonstrativo", exact: true }).click();
  await expect(page).toHaveURL(/onboarding/);
  await page.getByLabel("Nível atual de inglês").selectOption("advanced");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("button", { name: "ICAO 6 · Expert" }).click();
  await page.getByLabel("Objetivo profissional").selectOption("first-assessment");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByLabel("Data prevista da avaliação").fill("2027-02-15");
  await page.getByLabel("Disponibilidade semanal").selectOption("6");
  await page.getByRole("button", { name: "Preparar meu painel" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bons voos, Marina.");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clear skies, Marina.");
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.locator("html")).toHaveClass("dark");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clear skies, Marina.");
  await expect(page.locator("html")).toHaveClass("dark");
  const saved = await page.evaluate(() => localStorage.getItem("aerospeak.demo.v1"));
  expect(saved).not.toContain("DemoFlight26");
  expect(JSON.parse(saved!).profile.target).toBe(6);
});

test("recovery and reset explicitly simulate the flow and validate confirmation", async ({
  page,
}) => {
  await page.goto("/forgot-password/");
  await page.getByLabel("E-mail", { exact: true }).fill("pilot@example.test");
  await page.getByRole("button", { name: "Simular recuperação" }).click();
  await expect(page.getByText(/nenhum e-mail foi enviado/)).toBeVisible();
  await page.getByRole("link", { name: "Testar redefinição de senha" }).click();
  await page.locator("#password").fill("NewDemoFlight26");
  await page.locator("#confirm-password").fill("MismatchFlight26");
  await page.getByRole("button", { name: "Simular nova senha" }).click();
  await expect(page.locator(".field-error[role='alert']")).toHaveText(
    "As senhas precisam ser iguais.",
  );
  await page.locator("#confirm-password").fill("NewDemoFlight26");
  await page.getByRole("button", { name: "Simular nova senha" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Redefinição demonstrativa concluída.",
  );
});

test("question filters, saved questions and empty states work", async ({ page }) => {
  await page.goto("/dashboard/questions/");
  await page.getByRole("button", { name: "Salvar questão", exact: true }).first().click();
  await page.getByRole("button", { name: /Salvas 1/ }).click();
  await expect(page.locator(".question-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Ver exemplo de resposta" }).click();
  await expect(page.locator(".question-answer")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Salvas 1/ })).toBeVisible();
  await page.getByRole("textbox", { name: "Buscar questão" }).fill("no-matching-topic");
  await expect(page.getByRole("heading", { name: "Nenhuma questão encontrada." })).toBeVisible();
  await page.getByRole("button", { name: "Ver todas as questões" }).click();
  await expect(page.locator(".question-card")).toHaveCount(8);
});

test("study activities can be completed, added and restored after reload", async ({ page }) => {
  await page.goto("/dashboard/study-plan/");
  const task = page.getByRole("button", {
    name: "Marcar como concluída: Readback de autorizações",
    exact: true,
  });
  await task.click();
  await expect(
    page.getByRole("button", { name: "Marcar como pendente: Readback de autorizações" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Adicionar atividade", exact: true }).click();
  await page.getByLabel("Atividade", { exact: true }).selectOption("0");
  await page.getByLabel("Dia da semana").selectOption("1");
  await page.getByLabel("Duração", { exact: true }).selectOption("20");
  await page.getByRole("button", { name: "Adicionar ao plano" }).click();
  await expect(
    page.getByRole("heading", { name: "Pronúncia e tonicidade", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Pronúncia e tonicidade", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Marcar como pendente: Readback de autorizações" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("microphone test uses a local stream and can be stopped", async ({ page, context }) => {
  await context.grantPermissions(["microphone", "camera"]);
  await page.goto("/dashboard/examiner/");
  await page.getByRole("button", { name: "Testar microfone", exact: true }).click();
  await expect(page.getByText("Teste local ativo", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Encerrar teste", exact: true }).click();
  await expect(page.getByText("Teste encerrado", { exact: true })).toBeVisible();
});

test("interview navigates all four parts, recovers a connection failure and saves a sample result", async ({
  page,
}) => {
  await page.goto("/dashboard/examiner/?mode=complete");
  await page.getByRole("button", { name: "Entrar na sala de demonstração" }).click();
  await expect(page.getByText("Preparando a sala…", { exact: true })).toBeVisible();
  for (let part = 0; part < 4; part++) {
    await page.getByRole("button", { name: "Avançar para minha resposta", exact: true }).click();
    if (part === 0) {
      await page.getByRole("button", { name: "Opções da demonstração" }).click();
      await page.getByRole("button", { name: "Simular falha de conexão" }).click();
      await expect(page.getByText("Vamos retomar a conexão?", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Reconectar demonstração" }).click();
      await page.getByRole("button", { name: "Avançar para minha resposta", exact: true }).click();
    }
    await page.getByRole("button", { name: "Iniciar minha resposta", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Concluir minha resposta", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Desativar microfone simulado", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Ativar microfone simulado", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Ativar microfone simulado", exact: true }).click();
    await page.getByRole("button", { name: "Concluir minha resposta", exact: true }).click();
    if (part < 3) await page.getByRole("button", { name: "Próxima etapa", exact: true }).click();
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mais um passo na sua trajetória.",
  );
  const saved = JSON.parse((await page.evaluate(() => localStorage.getItem("aerospeak.demo.v1")))!);
  expect(saved.records[0].status).toBe("completed");
  expect(saved.records[0].level).toBe(4);
  await page.getByRole("link", { name: "Ver relatório demonstrativo" }).click();
  await expect(page.locator(".overall-level > strong")).toHaveText("4");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Exportar relatório" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^aerospeak-demo-.*\.txt$/);
});

test("ending an interview requires its confirmation and records a partial session", async ({
  page,
}) => {
  await page.goto("/dashboard/examiner/?mode=part-1");
  await expect(page.getByRole("heading", { name: "Meet Sarah Mitchell." })).toBeVisible();
  await page.getByRole("button", { name: "Entrar na sala de demonstração" }).click();
  await page.getByRole("button", { name: "Encerrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Continuar treinando" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Encerrar", exact: true }).click();
  await page.getByRole("button", { name: "Encerrar sessão", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Sessão encerrada. Sua jornada continua.",
  );
  const saved = JSON.parse((await page.evaluate(() => localStorage.getItem("aerospeak.demo.v1")))!);
  expect(saved.records[0].status).toBe("partial");
});

test("listening checks the selected response and provides a transcript", async ({ page }) => {
  await page.goto("/dashboard/listening/");
  await page.getByRole("radio", { name: "5,000 ft", exact: true }).check();
  await page.getByRole("button", { name: "Conferir resposta" }).click();
  await expect(page.getByText("Boa escuta. Resposta correta!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mostrar", exact: true }).click();
  await expect(page.locator("#listening-transcript")).toContainText("five thousand feet");
});

test("plan selection is local and creates no checkout", async ({ page }) => {
  await page.goto("/dashboard/subscription/");
  await page.getByRole("button", { name: "Selecionar na demo", exact: true }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Confirmar plano demonstrativo" }).click();
  await expect(page.locator(".subscription-current h2")).toHaveText("Essentials");
  await page.reload();
  await expect(page.locator(".subscription-current h2")).toHaveText("Essentials");
  await expect(page.getByText("Seu cartão pode ficar guardado.")).toBeVisible();
});

test("mobile navigation, desktop collapse and search link to the correct pages", async ({
  page,
}) => {
  await page.goto("/dashboard/");
  await page.getByRole("button", { name: "Recolher menu" }).click();
  await expect(page.locator(".app-shell")).toHaveClass(/sidebar-collapsed/);
  await page.getByRole("button", { name: "Buscar na plataforma" }).click();
  await page.getByRole("textbox", { name: "Buscar páginas" }).fill("Listening");
  await page.getByRole("dialog").getByRole("link", { name: "Listening ATC" }).click();
  await expect(page).toHaveURL(/listening/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  await page.locator(".sidebar").getByRole("link", { name: "Plano de estudos" }).click();
  await expect(page).toHaveURL(/study-plan/);
  await expect(page.locator(".sidebar")).toHaveAttribute("inert", "");
});

test("profile editing, demo login and sample-data reset work together", async ({ page }) => {
  await page.goto("/login/");
  await page.getByLabel("E-mail", { exact: true }).fill("testpilot@example.test");
  await page.locator("#password").fill("DemoFlight26");
  await page.getByRole("button", { name: "Entrar na demonstração", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.locator(".sidebar").getByRole("link", { name: "Configurações", exact: true }).click();
  await page.getByLabel("Nome completo").fill("Lucas Santos");
  await page.getByLabel("Meu objetivo ICAO").selectOption("6");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("button", { name: "Salvar alterações" })).toBeEnabled();
  await page.goto("/dashboard/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bons voos, Lucas.");
  await page.goto("/dashboard/settings/");
  await page.getByRole("button", { name: "Restaurar dados de exemplo" }).click();
  await page.getByRole("button", { name: "Restaurar demonstração", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bons voos, Alex.");
});

test("historical report matches its session level and history exports CSV", async ({ page }) => {
  await page.goto("/dashboard/performance/?session=demo-5");
  await expect(page.locator(".overall-level > strong")).toHaveText("3");
  await page.goto("/dashboard/history/");
  await page.getByRole("combobox", { name: "Filtrar por status" }).selectOption("partial");
  await expect(page.locator(".data-table tbody tr")).toHaveCount(1);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Exportar histórico" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("aerospeak-demo-history.csv");
});

test("mobile interview supports camera preview and a dismissible audio dialog without overflow", async ({
  page,
  context,
}, testInfo) => {
  await context.grantPermissions(["camera", "microphone"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard/examiner/?mode=part-1");
  await page.getByRole("button", { name: "Entrar na sala de demonstração" }).click();
  await page.getByRole("button", { name: "Avançar para minha resposta", exact: true }).click();
  await page.getByRole("button", { name: "Ativar câmera local", exact: true }).click();
  await expect(page.locator(".candidate-preview video")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.screenshot({
    path: testInfo.outputPath("active-interview-mobile.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Configurar áudio", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Desativar câmera", exact: true }).click();
  await expect(page.locator(".candidate-preview video")).not.toBeVisible();
});
