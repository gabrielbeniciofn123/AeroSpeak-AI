# AeroSpeak AI

Interface de uma plataforma de treinamento de inglês aeronáutico, voltada à preparação para o Santos Dumont English Assessment. Implementada com Next.js App Router, React, TypeScript, Tailwind CSS, componentes no padrão shadcn/ui com Radix, Lucide, Framer Motion e Recharts.

**Esta versão é uma demonstração de interface.** Não há autenticação real, IA, avatar em tempo real, certificação, cobrança ou API paga conectada. Use dados fictícios. O resultado ICAO apresentado é ilustrativo e considera a **menor nota das seis competências**, nunca a média.

## Executar

Requisitos: Node.js 22 ou superior e npm. O projeto foi desenvolvido com Node.js 24 e Next.js 16.4.

No PowerShell, a partir da pasta `easySdea`:

```powershell
cd aerospeak-ai
npm.cmd ci
npm.cmd run dev
```

Abra **http://127.0.0.1:3000**. Em outros terminais, `npm` pode substituir `npm.cmd`.

Para gerar e servir a versão estática de produção:

```powershell
npm.cmd run build
npm.cmd run preview
```

O build produz `out/`. Todas as rotas têm exportação estática e podem ser hospedadas sem um servidor Next.js. O `hosting.json` em `.openai/` declara esse diretório para o Sites. As fontes e fotografias ficam no próprio projeto; o build não precisa baixá-las.

