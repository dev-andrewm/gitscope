# Backlog de Execução

Este arquivo acompanha o plano de execução do GitScope por blocos.
Conforme cada bloco for concluído, o status e os entregáveis devem ser atualizados aqui.

## Legenda de Status

- `Pending`
- `In Progress`
- `Done`

## Bloco 1: Fundação do Backend

Status: `Done`

Objetivo:

- separar responsabilidades antes de adicionar testes e novas garantias

Tarefas:

1. Criar a estrutura alvo de backend.
2. Introduzir `RepositoryAdapter`.
3. Refatorar rotas do Express.
4. Isolar a lógica central de sync.

Entregáveis:

- `services/`
- `repositories/`
- `adapters/`
- definição clara de fronteira entre rota, serviço e persistência
- `server/index.js` com responsabilidade apenas HTTP
- lógica de listagem, detalhe e watchlist movida para service layer
- `sync-github.js` mais fino
- núcleo de sync extraído para módulo reutilizável

Critério de saída:

- backend sem regra de negócio espalhada em rota

Conclusão:

- `services/`, `repositories/` e `adapters/` foram criados
- a API agora chama serviços em vez de decidir diretamente entre banco e amostra
- a escolha da origem de dados foi centralizada em adapters
- a lógica principal do sync foi extraída para `scripts/lib/github-sync-service.js`

## Bloco 2: Integridade de Dados

Status: `Done`

Objetivo:

- garantir que ingestão e persistência sejam confiáveis

Tarefas:

5. Formalizar os mappers `GitHub -> domínio -> banco`.
6. Adicionar validação com `Zod`.
7. Revisar idempotência do sync.

Entregáveis:

- funções explícitas de transformação
- separação entre payload externo e schema interno
- schemas para payloads do GitHub
- validação de arquivos JSON locais
- persistência com `ON CONFLICT ... DO UPDATE`

Critério de saída:

- ingestão previsível e segura

Conclusão:

- mappers explícitos de GitHub para análise e persistência foram criados em `scripts/lib/github-mappers.js`
- validação com `Zod` foi adicionada para respostas da API do GitHub e para o store JSON local da watchlist
- `github-client` agora valida payloads antes de retorná-los ao restante do sistema
- a escrita de `repository_classifications` e `repository_scores` foi tornada idempotente por versão
- o sync e o seed agora garantem constraints de escrita antes de persistir dados

## Bloco 3: Infra de Testes

Status: `Done`

Objetivo:

- criar a rede de segurança mínima antes de evoluir o produto

Tarefas:

8. Configurar `Vitest`.
9. Criar `src/mocks/`.
10. Criar o primeiro teste unitário do mapper.
11. Criar testes unitários dos validadores `Zod`.
12. Adicionar `MSW`.

Entregáveis:

- `vitest.config.js`
- estrutura inicial de testes
- payloads JSON reais da API do GitHub
- cobertura do mapeamento principal `GitHub -> schema interno`
- interceptação de chamadas HTTP

Critério de saída:

- primeira camada de testes rápida e determinística

Conclusão:

- `Vitest` foi configurado como base de testes do projeto
- o diretório `src/mocks/github/` foi criado com payload realista de repositório GitHub
- o primeiro teste unitário do mapper foi implementado
- testes unitários dos schemas/validadores com `Zod` foram implementados
- `MSW` foi instalado e preparado como dependência da infraestrutura de testes para os próximos blocos

## Bloco 4: Sync e Persistência sob Teste

Status: `Done`

Objetivo:

- validar o coração operacional do projeto

Tarefas:

13. Teste de integração de idempotência do sync.
14. Testes de watchlist.
15. Modo `dry run`.
16. Banco efêmero para testes.

Entregáveis:

- execução dupla com mesmo payload e confirmação de registro único
- persistência correta da watchlist
- execução do sync sem persistência real
- estratégia com `pg-mem` ou banco temporário

Critério de saída:

- fluxo crítico coberto ponta a ponta no backend

Conclusão:

