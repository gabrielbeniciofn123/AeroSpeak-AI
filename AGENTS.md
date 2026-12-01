<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Instruções permanentes do AeroSpeak AI

- Trabalhe no projeto existente e preserve sua identidade visual. Não recrie a aplicação.
- O repositório oficial é https://github.com/gabrielbeniciofn123/AeroSpeak-AI.git. `origin` deve apontar para ele.
- Preserve todo o histórico. Não use force push, reset destrutivo, rebase de histórico compartilhado ou amend de commits já publicados.
- `main` é a versão estável. Funcionalidades relevantes, correções de segurança e mudanças de infraestrutura devem usar branches específicas e pull requests para `main`.
- Use Conventional Commits: `feat`, `fix`, `refactor`, `docs`, `test`, `chore` e `ci`, com escopo opcional e mensagem objetiva. O commit legado da Fase 1 deve permanecer intacto.
- Faça commits pequenos por funcionalidade. Após concluir e validar cada tarefa, faça commit e push; não acumule todo o projeto sem versionamento. Não publique um commit com erro conhecido sem explicar seu estado.
- Antes de integrar um PR, confira os checks do GitHub Actions. Não afirme que o CI passou enquanto estiver pendente ou não executado.
- Execute lint, TypeScript, testes pertinentes e build. Alterações de interface/rotas também exigem os testes de navegador aplicáveis. Diferencie testes locais, fixtures PostgreSQL e validação real do Supabase.
- Nunca versione `.env`, `.env.local`, tokens, senhas, service role keys, chaves privadas, arquivos de sessão ou relatórios com dados pessoais. `.env.example` deve conter somente placeholders. Mantenha `package-lock.json` versionado e use `npm ci` em outras máquinas/CI.
- Revise arquivos preparados e histórico com um scanner de segredos antes de publicar. Não imprima valores sensíveis em logs, comandos, relatórios ou mensagens. Prefira autenticação oficial no navegador e armazenamento local seguro de credenciais.
- O CI usa bancos/fixtures descartáveis e nenhuma credencial real de produção. Nunca aplique migrações remotas automaticamente na pipeline de testes.
- Supabase CLI está fixada no projeto. Na versão 3, operações remotas exigem `--remote`. Confirme projeto, estado e migrações, revise compatibilidade e faça dry run antes de aplicar.
- Não execute `db reset` remoto, não exclua dados existentes nem reescreva migrações já aplicadas. Correções posteriores devem entrar em novas migrações.
- Mantenha RLS, validação no servidor, cookies HttpOnly, Storage privado e consentimento explícito para gravações. Não apresente dados demonstrativos como resultados reais.
- Atualize README e ROADMAP conforme o estado comprovado. Registre pendências e limites sem simular integrações bem-sucedidas.
- Não conecte OpenAI, HeyGen ou outros serviços pagos nesta fase. O modo demonstração continua isolado de contas reais.
- Se o usuário pedir para rodar o aplicativo, inicie o servidor local, verifique a resposta HTTP e mantenha-o disponível para uso. Informe a URL e como encerrá-lo.
