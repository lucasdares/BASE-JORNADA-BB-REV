# Deploy da Jornada BB

Este guia prepara a publicacao da plataforma Jornada BB em producao sem alterar layout, identidade visual, modulos, textos, PDFs ou conteudos.

## 1. Como instalar

Requisitos:

- Node.js LTS
- npm
- Conta Netlify
- Projeto Supabase com o schema aplicado
- Conta Resend com remetente configurado

Instale as dependencias:

```bash
npm install
```

## 2. Como rodar localmente

Crie um arquivo `.env` local com base no `.env.example`.

Depois rode:

```bash
npm run dev
```

Build local de producao:

```bash
npm run build
npm run preview
```

## 3. Como publicar na Netlify

No painel da Netlify:

1. Crie um novo site.
2. Conecte o repositorio.
3. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Confirme que o arquivo `netlify.toml` esta no repositorio.

O `netlify.toml` ja configura:

- build com `npm run build`;
- publicacao da pasta `dist`;
- Netlify Functions em `netlify/functions`;
- redirect SPA de `/*` para `/index.html`.

## 4. Como configurar Supabase

1. Abra o SQL Editor do Supabase.
2. Execute o conteudo de `supabase/schema.sql`.
3. Confirme se existe um player ativo:

```sql
select id, slug, name, active
from public.players
where slug = 'jornada-bb';
```

4. Para cada novo player, crie uma linha em `public.players`:

```sql
insert into public.players (
  slug,
  name,
  checkout_url,
  support_whatsapp,
  public_domain,
  active
)
values (
  'player-exemplo',
  'Jornada BB',
  'https://checkout-do-player.example',
  'https://wa.me/5500000000000',
  'https://app.player-exemplo.com',
  true
);
```

## 5. Como configurar Resend

1. Crie ou acesse sua conta Resend.
2. Configure um dominio/remetente autorizado.
3. Gere uma API key.
4. Configure na Netlify:

```bash
RESEND_API_KEY=
EMAIL_FROM=
```

Exemplo de `EMAIL_FROM`:

```bash
EMAIL_FROM=Jornada BB <acesso@seudominio.com>
```

## 6. Como configurar variaveis

Configure na Netlify:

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

Uso:

- `VITE_SUPABASE_URL`: URL publica do Supabase.
- `VITE_SUPABASE_ANON_KEY`: chave anon/publishable do Supabase.
- `VITE_CHECKOUT_URL`: checkout/oferta/upgrade do player.
- `VITE_SUPPORT_WHATSAPP`: suporte principal.
- `VITE_SUPPORT_EMAIL`: suporte por e-mail, fallback.
- `VITE_PUBLIC_DOMAIN`: dominio publico da plataforma.
- `SUPABASE_URL`: URL do Supabase usada pela Function.
- `SUPABASE_SERVICE_ROLE_KEY`: chave service role para criacao/liberacao de acesso.
- `RESEND_API_KEY`: chave Resend.
- `EMAIL_FROM`: remetente dos e-mails de acesso.
- `DEFAULT_TEMP_PASSWORD`: senha inicial enviada ao aluno.
- `WEBHOOK_SECRET`: segredo do webhook.
- `PLAYER_SLUG`: slug ativo em `public.players`.

## 7. Como configurar webhook

No checkout externo do player, configure:

```text
https://SEU_DOMINIO/.netlify/functions/checkout-webhook
```

Envie o segredo em um dos formatos:

```text
x-webhook-secret: WEBHOOK_SECRET
Authorization: Bearer WEBHOOK_SECRET
```

Status aceitos como compra aprovada:

```text
approved, paid, completed, complete, succeeded, success, active
```

Fluxo esperado:

```text
Compra aprovada
Webhook Netlify
Busca player por PLAYER_SLUG
Cria usuario no Supabase Auth
Upsert em students
Registro em purchases
Envio de e-mail via Resend
Aluno acessa com email e senha inicial
```

## 8. Como trocar checkout, suporte e dominio

Para trocar apenas a entrega de um player, altere as variaveis na Netlify:

```bash
VITE_CHECKOUT_URL=
VITE_SUPPORT_WHATSAPP=
VITE_SUPPORT_EMAIL=
VITE_PUBLIC_DOMAIN=
PLAYER_SLUG=
```

Nao altere componentes, PDFs, dados de conteudo, rotas ou estilos.

## 9. Como criar um novo player

1. Crie uma nova linha em `public.players` com um `slug` unico.
2. Crie um novo site na Netlify ou duplique o site base.
3. Configure `PLAYER_SLUG` com o slug criado.
4. Configure checkout, suporte e dominio do player.
5. Faça deploy.
6. Configure o webhook no checkout.
7. Teste uma compra aprovada.
8. Confirme o aluno em `students` e a compra em `purchases`.

## 10. Como atualizar a plataforma

Antes de publicar uma atualizacao:

```bash
npm install
npm run lint
npm run build
```

Tambem valide a Netlify Function:

```bash
npx tsc --noEmit --skipLibCheck --module NodeNext --moduleResolution NodeNext --target ES2022 --lib ES2022,DOM --types node netlify/functions/checkout-webhook.ts
```

Depois publique pela Netlify. Para manter a plataforma replicavel, altere somente codigo tecnico necessario e preserve layout, textos, conteudos, PDFs, modulos e identidade visual.