O `postbuild` normaliza os nomes dos arquivos de segmentos gerados no Windows para evitar requisições de pré-carregamento com 404. A compatibilidade trata o [problema de exportação estática documentado no Next.js](https://github.com/vercel/next.js/issues/85374), preserva os arquivos originais e não altera saídas já corretas.

## Experimentar os fluxos

- **Acesso:** use `/dashboard` para explorar diretamente, ou `/signup` para cadastrar um perfil de demonstração e completar o onboarding. O login aceita qualquer e-mail com formato válido e uma senha de pelo menos oito caracteres. Não existe verificação de conta e a senha não é persistida.
- **Recuperação:** `/forgot-password` simula a confirmação, informa que nenhum e-mail foi enviado e permite abrir `/reset-password`. A redefinição valida a confirmação, mas não altera credenciais reais.
- **Entrevista:** escolha uma modalidade em `/dashboard/simulations` ou `/dashboard/training`. Na preparação, o teste de microfone é opcional. Entre na sala, avance pela pergunta, inicie e conclua sua resposta e prossiga à próxima etapa. Os estados são pré-definidos. Nada interpreta sua fala.
- **Recuperação de conexão:** no menu de opções da sala, use “Simular falha de conexão” e depois “Reconectar demonstração”. O encerramento antecipado solicita confirmação e cria uma sessão parcial local.
- **Relatório:** `/dashboard/performance` apresenta as seis competências, radar, evolução, feedbacks, análises e transcrição fictícia. O seletor permite consultar diferentes sessões. A exportação baixa um arquivo de texto identificado como demonstrativo.
- **Listening:** `/dashboard/listening` usa a síntese de voz do navegador/sistema para comunicações fictícias, com velocidade ajustável, pausa, resposta objetiva e transcrição. A disponibilidade de vozes depende do navegador. Sem voz disponível, a transcrição permite continuar o exercício.
- **Estudos:** `/dashboard/study-plan` permite navegar por semanas, escolher dias, concluir tarefas e adicionar atividades semanais recorrentes. A semana inicial e os dados históricos são exemplos ancorados em **1 de dezembro de 2026**.
- **Preferências:** idioma, tema, perfil, meta, favoritos, tarefas, sessões e seleção de plano persistem apenas no `localStorage` do navegador. Não há sincronização entre dispositivos. Configurações oferece restauração dos dados de exemplo.
- **Assinatura:** selecionar um plano apenas atualiza o estado local. Nenhum cartão, checkout, contrato, fatura ou renovação é criado. Todos os recursos estão disponíveis na demonstração.

O teste de microfone usa `getUserMedia` e Web Audio apenas para medir a entrada local. A câmera oferece uma prévia local opcional. As permissões só são solicitadas por uma ação explícita; os fluxos funcionam sem concedê-las. Nenhum áudio ou vídeo é gravado ou enviado. Os dispositivos e os contextos de áudio são liberados ao encerrar o teste ou sair da tela. HTTPS ou localhost é necessário para acessar esses recursos.

## Telas

| Área           | Rotas                                                                     |
| -------------- | ------------------------------------------------------------------------- |
| Comercial      | `/`, `/privacy`, `/terms`                                                 |
| Acesso         | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding` |
| Painel         | `/dashboard`                                                              |
| Treinamento    | `/dashboard/simulations`, `/dashboard/examiner`, `/dashboard/training`    |
| Prática        | `/dashboard/listening`, `/dashboard/questions`                            |
| Acompanhamento | `/dashboard/study-plan`, `/dashboard/performance`, `/dashboard/history`   |
| Conta          | `/dashboard/settings`, `/dashboard/subscription`                          |

Todas as telas oferecem português e inglês, com perguntas de prática mantidas em inglês. O menu lateral pode ser recolhido no desktop e abre como navegação móvel em telas menores. A busca de páginas também funciona com `Ctrl+K` ou `Cmd+K`.

## Arquitetura

```text
src/
  app/                    Rotas, layouts, metadados, loading e tratamento de erros
  components/
    ui/                   Button, Dialog e primitivas reutilizáveis
    layout/               Estrutura da área do piloto e navegação
    shared/               Marca, preferências, avisos, áudio e ondas visuais
    charts/               Gráficos de evolução e radar
    providers/            Estado compartilhado, idioma, tema e persistência
  features/
    marketing/            Landing page e documentos da demonstração
    auth/                 Acesso e onboarding simulados
    dashboard/            Visão geral
    examiner/             Preparação e sala da entrevista
    training/             Catálogo, listening e banco de questões
    performance/          Relatórios e histórico
    study/                Plano de estudos e calendário
    settings/             Perfil e preferências
    billing/              Planos demonstrativos
  hooks/                  Microfone local e síntese de voz do navegador
  services/               Contratos futuros, serviço mock e armazenamento local
  lib/                    Máquina de estados, regra ICAO, datas e exportação
  types/                  Tipos de domínio
  mocks/                  Conteúdo e dados demonstrativos tipados
  config/                 Navegação e estado das integrações futuras
  styles/                 Tokens, temas e layouts responsivos
public/images/            Fotografias servidas localmente
tests/                    Testes de domínio e de navegador
```

Os componentes seguem a composição do shadcn/ui, com `class-variance-authority`, `Slot` e `Dialog` do Radix. `components.json` prepara a inclusão de novos componentes pelo CLI. Os tokens de tema e componentes podem ser ampliados sem alterar a lógica de domínio.

`services/local-store.ts` valida a estrutura persistida, recupera dados ausentes ou corrompidos e descarta registros inválidos. O acesso ao armazenamento é tratado para navegadores em que ele esteja indisponível. A chave é `aerospeak.demo.v1`.

`lib/session-machine.ts` centraliza as transições permitidas da entrevista: preparação, conexão, examinadora falando, espera, candidato falando, processamento, próxima etapa, conclusão e erro. A regra de nota está separada em `lib/training.ts`.

## Validação

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

Com o servidor local em execução, rode os testes de navegador:

```powershell
npm.cmd run test:e2e
```

Os testes utilizam o **Google Chrome instalado**, em modo headless, sem baixar um navegador adicional. Para usar Chromium do Playwright, remova `channel: "chrome"` da configuração e instale o navegador no seu ambiente. Câmera e microfone virtuais são ativados somente nos testes.

Há testes para a regra da menor nota, transições da entrevista, recuperação de conexão, validação do armazenamento e autenticação simulada. A suíte de navegador verifica 19 telas em larguras de 1440, 768 e 390 pixels, links internos, imagens e erros de console, além de cadastro, onboarding, preferências, recuperação de senha, favoritos, estudos, áudio, entrevista, exportação e seleção de plano. Resultados, capturas e traces ficam em `test-results/` e `playwright-report/`, ignorados pelo Git.

Para testar uma versão já servida em outro endereço:

```powershell
$env:PREVIEW_URL = 'http://127.0.0.1:3001'
npm.cmd run test:e2e
```

## Integrações previstas

Os contratos estão em `src/services/contracts.ts` e o catálogo em `src/config/integrations.ts`. Nenhum SDK externo está ativo.

| Integração             | Trabalho necessário na próxima etapa                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| Supabase               | Autenticação real, sessões, banco de dados, políticas de acesso e armazenamento          |
| OpenAI Realtime API    | Credenciais temporárias emitidas pelo servidor, áudio em tempo real, eventos e avaliação |
| HeyGen LiveAvatar      | Provisionamento seguro de sessões e reprodução do avatar                                 |
| WebRTC                 | Negociação de mídia, reconexão, gerenciamento de dispositivos e encerramento de sessões  |
| Stripe ou Mercado Pago | Checkout no servidor, assinatura persistida e webhooks verificados                       |

Ao conectar serviços reais, a autorização, a avaliação e os pagamentos devem ser controlados pelo servidor. O estado demonstrativo no navegador não é um mecanismo de segurança ou controle de acesso. Nunca coloque segredos em variáveis `NEXT_PUBLIC_*`.

## Recursos visuais

Fotografias do Pexels, baixadas para uso local:

- Aeronave em aproximação: [imagem 358319](https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg).
- Aeronave no pátio: [imagem 912050](https://images.pexels.com/photos/912050/pexels-photo-912050.jpeg).
- Retrato ilustrativo: [imagem 1181686](https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg).

Sarah Mitchell é uma personagem fictícia; o retrato não representa uma examinadora real associada ao projeto. Não foram criados depoimentos, números de clientes, certificações ou parcerias institucionais.
