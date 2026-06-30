# Supabase Schema - Jornada BB

Fase executada: Fase 2, criacao da estrutura SQL.

Nenhuma migration foi aplicada automaticamente. Os arquivos foram gerados para execucao manual no Supabase.

## Arquivos criados

- `supabase/schema.sql`
- `supabase/migrations/001_initial_schema.sql`

Os dois arquivos possuem o mesmo schema inicial. Use `schema.sql` no SQL Editor do Supabase ou use a migration com Supabase CLI.

## Como aplicar

Opcao 1: SQL Editor do Supabase

1. Acesse o projeto no Supabase.
2. Abra `SQL Editor`.
3. Copie o conteudo de `supabase/schema.sql`.
4. Execute o SQL.

Opcao 2: Supabase CLI

1. Configure o projeto Supabase localmente.
2. Use a migration `supabase/migrations/001_initial_schema.sql`.
3. Rode o fluxo normal da CLI para aplicar migrations.

## Extensao

O schema habilita:

```sql
create extension if not exists pgcrypto;
```

Uso:

- gerar UUIDs com `gen_random_uuid()`.

## Funcao de updated_at

Funcao criada:

```sql
public.set_updated_at()
```

Ela atualiza `updated_at = now()` antes de updates.

Triggers criados:

- `set_players_updated_at`
- `set_students_updated_at`
- `set_student_progress_updated_at`
- `set_user_profiles_updated_at`

Observacao: `purchases` nao possui `updated_at` no requisito, entao nao recebe trigger.

## Tabelas

### `players`

Representa cada player/cliente que vende a mesma plataforma.

Colunas:

- `id uuid primary key`
- `slug text unique not null`
- `name text not null`
- `checkout_url text`
- `support_whatsapp text`
- `public_domain text`
- `active boolean default true`
- `created_at timestamptz`
- `updated_at timestamptz`

Registro inicial inserido:

```text
slug: jornada-bb
name: Jornada BB
checkout_url: https://checkout.example.com/jornada-bb
support_whatsapp: https://wa.me/5500000000000
public_domain: https://jornada-bb.example.com
```

Esses valores sao placeholders e podem ser atualizados depois.

### `students`

Representa o aluno liberado para um player.

Colunas:

- `id uuid primary key`
- `player_id uuid references players(id)`
- `auth_user_id uuid references auth.users(id)`
- `name text`
- `email text not null`
- `phone text`
- `status text default 'active'`
- `access_status text default 'pending'`
- `created_at timestamptz`
- `updated_at timestamptz`

Constraints:

- `unique (player_id, email)`
- `status in ('active', 'inactive', 'blocked', 'cancelled')`
- `access_status in ('active', 'inactive', 'blocked', 'expired', 'pending')`

Uso previsto:

- webhook cria/atualiza student apos compra aprovada;
- frontend consulta o proprio student para saber acesso/premium.

### `purchases`

Representa compras recebidas do checkout externo.

Colunas:

- `id uuid primary key`
- `player_id uuid references players(id)`
- `student_id uuid references students(id)`
- `buyer_name text`
- `buyer_email text`
- `buyer_phone text`
- `product_name text`
- `checkout_provider text`
- `transaction_id text`
- `status text`
- `raw_payload jsonb`
- `created_at timestamptz`

Constraints/indices:

- unique index parcial em `transaction_id` quando nao for nulo.

Uso previsto:

- webhook grava cada evento aprovado/pago;
- duplicidade por `transaction_id` e evitada no banco.

### `student_progress`

Representa progresso/checklists por aluno.

Colunas:

- `id uuid primary key`
- `student_id uuid references students(id)`
- `auth_user_id uuid references auth.users(id)`
- `progress_key text not null`
- `progress_data jsonb default '{}'::jsonb`
- `created_at timestamptz`
- `updated_at timestamptz`

Constraints:

- `unique (student_id, progress_key)`

Chaves previstas:

- `bbProgresso`
- `bb_rota_posse_checklist_v3`
- outras chaves futuras de progresso.