- o sync agora possui teste de integração cobrindo execução dupla com o mesmo payload mockado e validando idempotência
- a watchlist possui teste de integração cobrindo adicionar, listar e remover com persistência no banco
- foi adicionado modo `dry run` ao sync para executar a coleta sem gravar no banco
- a suíte passou a usar `pg-mem` como banco efêmero de teste
- a data de snapshot foi tornada determinística no fluxo de persistência para garantir consistência entre execuções e testes

## Bloco 5: Resiliência e Observabilidade

Status: `Done`

Objetivo:

- preparar o sistema para operar sem quebrar quando dependências externas falharem

Tarefas:

17. Implementar política de rate limit.
18. Adicionar logging estruturado.
19. Implementar graceful degradation.

Entregáveis:

- leitura de `X-RateLimit-Remaining`
- `exponential backoff`
- logger consistente
- fallback para dados existentes no banco
- sinalização de dado stale

Critério de saída:

- sistema degradando com segurança

Conclusão:

- o cliente GitHub agora lê `X-RateLimit-Remaining`, respeita a janela conhecida de rate limit e aplica retry com exponential backoff para `403`, `429` e erros transitórios
- o projeto ganhou logging estruturado em JSON para API, cliente GitHub e sync
- o sync deixou de abortar no primeiro erro externo e passou a registrar jobs em `collection_jobs` com status `completed`, `degraded` ou `failed`
- a API agora expõe metadata de freshness para projetos e stats, permitindo sinalizar quando o radar está servindo dados stale do banco
- o frontend passou a mostrar aviso visual de modo degradado em vez de depender de erro bruto

## Bloco 6: Operação e Escala

Status: `Done`

Objetivo:

- tirar a sincronização do caminho da UI e preparar crescimento

Tarefas:

20. Planejar e estruturar worker de background.
21. Definir interface de cache.
22. Preparar metadata de freshness.

Entregáveis:

- sync desacoplado da API
- estratégia `Cache > Banco > API`
- informação de atualização disponível para backend/UI

Critério de saída:

- arquitetura pronta para produção progressiva

Conclusão:

- a sincronização ganhou um worker dedicado em `scripts/sync-worker.js`, separado do processo HTTP e pronto para rodar em background
- foi criada a infraestrutura de worker em `scripts/lib/github-sync-worker.js`, com execução periódica, modo `--once` e proteção contra ciclos sobrepostos
- a leitura da API agora passa por um decorator de cache em memória, preparando a estratégia `Cache > Repositório`
- o adapter de projetos passou a centralizar essa política de cache sem espalhar lógica pelos serviços
- a metadata de freshness continuou exposta para backend e UI, enquanto a resposta também passou a carregar metadata de entrega do cache

## Bloco 7: Qualidade Transversal

Status: `Done`

Objetivo:

- manter consistência de manutenção no frontend e no código compartilhado

Tarefas:

23. Aplicar `JSDoc` rigoroso nos objetos compartilhados e payloads críticos.
24. Definir padrão `BEM` para o CSS existente.
25. Planejar a migração do fluxo de watchlist para `useActionState`.
26. Reservar `Playwright` apenas para o fluxo crítico E2E final.

Entregáveis:

- base mais sustentável no frontend e no shared
- convenção clara para CSS
- direção definida para evolução do fluxo de watchlist

Critério de saída:

- base mais sustentável sem mexer cedo demais no que ainda está mudando

Conclusão:

- contratos compartilhados e payloads críticos receberam JSDoc mais rigoroso em `shared/`, `src/lib/api.js` e `server/lib/project-service.js`
- o `App.jsx` passou a emitir classes BEM-first, enquanto `styles.css` documenta a migração mantendo aliases legados para evitar regressão visual
- o fluxo de watchlist foi migrado do request manual para `useActionState` em `src/hooks/useWatchlistAction.js`, com estado de pending e erro mais previsível
- o escopo de Playwright ficou explicitamente reservado para o fluxo E2E crítico final: pesquisa de projeto, watchlist e verificação de persistência

## Bloco 8: Decomposição do Frontend

Status: `Done`

Objetivo:

- quebrar o `App.jsx` em fronteiras técnicas claras antes de mover comportamento

Tarefas:

27. Mapear as responsabilidades atuais do `App.jsx`.
28. Definir a árvore alvo de componentes, hooks e utilitários.
29. Extrair constantes e helpers puros para módulos dedicados.
30. Registrar a nova organização de arquivos do frontend.

