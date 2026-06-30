# Replicar Jornada BB para um novo player

Este projeto foi preparado para replicacao simples por variaveis de ambiente.

A identidade visual, conteudos, PDFs, modulos, textos, layout e rotas permanecem iguais. Para cada player, altere apenas checkout, suporte, dominio e variaveis tecnicas de Supabase/Resend.

## 1. Duplicar projeto/base

Crie uma copia deste repositorio ou duplique o projeto no seu fluxo de versionamento.

Nao altere arquivos de conteudo, componentes visuais, PDFs ou dados pedagogicos.

## 2. Criar novo site na Netlify

Na Netlify:

- Crie um novo site.
- Aponte para o repositorio/copia do player.
- Configure:
  - Build command: `npm run build`
  - Publish directory: `dist`

O arquivo `netlify.toml` ja esta pronto para SPA.

## 3. Configurar dominio do cliente

No painel da Netlify, conecte o dominio final do player.

Exemplo:

```text
app.player.com.br
```

## 4. Alterar variaveis de ambiente

No site da Netlify, va em:

```text
Site configuration > Environment variables
```

Configure:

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

Uso esperado:

- `VITE_SUPABASE_URL`: URL publica do projeto Supabase.
- `VITE_SUPABASE_ANON_KEY`: chave anon/publishable usada pelo frontend.
- `VITE_CHECKOUT_URL`: link de checkout/oferta/upgrade do player.
- `VITE_SUPPORT_WHATSAPP`: link ou numero de suporte em formato clicavel, preferencialmente `https://wa.me/55...`.
- `VITE_SUPPORT_EMAIL`: email de suporte, usado como fallback se nao houver WhatsApp.
- `VITE_PUBLIC_DOMAIN`: dominio final publicado.
- `SUPABASE_URL`: URL do projeto Supabase para a Netlify Function.
- `SUPABASE_SERVICE_ROLE_KEY`: chave service role para criar/liberar usuario.
- `RESEND_API_KEY`: chave da Resend para envio do e-mail de acesso.
- `EMAIL_FROM`: remetente validado/autorizado na Resend.
- `DEFAULT_TEMP_PASSWORD`: senha inicial enviada ao aluno.
- `WEBHOOK_SECRET`: segredo compartilhado do webhook. A funcao aceita `x-webhook-secret` ou `Authorization: Bearer`.
- `PLAYER_SLUG`: slug do player ativo cadastrado em `public.players`. Exemplo: `jornada-bb`.

Para replicar para outro player, crie uma nova linha em `public.players` e mude somente `PLAYER_SLUG` na Netlify:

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

## 5. Fazer deploy

Faca deploy normalmente pela Netlify.

Apos o deploy, confira:

- Botoes de compra/upgrade abrindo `VITE_CHECKOUT_URL`.
- Botao de suporte abrindo `VITE_SUPPORT_WHATSAPP`.
- Plataforma mantendo layout, cores, textos, modulos e PDFs iguais.

## 6. Configurar webhook no checkout do player

No checkout do player, configure a URL:

```text
https://SEU_DOMINIO/.netlify/functions/checkout-webhook
```

Envie o segredo em um destes formatos:

```text
x-webhook-secret: WEBHOOK_SECRET
Authorization: Bearer WEBHOOK_SECRET
```

## 7. Testar compra aprovada

Envie um webhook de teste com status aprovado.

Campos lidos pela funcao:

- nome
- email
- telefone
- produto
- status da compra
- transaction_id
- provider

Status aceitos como aprovados:

```text
approved, paid, completed, complete, succeeded, success, active
```

## 8. Confirmar criacao/liberacao de acesso

Com Supabase configurado, a funcao:

- cria usuario no Supabase Auth;
- confirma o email;
- registra/atualiza o aluno em `students`;
- registra a compra em `purchases`;
- evita duplicidade por `transaction_id`;
- envia o e-mail de acesso via Resend;
- retorna sucesso.

## Checklist final por player

- `VITE_SUPABASE_URL` configurado.
- `VITE_SUPABASE_ANON_KEY` configurado.
- `VITE_CHECKOUT_URL` configurado.
- `VITE_SUPPORT_WHATSAPP` configurado.
- `VITE_SUPPORT_EMAIL` configurado, se necessario.
- `VITE_PUBLIC_DOMAIN` configurado.
- `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `DEFAULT_TEMP_PASSWORD`, `WEBHOOK_SECRET` e `PLAYER_SLUG` configurados.
- Dominio conectado na Netlify.
- Webhook configurado no checkout.
- Compra aprovada testada.
- Acesso criado/liberado conferido.
