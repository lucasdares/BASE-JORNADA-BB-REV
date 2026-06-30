# Jornada BB reconstruido

Reconstrucao funcional do deploy publicado em `https://jornada-bb.netlify.app`, feita a partir do HTML, CSS, bundle JavaScript e backup local recuperado.

## Rodar localmente

```bash
npm install
npm run dev
```

Build de producao:

```bash
npm run build
npm run preview
```

## Estrutura

- `src/components`: sidebar, modal premium, cards, barra de progresso e botoes compartilhados.
- `src/pages`: landing, login/onboarding, dashboard, cronograma, biblioteca, simulados, mentor, mapas e CineConcurso.
- `src/layouts`: shell autenticado com sidebar desktop e navegacao mobile.
- `src/data`: dados recuperados do bundle, PDFs, links, aulas, simulados e placeholders.
- `src/hooks`: autenticacao Supabase, ofensiva diaria, progresso e localStorage.
- `src/lib`: helpers de env, Supabase, storage, PDFs e IA local.
- `src/routes`: mapeamento das views internas do SPA.
- `public/apostilas_por_materia`: PDFs recuperados.
- `netlify/functions`: webhook de checkout para liberar acesso via Supabase e enviar e-mail via Resend.

## Recuperado exatamente

- HTML do deploy Vite, titulo `Sua Rota da Aprovacao BB`, favicon e nomes dos bundles.
- Bundle JS e CSS publicados em Netlify.
- Paleta principal `#003da5` e `#fcf000`.
- Navegacao original: Painel de Comando, Meu Cronograma, Apostilas, CineConcurso VIP, Arena de Provas, Ajuda com mentor e Mapas Mentais.
- Landing page, onboarding/login, modal premium, WhatsApp, loading screen, dashboard, cronograma, biblioteca, simulados, mentor, mapas e Cine.
- Firebase config original do projeto `jornada-bb`, identificada na auditoria; o runtime atual usa Supabase.
- Links Kirvano, WhatsApp, Google Drive e YouTube encontrados no bundle.
- 14 PDFs recuperados: indice e apostilas 01 a 13.

## Autenticacao e acesso

- Login via Supabase Auth com email e senha.
- Sessao persistida pelo Supabase Auth.
- Dados do aluno lidos em `students`.
- Acesso premium liberado quando `students.access_status = active` e `students.status = active`.
- Compra aprovada processada por `/.netlify/functions/checkout-webhook`.
- Webhook cria usuario no Supabase Auth, faz upsert em `students`, registra `purchases` e envia e-mail via Resend.

## Publicar na Netlify

1. Suba este projeto para um repositorio Git.
2. Na Netlify, crie um site novo apontando para o repositorio.
3. Use:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. O arquivo `netlify.toml` ja inclui rewrite SPA para `index.html`.

## Variaveis de ambiente

Use `.env.example` como base. Configure na Netlify:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_CHECKOUT_URL=
VITE_SUPPORT_WHATSAPP=
VITE_SUPPORT_EMAIL=
VITE_PUBLIC_DOMAIN=

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
EMAIL_FROM=
DEFAULT_TEMP_PASSWORD=
WEBHOOK_SECRET=
PLAYER_SLUG=jornada-bb
```

Para replicar para outro player, crie uma nova linha em `public.players` com outro `slug` e configure `PLAYER_SLUG` na Netlify com esse valor. A funcao busca o player ativo pelo slug e usa o `id` encontrado internamente.

## Observacoes

O deploy original nao tinha `manifest.json`, `sitemap.xml`, `robots.txt`, `service-worker.js`, `asset-manifest.json` ou `_redirects` acessiveis. Rotas diretas como `/dashboard` retornavam 404, entao a reconstrucao usa navegacao interna de SPA.

O passo a passo completo para replicar para novos players esta em [docs/REPLICAR_CLIENTE.md](docs/REPLICAR_CLIENTE.md).