Entregáveis:

- plano de decomposição do `App.jsx`
- `constants/` ou módulo equivalente para regras estáticas de UI
- `utils/` ou módulo equivalente para formatadores puros
- estrutura alvo documentada para `components/` e `hooks/`

Critério de saída:

- responsabilidades do `App.jsx` separadas conceitualmente antes da extração física

Conclusão:

- constantes estáticas do dashboard foram extraídas de `src/App.jsx` para `src/constants/dashboard.js`
- helper puro de formatação foi extraído para `src/utils/formatters.js`
- a estrutura alvo da refatoração de frontend foi registrada em `FRONTEND_ARCHITECTURE.md`
- `App.jsx` deixou de concentrar valores estáticos e utilitários puros, ficando preparado para os blocos seguintes

## Bloco 9: Extração de Componentes de Apresentação

Status: `Done`

Objetivo:

- reduzir o tamanho do `App.jsx` movendo JSX e interação local para componentes focados

Tarefas:

31. Extrair componentes de filtro.
32. Extrair componentes de card/lista de projeto.
33. Extrair componentes de detalhe/modal.
34. Extrair componentes de layout repetitivo, busca e paginação.

Entregáveis:

- `components/filters/CategoryFilterMenu.jsx`
- `components/filters/LanguageFilterPanel.jsx`
- `components/projects/ProjectCard.jsx`
- `components/projects/DetailPanel.jsx`
- `components/layout/SearchBar.jsx`
- `components/layout/PaginationBar.jsx`
- `components/layout/FilterSidebar.jsx`

Critério de saída:

- `App.jsx` deixa de carregar blocos extensos de JSX e passa a orquestrar composição

Conclusão:

- componentes de filtros foram extraídos para `src/components/filters/`
- componentes de projeto e detalhe foram extraídos para `src/components/projects/`
- componentes de layout da busca, sidebar e paginação foram extraídos para `src/components/layout/`
- `StatCard` foi extraído para `src/components/stats/`
- `App.jsx` passou a orquestrar componentes maiores em vez de carregar todo o JSX do dashboard
- `App.jsx` foi reduzido de 1184 para 600 linhas sem mudança intencional de comportamento

## Bloco 10: Extração da Orquestração de Estado

Status: `Done`

Objetivo:

- tirar do `App.jsx` a maior parte da coordenação de estado assíncrono e filtros

Tarefas:

35. Extrair a lógica de listagem e paginação para hook dedicado.
36. Extrair a lógica de detalhe/modal para hook dedicado.
37. Extrair a lógica de filtros ativos e catálogos derivados.
38. Padronizar handlers e transforms de resposta da API.

Entregáveis:

- `hooks/useProjectsDashboard.js`
- `hooks/useProjectFilters.js`
- `hooks/useProjectDetail.js`
- menos efeitos e menos `useState` concentrados em `App.jsx`

Critério de saída:

- `App.jsx` atua como container fino, sem concentrar fetch, sincronização e derivação de UI

Conclusão:

- filtros, paginação e derivados de busca foram extraídos para `src/hooks/useProjectFilters.js`
- listagem, stats, freshness, watchlist e carregamento remoto foram extraídos para `src/hooks/useProjectsDashboard.js`
- seleção, carregamento de detalhe e comportamento do modal foram extraídos para `src/hooks/useProjectDetail.js`
- `App.jsx` passou a compor hooks e componentes, ficando sem a maior parte dos efeitos e estados diretos
- o contador de linguagens foi preservado em catálogo próprio para evitar que opções mantidas no filtro apareçam com `0`
- `App.jsx` foi reduzido de 600 para 279 linhas

## Bloco 11: Estabilização e Regressão Segura

Status: `Done`

Objetivo:

- garantir que a refatoração não altere comportamento funcional do produto

Tarefas:

39. Revisar contratos entre componentes e hooks.
40. Adicionar ou ajustar testes cobrindo filtros, detalhe, paginação e watchlist.
41. Validar build e fluxo principal após cada extração relevante.
42. Revisar nomes, imports e fronteiras para evitar novo acoplamento.

