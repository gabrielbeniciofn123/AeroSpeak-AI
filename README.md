# AeroSpeak AI — Fase 2

Plataforma de prática de inglês aeronáutico com Next.js App Router, React, TypeScript, Tailwind, Radix, Lucide, Framer Motion e Recharts. A interface da primeira fase foi preservada. A segunda acrescenta Supabase Auth, PostgreSQL, Storage privado e autorização no servidor.

**O backend está implementado; nenhum projeto Supabase foi conectado porque não foram fornecidas credenciais.** Sem configuração, cadastro e login ficam desativados com uma explicação visível. A conta pessoal não recebe resultados de exemplo. IA, avatar ao vivo e pagamentos não estão ativos. A prática real registra respostas escritas e tempo; não atribui notas ICAO. Os exemplos ficam exclusivamente em `/demo`. Não há certificação ANAC ou ICAO.

## Executar

Requisitos: Node.js 22 ou superior e npm. Desenvolvimento com Node.js 24 e Next.js 16.4. O lockfile fixa as versões instaladas.

```powershell
cd aerospeak-ai
npm.cmd ci
Copy-Item .env.example .env.local
# Preencha .env.local com os dados do seu projeto.
npm.cmd run dev
```

Abra `http://127.0.0.1:3000`. Sem credenciais, explore `/demo/dashboard` e as páginas públicas. Em outros terminais, `npm` pode substituir `npm.cmd`.

```powershell
npm.cmd run build
npm.cmd start
```

O projeto exige um **servidor Next.js**. A antiga exportação estática `out/` e seu normalizador Windows foram removidos. O build gera `.next/`; `npm start` serve essa saída com o servidor Next.js no checkout.

Os scripts usam Webpack, suportado pelo Next.js instalado. Essa escolha evitou o crescimento do cache Turbopack que esgotou o disco Windows durante a validação. `.next/` contém saída regenerável; não remova arquivos pessoais para resolver falhas de build.

## Configurar o Supabase

Use um projeto de desenvolvimento separado antes de produção.

1. Crie um projeto Supabase. Em **Project Settings / API**, obtenha URL e chave **publishable**; a antiga `anon` também é aceita. Nunca use `service_role` como chave pública.
2. Preencha `.env.local` conforme a tabela abaixo. `NEXT_PUBLIC_APP_URL` deve ser a origem exata usada no navegador, incluindo a porta local.
3. Aplique as quatro migrações, na ordem, com o CLI:

```powershell
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF
npx supabase db push
```

Alternativamente, execute os quatro arquivos SQL na ordem no SQL Editor de um projeto novo. Eles pressupõem os schemas `auth` e `storage` do Supabase e instalam `vector` em `extensions`. Nenhuma migração foi aplicada a um serviço remoto nesta entrega.

4. Em **Authentication / URL Configuration**, defina **Site URL** igual a `NEXT_PUBLIC_APP_URL`. Autorize as URLs abaixo e seus equivalentes HTTPS no domínio definitivo:

```text
http://127.0.0.1:3000/auth/callback
http://127.0.0.1:3000/auth/callback?next=/onboarding
http://127.0.0.1:3000/auth/callback?intent=recovery
```

Evite curingas abrangentes. `localhost` e `127.0.0.1` são origens diferentes; use uma consistentemente na aplicação e nos links.

5. Em **Authentication / Providers / Email**, mantenha **Confirm email** ativado e configure senha mínima de 12 caracteres com letras e números. Essa política vale no aplicativo para cadastro/redefinição; login aceita senhas existentes. Configure SMTP próprio antes de disponibilizar e-mails para usuários externos, pois o envio padrão tem restrições.
6. Em **Authentication / Email Templates**, use `supabase/templates/confirmation.html` em **Confirm signup** e `recovery.html` em **Reset password**. Apontam para `/auth/confirm` com `TokenHash`, permitindo verificação no servidor e abertura em outro navegador. Configure Site URL antes de enviar. Desative reescrita/rastreamento de links no SMTP. A recuperação é de uso único, com janela de dez minutos na aplicação para trocar a senha.
7. Confirme em **Storage** que `recordings` e `documents` estão privados. Migrações criam buckets, limites, MIME types e políticas; não habilite acesso público.
8. Para ativar **exclusão da própria conta**, configure `SUPABASE_SERVICE_ROLE_KEY` somente no servidor. A ação verifica sessão e senha atual, remove objetos privados sob o UUID do usuário, exclui o usuário Auth e deixa as FKs removerem os dados pessoais. Sem essa chave, a tela informa que a exclusão não está configurada.
9. Reinicie/recompile após mudar variáveis públicas e execute o roteiro real abaixo. A presença de variáveis não comprova conectividade, SMTP ou configuração de políticas.