### `user_profiles`

Representa preferencias/diagnostico de estudo.

Colunas:

- `id uuid primary key`
- `student_id uuid references students(id)`
- `auth_user_id uuid references auth.users(id)`
- `study_profile jsonb default '{}'::jsonb`
- `created_at timestamptz`
- `updated_at timestamptz`

Constraints:

- `unique (student_id)`
- `unique (auth_user_id)`

Uso previsto:

- armazenar o diagnostico hoje salvo localmente em `bb_rota_posse_perfil_v3`.

## Indices

### `players`

- `players_slug_idx`
- `players_active_idx`

### `students`

- `students_email_idx` em `lower(email)`
- `students_player_id_idx`
- `students_auth_user_id_idx`
- `students_access_status_idx`

### `purchases`

- `purchases_player_id_idx`
- `purchases_student_id_idx`
- `purchases_buyer_email_idx` em `lower(buyer_email)`
- `purchases_transaction_id_idx`
- `purchases_transaction_id_unique` parcial, unico quando `transaction_id is not null`
- `purchases_created_at_idx`

### `student_progress`

- `student_progress_student_id_idx`
- `student_progress_auth_user_id_idx`
- `student_progress_key_idx`

### `user_profiles`

- `user_profiles_student_id_idx`
- `user_profiles_auth_user_id_idx`

## RLS

RLS habilitado em todas as tabelas:

- `players`
- `students`
- `purchases`
- `student_progress`
- `user_profiles`

## Policies

### `players`

Policy:

- Authenticated users can read active players

Permite:

- usuario autenticado ler apenas players com `active = true`.

Nao permite:

- insert/update/delete por usuario comum.

### `students`

Policy:

- Students can read own student record

Permite:

- usuario autenticado ler apenas registros com `auth_user_id = auth.uid()`.

Nao permite:

- insert/update/delete por usuario comum.

Escrita administrativa:

- service role via Netlify Functions.

### `purchases`

Policy:

- Students can read own purchases

Permite:

- usuario autenticado ler compras associadas ao seu student.

Nao permite:

- insert/update/delete por usuario comum.

Escrita administrativa:

- service role via webhook.

### `student_progress`

Policies:

- Students can read own progress
- Students can insert own progress
- Students can update own progress
- Students can delete own progress

Permite:

- aluno ler/escrever apenas progresso ligado ao proprio `auth.uid()`.
- inserts/updates validam tambem se `student_id` pertence ao usuario.

### `user_profiles`

Policies:

- Students can read own profile
- Students can insert own profile
- Students can update own profile
- Students can delete own profile

Permite:

- aluno ler/escrever apenas perfil ligado ao proprio `auth.uid()`.
- inserts/updates validam tambem se `student_id` pertence ao usuario.

## Escrita administrativa

Nao foram criadas policies para usuario comum inserir ou alterar:

- `players`
- `students`
- `purchases`

Essas escritas devem acontecer via service role nas Netlify Functions.

## Variaveis necessarias na proxima fase

Frontend:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_CHECKOUT_URL=
VITE_SUPPORT_WHATSAPP=
VITE_SUPPORT_EMAIL=
VITE_PUBLIC_DOMAIN=
```

Netlify Functions:

```bash
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
EMAIL_FROM=
DEFAULT_TEMP_PASSWORD=
WEBHOOK_SECRET=
PLAYER_SLUG=jornada-bb
```

Observacao:

- `PLAYER_SLUG` deve receber o slug de um registro ativo em `players`.
- O webhook busca `players.id` pelo slug e usa o UUID encontrado internamente.

## Proximos passos

1. Aplicar `supabase/schema.sql` no Supabase.
2. Conferir se existe um player ativo com `slug = 'jornada-bb'`.
3. Configurar `PLAYER_SLUG` na Netlify.
4. Implementar `src/lib/supabase.ts`.
5. Migrar `useAuth` para Supabase Auth.
6. Reescrever o webhook para usar `players`, `students`, `purchases` e Resend.