Entregáveis:

- cobertura atualizada para os fluxos afetados pela refatoração
- `App.jsx` substancialmente reduzido
- frontend com fronteiras mais previsíveis para evolução futura

Critério de saída:

- refatoração concluída sem regressão de comportamento e com legibilidade superior

Conclusão:

- contratos entre hooks e componentes foram revisados após a extração do `App.jsx`
- `useProjectFilters` deixou de expor estado interno e paginação derivada sem o total real da API
- `useProjectDetail` deixou de buscar detalhes automaticamente quando o modal está fechado
- testes do client de API passaram a cobrir filtros, paginação serializada, endpoints de detalhe/stats/watchlist e erros
- testes do service passaram a cobrir paginação, limites, filtro de watchlist, detalhe salvo e estabilidade das opções de insight
- validações executadas: `npm test -- --run` e `npm run build`

## Bloco 12: Base de Autenticação e Banco

Status: `Done`

Objetivo:

- criar a fundação segura para login obrigatório por código enviado ao email

Tarefas:

43. Expandir `users` com metadata de verificação e login.
44. Criar estrutura de códigos de login com hash, expiração e tentativas.
45. Criar estrutura de sessões com token hasheado e expiração.
46. Preparar migration incremental segura para banco existente.
47. Atualizar o migrator para diferenciar banco novo de banco já criado.

Entregáveis:

- `auth_login_codes`
- `auth_sessions`
- `schema_migrations`
- migration idempotente para autenticação
- `db/schema.sql` atualizado para bancos novos

Critério de saída:

- banco novo e banco existente ficam prontos para OTP e sessão sem recriar dados

Conclusão:

- `users` passou a ter `email_verified_at`, `last_login_at` e `updated_at`
- `auth_login_codes` foi criada para armazenar códigos hasheados, expiração, consumo e tentativas
- `auth_sessions` foi criada para sessões por usuário com token hasheado, expiração e revogação futura
- `scripts/migrate.js` passou a aplicar `schema.sql` apenas em banco vazio e migrations pendentes em banco existente
- a migration `001_auth_required.sql` foi aplicada e validada no Postgres local
- validações executadas: `npm test -- --run` e `npm run db:migrate` duas vezes para confirmar idempotência

## Bloco 13: Backend de OTP, Sessão e Email

Status: `Done`

Objetivo:

- implementar o fluxo `email -> código -> sessão`

Tarefas:

48. Criar `auth-service`.
49. Criar `auth-repository`.
50. Criar helpers de cookie e sessão.
51. Criar provider inicial de envio de email em modo dev.
52. Criar endpoints `/api/auth/request-code`, `/api/auth/verify-code`, `/api/auth/session` e `/api/auth/logout`.

Entregáveis:

- login funcional no backend, ainda sem bloquear todo o dashboard

Critério de saída:

- backend consegue gerar código, validar código e criar sessão segura

Conclusão:

- `auth-service` foi criado para normalizar email, gerar código, validar código, criar sessão, consultar sessão e fazer logout
- `postgres-auth-repository` foi criado para persistir códigos de login e sessões usando as tabelas do Bloco 12
- helpers de criptografia foram adicionados para gerar código, gerar token e salvar hash de código/token
- helpers de cookie foram adicionados para ler, definir e limpar cookie `HttpOnly` de sessão
- provider inicial de email em modo dev foi criado via logger, falhando explicitamente em produção sem provedor real
- endpoints `/api/auth/request-code`, `/api/auth/verify-code`, `/api/auth/session` e `/api/auth/logout` foram adicionados
- testes cobrem fluxo de código, criação/consulta/logout de sessão e contrato dos cookies

## Bloco 14: Login Obrigatório em Toda a API

Status: `Done`

Objetivo:

- remover acesso anônimo ao produto

Tarefas:

53. Criar middleware `requireAuth`.
54. Manter público apenas `/api/health` e `/api/auth/*`.
55. Proteger projetos, stats e watchlist.
56. Remover `DEFAULT_USER` do fluxo de produto.
57. Passar `request.user.email` para services de projetos e watchlist.

Entregáveis:

- nenhuma rota de produto funciona sem sessão autenticada