Para Supabase local, com Docker em execução:

```powershell
npx supabase start
npx supabase db reset --local
```

`db reset --local` recria o banco local: use somente ambiente descartável. Copie as chaves exibidas pelo CLI para `.env.local`. `supabase/config.toml` define portas, confirmação e templates; o stack local inclui uma caixa de e-mails. Docker/Supabase local não foram iniciados nesta entrega.

Referências oficiais: [SSR/cookies](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs), [templates](https://supabase.com/docs/guides/auth/auth-email-templates), [migrações](https://supabase.com/docs/guides/deployment/database-migrations), [Storage/RLS](https://supabase.com/docs/guides/storage/security/access-control).

## Variáveis de ambiente

| Variável                                | Utilização                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`              | URL HTTPS; HTTP apenas em loopback local.                                                  |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  | Chave pública; acessos continuam sujeitos a RLS.                                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`         | Alternativa legada; vazia quando usar publishable.                                         |
| `NEXT_PUBLIC_APP_URL`                   | Origem confiável para links, redirects e proteção de mutações.                             |
| `SUPABASE_SERVICE_ROLE_KEY`             | Segredo do servidor, opcional até ativar exclusão/administração. Nunca use `NEXT_PUBLIC_`. |
| `TEST_USER_EMAIL`, `TEST_USER_PASSWORD` | Opcionais: conta confirmada de projeto dedicado para teste de navegador autenticado.       |
| `PREVIEW_URL`                           | Opcional: endereço para Playwright; padrão `http://127.0.0.1:3000`.                        |

`.env.local` é ignorado pelo Git; `.env.example` não contém credenciais. Clientes privilegiados usam `import "server-only"`. A configuração rejeita chaves secretas/service role nas variáveis públicas. Não registre senhas, cookies ou URLs de confirmação em logs.

## Autenticação e autorização

- Server Actions usam os SDKs oficiais `@supabase/ssr` e `@supabase/supabase-js`: cadastro, login, reenvio, recuperação, troca de senha, logout e exclusão. Mensagens de recuperação não revelam se um endereço possui conta.
- `/auth/confirm` verifica OTP. `/auth/callback` troca código PKCE por sessão e permite futura integração Google. Redirecionamentos são limitados a caminhos internos permitidos.
- `proxy.ts` renova cookies; a camada de dados consulta `auth.getUser()` e exige e-mail confirmado. Cada API verifica identidade e propriedade independentemente do layout.
- Cookies são HttpOnly/SameSite=Lax, Secure em HTTPS. O navegador usa ações/endpoints da própria aplicação, sem cliente Supabase autenticado ou tokens no localStorage.
- Recuperação exige cookie HttpOnly vinculado ao usuário, com duração de dez minutos. Redefinição encerra sessões globalmente; logout comum encerra a sessão local.
- `/dashboard/**` e `/onboarding` exigem conta. Onboarding grava perfil/meta em uma transação antes de abrir o painel.
- Mutações JSON verificam origem canônica, tipo/limite de corpo e Zod. Proprietário vem da sessão; campos atualizáveis são selecionados explicitamente.
- Respostas pessoais recebem `Cache-Control: private, no-store`. Não aplique cache compartilhado/ISR a dados autenticados.
- RLS também protege acessos diretos à Data API. Identidade, início da sessão, avaliações, notas e assinaturas não são graváveis pela conta comum.

Google permanece desativado. A próxima fase deverá configurar o provedor e adicionar `signInWithOAuth` usando o callback PKCE existente; não há botão que afirme integração ativa.

## Banco de dados

As 16 tabelas têm RLS, `created_at`/`updated_at`, índices e tipos em `src/types/database.ts`. FKs compostas impedem associar respostas, atividades ou notas a recursos de outro titular.

| Tabela                | Responsabilidade/relacionamento                                                     |
| --------------------- | ----------------------------------------------------------------------------------- |
| `profiles`            | Perfil 1:1 com `auth.users`, meta, experiência e onboarding; cascata.               |
| `user_preferences`    | Preferências 1:1 e UUIDs de questões favoritas.                                     |
| `exam_sessions`       | Titular, modalidade, estado, início/fim, duração gerada e consentimento versionado. |
| `exam_sections`       | Parte/posição da sessão e proprietário composto.                                    |
| `exam_responses`      | Pergunta, texto, futuro áudio privado e transcrição/versionamento.                  |
| `exam_evaluations`    | Sessão, modelo/provedor/versão, rubrica, evidências e recomendações.                |
| `competency_scores`   | Uma nota 1–6 por competência/avaliação, do mesmo titular.                           |
| `question_categories` | Categorias bilíngues e publicação administrativa.                                   |
| `question_bank`       | Perguntas autorais, parte SDEA, resposta de referência e dica.                      |
| `knowledge_documents` | Fonte, licença, checksum, caminho privado e visibilidade/publicação.                |
| `knowledge_chunks`    | Fragmentos, posição, `vector(1536)` e modelo/versionamento.                         |
| `study_plans`         | Plano do titular, um ativo por usuário.                                             |
| `study_activities`    | Atividades recorrentes, dia, duração e destino permitido.                           |
| `user_progress`       | Conclusão por usuário/atividade/semana iniciada na segunda-feira.                   |
| `subscription_plans`  | Catálogo ilustrativo; checkout desativado.                                          |
| `user_subscriptions`  | Assinatura/estado emitidos somente pelo servidor confiável.                         |

```text
auth.users → profiles → user_preferences
                    ├→ exam_sessions → exam_sections → exam_responses
                    │                └→ exam_evaluations → competency_scores
                    ├→ study_plans → study_activities → user_progress
                    ├→ user_subscriptions → subscription_plans
                    └→ knowledge_documents → knowledge_chunks
question_categories → question_bank → exam_responses
```

Cadastro cria apenas perfil, preferências e plano vazio, sem sessões, horas, notas, conclusões ou assinatura. As partes SDEA são Aviation Topics, Interacting as a Pilot, Unexpected Situations e Picture Description and Discussion. As competências ICAO são Pronunciation, Structure, Vocabulary, Fluency, Comprehension e Interaction. Avaliação `completed` exige as seis notas; o banco calcula **`overall_level = min(level)`**, inclusive após alterações. Avaliações incompletas não têm nota geral. Nenhum avaliador é executado nesta fase.

### Migrações em `supabase/migrations/`

| Arquivo                                | Conteúdo                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `202612010001_core_schema.sql`         | Enums, 16 tabelas, FKs, índices, timestamps, provisionamento e regra ICAO.                                   |
| `202612010002_security_storage.sql`    | Grants por coluna, RLS, administração, buckets, consentimento e busca vetorial.                              |
| `202612010003_training_catalog.sql`    | Quatro categorias, oito perguntas autorais e três planos ilustrativos; sem dados pessoais fictícios.         |
| `202612010004_workspace_functions.sql` | RPCs transacionais de perfil/meta e início de prática; fim com horário do servidor e respostas obrigatórias. |

### Políticas e Storage

Contas comuns acessam apenas seus dados permitidos. Avaliações, notas e assinaturas são somente leitura para o titular. Catálogos/documentos são administrados com `app_metadata.role = 'admin'`, concedido pelo servidor/console Supabase. **Nunca** use `user_metadata` como permissão. Não há painel administrativo nesta fase.

Questões/respostas de referência exigem autenticação e categoria publicada. Fragmentos herdam acesso ao documento. `match_knowledge_chunks` é SECURITY INVOKER, respeita RLS e limita resultados. HNSW usa cosseno. Não há geração de embeddings/ingestão/consulta externa; modelo e dimensão devem ser fixados antes da ingestão real.

`recordings`: privado, 50 MiB, MIME types de áudio/WebM permitidos; caminhos `user_uuid/session_uuid/file.webm`. Upload exige titular, sessão ativa e consentimento registrado. A API exige `consent: true`; leitura usa URL assinada de 60 segundos. `documents`: privado, 20 MiB, PDF/texto; upload administrativo e leitura autorizada. Captura de gravações não está ativa na interface. O teste local de microfone/câmera não grava/envia mídia e libera dispositivos ao sair.

## Interface e persistência

| Área                                           | Comportamento                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `/signup`, `/login`                            | Credenciais reais, confirmação, erros e carregamento.                         |
| `/forgot-password`, `/reset-password`          | Envio real quando configurado; recuperação verificada obrigatória.            |
| `/onboarding`, `/dashboard/settings`           | Perfil, meta e preferências SQL; e-mail não é editável pelo formulário.       |
| `/dashboard`                                   | Sessões/duração/progresso próprios; estados vazios e nenhuma nota fictícia.   |
| `/dashboard/examiner`                          | Prática por texto: criar, salvar, retomar, concluir ou encerrar parcialmente. |
| `/dashboard/history`, `/dashboard/performance` | Histórico, CSV, respostas escritas e avaliações somente se existirem.         |
| `/dashboard/study-plan`                        | Atividades/conclusões persistidas e calendário atual de São Paulo.            |
| `/dashboard/questions`                         | Catálogo SQL e favoritos persistidos.                                         |
| `/dashboard/listening`                         | Exercício autoral com síntese local, sem gravação ou nota ICAO.               |
| `/dashboard/subscription`                      | Estado real ou ausência de assinatura; sem checkout.                          |
| `/demo/dashboard/**`, `/demo/onboarding`       | Demonstração preservada, com avisos e dados fictícios locais.                 |

Português/inglês, claro/escuro, menu móvel, busca e recursos visuais foram preservados. `aerospeak.ui.v2` guarda somente tema/idioma; `aerospeak.demo.v1` guarda somente a demonstração. Essas chaves não autenticam, concedem planos ou alteram uma conta real.

Workspace carrega até 200 sessões/avaliações e 500 atividades/questões, sem paginação nesta fase. Indicadores referem-se às sessões carregadas. Listening não cria progresso SQL automaticamente; tarefas do plano podem ser marcadas pelo usuário.

## Código e contratos

```text
src/app/actions/auth.ts       Auth real e exclusão
src/app/auth/                 OTP e PKCE
src/app/api/                  Workspace, estudos, sessões e gravações
src/app/dashboard/layout.tsx  Proteção/carregamento autenticado
src/app/demo/                 Demonstração isolada
src/proxy.ts                  Renovação de cookies
src/lib/supabase/             Clientes SSR/admin (server-only)
src/lib/validation.ts         Validação
src/services/server/          Identidade, dados, Storage e erros seguros
src/services/client-api.ts    Chamadas à própria aplicação
src/services/ai/contracts.ts  Interfaces futuras
src/features/account/        Telas com dados reais
src/components/providers/    Estado público/demo/conta
src/types/database.ts        Tabelas, enums e RPCs
supabase/                    SQL, configuração e templates
tests/                       Domínio, segurança, PostgreSQL e navegador
```

Endpoints: `GET/PATCH /api/workspace`, `POST /api/study`, `DELETE /api/study/:id`, `POST /api/study/progress`, `POST /api/sessions`, `GET/POST/PATCH /api/sessions/:id`, `POST /api/recordings/upload`, `GET /api/recordings/:responseId`. Todos verificam a conta. Não há endpoint para gravar notas/assinaturas fornecidas pelo frontend.

Interfaces futuras: `RealtimeExaminerService`, `SpeechTranscriptionService`, `ExamEvaluationService`, `KnowledgeRetrievalService`, `AvatarService`. Nenhum SDK OpenAI/HeyGen ou serviço pago está conectado. Conteúdo é autoral, sem provas confidenciais ou vazadas.

## Validação

Resultado desta entrega: lint, TypeScript e build de produção aprovados; **20 testes de domínio/segurança/banco aprovados**; **10 testes de navegador aprovados e 1 ignorado**, que depende de credenciais reais. As 19 telas públicas/demonstrativas passaram nas três larguras. Auth, SMTP e Storage HTTP remotos continuam sem validação por ausência de um projeto conectado.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
# Servidor em execução:
npm.cmd run test:e2e
```

- Domínio: mínimo ICAO, estados da entrevista, reconexão e armazenamento demo.
- Segurança: redirects, origem, chaves privilegiadas, validação, estado vazio e separação administrativa.
- Banco: quatro migrações executadas em **PostgreSQL WASM/PGlite com pgvector real**. Verifica RLS das 16 tabelas, dois titulares, FKs, catálogo, bloqueio de notas/assinaturas falsas, consentimento/Storage RLS, seis competências/mínimo, busca vetorial e cascatas. Schemas `auth`/`storage` são fixtures: o teste não valida os serviços HTTP Auth/Storage do Supabase.
- Playwright: 19 telas públicas/demo em 1440, 768 e 390 px, imagens/overflow/console, proteção de rotas, callbacks inválidos, ausência honesta de configuração, favoritos, idioma/tema, estudos, entrevista, microfone e menu móvel. Usa Chrome instalado, headless e mídia virtual; capturas/traces são ignorados pelo Git.
- Login/cookies HttpOnly/API/logout reais são **ignorados sem `TEST_USER_EMAIL`/`TEST_USER_PASSWORD`**. Use conta confirmada em projeto dedicado, nas variáveis públicas do servidor. Nenhum fluxo real de Auth/SMTP foi declarado aprovado sem credenciais.

Para testar outra origem, defina `PREVIEW_URL`. Para Chromium Playwright, remova `channel: "chrome"` da configuração e instale esse navegador no ambiente.

### Roteiro após conectar o projeto

1. Cadastre uma conta, tente entrar antes da confirmação, abra o e-mail e complete onboarding. Confira painel vazio.
2. Altere perfil/tema/idioma/favoritos, recarregue e verifique outro dispositivo.
3. Adicione/conclua atividade; inicie prática, salve, recarregue, retome e conclua. Confira tempo/texto no histórico, sem nota inventada.
4. Com segundo usuário, confirme isolamento também na Data API. Escrita de notas/assinaturas deve falhar.
5. Recupere senha por e-mail, altere e teste nova senha. Links inválidos/expirados/reutilizados devem falhar.
6. Confira HttpOnly/Secure em HTTPS e ausência de cache compartilhado. Saia e tente acessar o painel.
7. Em ambiente descartável, teste upload sem consentimento negado, leitura privada/assinada e exclusão de conta com remoção de objetos/cascatas.

## Implantação, limites e próximos passos

A hospedagem estática da fase 1 não executa Server Actions/cookies SSR/Route Handlers. Esta versão exige **Node.js compatível com Next.js** ou adaptação validada para Workers. O Site ID foi preservado em `.openai/hosting.json`; `static` foi removido para impedir publicar `out/` antigo como backend. A implantação estática anterior não comprova implantação desta fase.

Não foram fornecidos projeto Supabase, SMTP, credenciais de teste ou configuração administrativa. Antes de liberar: conectar/migrar, validar Auth/Storage real, configurar HTTPS/segredos/SMTP/monitoramento, revisar privacidade/retenção para a operação concreta e validar o runtime de hospedagem. Logs devem omitir tokens e conteúdo pessoal.

Próximas fases: Google OAuth, paginação, ingestão RAG autorizada com modelo fixado, captura consentida, transcrição, examinadora em tempo real, avaliação versionada com evidências, avatar e billing com webhooks. Credenciais temporárias e gravação de avaliações continuarão no servidor.

## Recursos visuais

Fotografias Pexels locais: [aproximação](https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg), [pátio](https://images.pexels.com/photos/912050/pexels-photo-912050.jpeg), [retrato](https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg). Sarah Mitchell é fictícia; o retrato não representa examinadora vinculada ao projeto. Fontes locais dispensam download no build.