Critério de saída:

- API retorna `401` para qualquer rota de produto sem cookie válido

Conclusão:

- middleware `requireAuth` foi criado para resolver sessão via cookie e bloquear requests sem usuário autenticado
- rotas de projetos, stats e watchlist passaram a exigir sessão
- `DEFAULT_USER` foi removido do fluxo de produto em `server/index.js`
- services de projetos e watchlist agora recebem `request.user.email` nas rotas HTTP
- watchlists foram validadas como isoladas por email autenticado
- testes cobrem bloqueio `401`, passagem de usuário autenticado e ausência de fallback demo nas rotas de produto

## Bloco 15: Segurança, Rate Limit e Proteção da Chave GitHub

Status: `Done`

Objetivo:

- reduzir abuso e proteger limites externos antes de publicar

Tarefas:

58. Adicionar rate limit de envio e verificação de código.
59. Adicionar rate limit de rotas autenticadas e mutações de watchlist.
60. Validar `Origin` e preparar CSRF para mutações.
61. Limitar busca, paginação e filtros excessivos.
62. Garantir que `GITHUB_TOKEN` não apareça em frontend nem logs.

Entregáveis:

- camada mínima de proteção para MVP público

Critério de saída:

- abuso simples de login, busca e mutações é bloqueado por limites claros

Conclusão:

- rate limit em memória foi adicionado para tráfego global, envio/verificação de código, rotas autenticadas e mutações de watchlist
- validação de `Origin` foi adicionada para mutações HTTP
- filtros de `/api/projects` passaram a rejeitar chaves desconhecidas, busca excessiva, página fora do limite e mais de 10 linguagens
- alerta de rate limit baixo do GitHub foi adicionado sem logar token ou headers sensíveis
- configurações `APP_ORIGIN` e `GITHUB_RATE_LIMIT_LOW_REMAINING` foram adicionadas
- testes cobrem rate limit, Origin e validação de filtros

## Bloco 16: Frontend Auth-First

Status: `Done`

Objetivo:

- tornar login a primeira tela do site

Tarefas:

63. Criar `AuthGate`.
64. Separar `DashboardApp` de `App`.
65. Criar `useAuthSession`.
66. Criar tela `VegaLoginScreen` com email e código.
67. Adicionar logout no topo do dashboard.
68. Impedir hooks do dashboard de buscarem dados antes da autenticação.

Entregáveis:

- usuário só vê o GitScope após confirmar o código

Critério de saída:

- antes da autenticação não há cards, filtros, stats nem requests do dashboard

Conclusão:

- `App` passou a orquestrar autenticação via `AuthGate`
- `DashboardApp` foi separado e só é montado após sessão autenticada
- `useAuthSession` foi criado para sessão, envio de código, verificação e logout
- `VegaLoginScreen` foi criada como primeira tela do site
- logout foi adicionado no topo do dashboard
- cliente API passou a enviar cookies com `credentials: "include"`
- testes do cliente API cobrem endpoints de autenticação e cookies

## Bloco 17: Testes, Validação e Fechamento do Login Obrigatório

Status: `Done`

Objetivo:

- garantir que autenticação obrigatória não quebre o produto

Tarefas:

69. Testar OTP válido, inválido, expirado e consumido.
70. Testar sessão válida, expirada e logout.
71. Testar rotas protegidas retornando `401` sem cookie.
72. Testar watchlist isolada por email.
73. Testar client API com cookies e tratamento de `401`.
74. Validar visualmente desktop/mobile.

Entregáveis:

- fluxo completo protegido, testado e validado

Critério de saída:

- `npm test -- --run`, `npm run build` e validação manual do login passam

Conclusão:

- testes de autenticação cobrem OTP válido, inválido, expirado e já consumido
- sessões válidas, expiradas e revogadas por logout estão cobertas
- todas as rotas de projetos, stats e watchlist retornam `401` sem sessão
- watchlists permanecem isoladas pelo email autenticado
- o cliente mantém cookies, preserva erros HTTP e retorna ao login ao receber `401`
- tela de login validada visualmente em desktop e no breakpoint mobile

## Bloco 18: Fundação de Internacionalização no Frontend

Status: `Done`

Objetivo:

- preparar o frontend para suportar português, inglês e espanhol sem reescrever telas depois

Tarefas:

75. Criar catálogo inicial de idiomas suportados.
76. Criar `I18nProvider`, `useI18n` e função `t()`.
77. Persistir idioma escolhido em `localStorage`.
78. Atualizar `document.documentElement.lang` conforme idioma ativo.
79. Criar seletor de idioma reutilizável.
80. Exibir seletor na tela de login e no topo do dashboard.
81. Adicionar testes unitários da camada i18n.

Entregáveis:

- base técnica de i18n pronta para tradução incremental das telas

Critério de saída:

- seletor de idioma aparece em login e dashboard, persiste a escolha e testes/build passam

Conclusão:

- idiomas `pt-BR`, `en` e `es` foram cadastrados
- provider global de i18n foi adicionado ao app
- seletor de idioma reutilizável foi criado e ligado no login/dashboard
- `localStorage` e atributo `lang` do documento passaram a refletir o idioma escolhido
- testes unitários cobrem normalização, tradução e fallback

## Bloco 19: Internacionalização do Login e Autenticação

Status: `Done`

Objetivo:

- oferecer todo o fluxo de acesso em português, inglês e espanhol

Tarefas:

82. Traduzir apresentação, campos, botões e estados da tela de login.
83. Traduzir a validação inicial da sessão.
84. Traduzir feedback de envio, validação, expiração e excesso de tentativas.
85. Preservar códigos de erro da API para tradução segura no frontend.
86. Formatar o horário de expiração conforme o idioma ativo.
87. Adicionar testes das traduções e do mapeamento de erros de autenticação.

Entregáveis:

- login e autenticação totalmente localizados nos três idiomas suportados

Critério de saída:

- troca de idioma atualiza imediatamente textos e feedbacks, com testes/build passando

Conclusão:

- todos os textos do login e da validação de sessão foram adicionados aos catálogos
- mensagens de sucesso e erro agora acompanham o idioma selecionado em tempo real
- códigos e status de erro da API são preservados e mapeados para mensagens localizadas
- horário de validade do código usa a formatação regional do idioma ativo
- testes cobrem textos, interpolação e erros de autenticação

## Bloco 20: Internacionalização do Dashboard

Status: `Done`

Objetivo:

- disponibilizar a apresentação e os indicadores do dashboard nos três idiomas

Tarefas:

88. Traduzir cabeçalho, status, watchlist e logout.
89. Traduzir hero e destaques de posicionamento do radar.
90. Traduzir cards de estatísticas e interpolar dados dinâmicos.
91. Traduzir avisos de erro e modo degradado.
92. Traduzir pipeline explicativo e regras de decisão.
93. Garantir paridade estrutural entre os catálogos de idiomas.
94. Adicionar testes das traduções do dashboard.

Entregáveis:

- dashboard institucional e analítico localizado em português, inglês e espanhol

Critério de saída:

- troca de idioma atualiza topo, hero, stats, avisos e pipeline sem recarregar a página

Conclusão:

- cabeçalho, hero, destaques e ações globais foram internacionalizados
- estatísticas e nota de crescimento usam traduções com dados interpolados
- avisos gerais deixaram de exibir mensagens fixas em português
- pipeline e tabela de regras foram traduzidos nos três idiomas
- teste de paridade garante que todos os catálogos possuam as mesmas chaves

## Bloco 21: Internacionalização da Experiência Principal

Status: `Done`

Objetivo:

- disponibilizar busca, filtros, resultados e leitura contextual nos três idiomas

Tarefas:

95. Traduzir busca e seletor de categoria.
96. Traduzir filtros ativos, ordenação, score, watchlist e linguagens.
97. Traduzir paginação, contadores e estados de carregamento/vazio.
98. Traduzir rótulos e ações dos cards de projetos.
99. Traduzir modal contextual, métricas e ações de watchlist.
100. Localizar taxonomias canônicas sem alterar os valores enviados à API.
101. Formatar números compactos conforme o idioma ativo.
102. Adicionar testes de tradução, taxonomia e formatação regional.

Entregáveis:

- experiência principal localizada em português, inglês e espanhol

Critério de saída:

- troca de idioma atualiza controles, resultados e modal sem alterar filtros ou dados

Conclusão:

- busca, categorias, filtros, ordenação e linguagem foram internacionalizados
- paginação, estados vazios e contadores agora acompanham o idioma ativo
- cards e leitura contextual usam rótulos, ações e números localizados
- insights e categorias do backend são traduzidos apenas para exibição
- valores canônicos permanecem intactos nas consultas à API
- testes cobrem paridade, taxonomias, interpolação e formatação regional

## Bloco 22: Internacionalização do Backend e Emails

Status: `Done`

Objetivo:

- manter o idioma selecionado também nas respostas da API e no fluxo de acesso por email

Tarefas:

103. Enviar o idioma ativo ao backend pelo cabeçalho `Accept-Language`.
104. Normalizar português, inglês e espanhol em middleware próprio.
105. Traduzir erros de autenticação, validação, filtros e limites de uso.
106. Traduzir assunto, conteúdo e expiração do email de código temporário.
107. Localizar textos analíticos controlados dos projetos e indicadores de atualização.
108. Preservar categoria e insight canônicos usados pelos filtros.
109. Manter descrição e README externos no idioma original do GitHub.
110. Adicionar testes unitários e de integração para o contrato localizado.

Entregáveis:

- backend e emails localizados em português, inglês e espanhol

Critério de saída:

- idioma ativo acompanha as requisições e determina mensagens da API, email e análise controlada sem alterar os valores canônicos

Conclusão:

- frontend passou a propagar o idioma ativo em todas as requisições
- middleware centraliza a normalização e o catálogo de mensagens do servidor
- autenticação, limites, validações e indisponibilidade possuem respostas localizadas
- emails de login possuem assunto, instruções e expiração no idioma solicitado
- razões, sinais, riscos, notas de insight e atualização dos projetos são localizados
- dados externos do GitHub e taxonomias canônicas permanecem intactos
- testes cobrem locale, email, conteúdo analítico e cabeçalho HTTP

## Bloco 23: Fechamento de Qualidade da Internacionalização

Status: `Done`

Objetivo:

- concluir a experiência multilíngue com preferência inicial, metadados e resiliência no navegador

Tarefas:

111. Detectar o idioma preferido do navegador na primeira visita.
112. Manter a preferência salva como prioridade nas visitas seguintes.
113. Normalizar variantes regionais como `en-US` e `es-MX`.
114. Sincronizar idioma, título e descrição do documento.
115. Identificar o idioma de cada opção no seletor para tecnologias assistivas.
116. Manter o app funcional quando o armazenamento do navegador estiver restrito.
117. Adicionar testes de prioridade, fallback, metadados e persistência.

Entregáveis:

- experiência multilíngue consistente desde a primeira visita e resiliente a restrições do navegador

Critério de saída:

- preferência salva ou idioma do navegador define a experiência, metadados acompanham a seleção e testes/build passam

Conclusão:

- primeira visita agora respeita português, inglês ou espanhol configurado no navegador
- preferência escolhida e salva continua tendo prioridade
- variantes regionais são convertidas para um idioma suportado
- atributo `lang`, título e descrição da página acompanham o idioma ativo
- opções do seletor declaram seu próprio idioma
- falhas de acesso ao `localStorage` não interrompem a aplicação nem as requisições
- testes cobrem resolução de preferência e sincronização do ambiente

## Ordem Recomendada

1. Bloco 1
2. Bloco 2
3. Bloco 3
4. Bloco 4
5. Bloco 5
6. Bloco 6
7. Bloco 7
8. Bloco 8
9. Bloco 9
10. Bloco 10
11. Bloco 11
12. Bloco 12
13. Bloco 13
14. Bloco 14
15. Bloco 15
16. Bloco 16
17. Bloco 17
18. Bloco 18
19. Bloco 19
20. Bloco 20
21. Bloco 21
22. Bloco 22
23. Bloco 23

## Lote Inicial Recomendado

- Bloco 1 inteiro
- Bloco 2 inteiro
- Bloco 3 até o primeiro teste do mapper
- Depois Bloco 4 começando por idempotência do sync e watchlist
