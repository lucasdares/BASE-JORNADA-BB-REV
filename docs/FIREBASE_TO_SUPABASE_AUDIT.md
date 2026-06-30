# Auditoria Firebase para Supabase

Data da auditoria: 2026-06-30

Escopo executado: somente Fase 1. Nenhuma migracao foi aplicada.

## Resumo executivo

O codigo ativo da plataforma reconstruida nao possui imports reais de `firebase`, nao possui dependencia `firebase` no `package.json` e nao inicializa Firebase em runtime.

O que existe hoje:

- Uma configuracao Firebase recuperada do deploy original foi identificada na auditoria, mas nao e usada no runtime final.
- Autenticacao funcional reconstruida em `localStorage`, via `src/hooks/useAuth.ts`.
- Progresso do aluno salvo em `localStorage`, via `src/hooks/useProgress.ts`, `src/hooks/useLocalStorage.ts` e `src/lib/storage.ts`.
- Gating de conteudo premium controlado no frontend por `isPremium`.
- Uma Netlify Function `netlify/functions/checkout-webhook.ts` ja preparada parcialmente para Supabase via REST/Admin API, mas ainda nao integrada ao frontend nem ao schema final pedido.

Conclusao: a migracao para Supabase deve substituir principalmente a camada local de autenticacao, sessao, perfil/premium e progresso. O Firebase ativo a remover e apenas a config recuperada/documental; o Firebase real do deploy original nao esta instalado no projeto atual.

## Comandos de auditoria executados

```bash
rg -n "firebase|firebaseConfig|initializeApp|getAuth|auth\.|onAuthStateChanged|signInWithEmailAndPassword|createUserWithEmailAndPassword|getFirestore|firestore|getDoc|setDoc|addDoc|updateDoc|deleteDoc|collection\(|doc\(|storage|getStorage|onSnapshot|signOut|Auth|Firestore" . -g "!node_modules/**" -g "!dist/**" -g "!work/**"
rg -n "jornada-bb\.firebaseapp|firebasestorage|AIzaSyDQtH|SUPABASE|Supabase|supabase|useAuth|localStorage|students|purchases|isPremium|premium|bbProgresso|bb_rota_posse" src netlify docs README.md package.json .env.example -g "!node_modules/**" -g "!dist/**"
```

## Dependencias

Arquivo: `package.json`

Status:

- Nao ha dependencia `firebase`.
- Nao ha dependencia `@supabase/supabase-js` ainda.
- Nao ha dependencia `resend` ainda.

Substituicao futura:

- Adicionar `@supabase/supabase-js`.
- Adicionar `resend` ou usar `fetch` diretamente para a API do Resend nas Netlify Functions.

Risco: baixo para instalar dependencias; medio para trocar o fluxo de autenticacao porque muda a fonte de verdade da sessao.

## Arquivos com Firebase direto

### Configuracao Firebase recuperada

Funcao atual:

- Guarda a configuracao Firebase recuperada do deploy original.
- Nao inicializa app Firebase.
- Nao exporta `auth`, `firestore` ou `storage`.
- Nao e importado por nenhum arquivo ativo.

Itens encontrados:

- `apiKey`
- `authDomain`
- `projectId`
- `storageBucket`
- `messagingSenderId`
- `appId`

O que sera substituido:

- Remover este arquivo apos a criacao de `src/lib/supabase.ts`.
- Criar client Supabase browser com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

Risco da alteracao: baixo. O arquivo nao participa do runtime atual.

## Imports Firebase encontrados

No codigo ativo, nenhum import de Firebase foi encontrado:

- `import ... from "firebase/app"`: nao encontrado.
- `import ... from "firebase/auth"`: nao encontrado.
- `import ... from "firebase/firestore"`: nao encontrado.
- `import ... from "firebase/storage"`: nao encontrado.

Risco da alteracao: baixo. Nao ha imports ativos para remover.

## API Firebase Auth encontrada

No codigo ativo, nenhum uso direto foi encontrado:

- `onAuthStateChanged`: nao encontrado.
- `signInWithEmailAndPassword`: nao encontrado.
- `createUserWithEmailAndPassword`: nao encontrado.
- `signOut` do Firebase: nao encontrado.
- `getAuth`: nao encontrado.

Equivalentes atuais que precisarao migrar:

### `src/hooks/useAuth.ts`

Funcao atual:

- Simula login criando/lendo `jornada_bb_user` em `localStorage`.
- Simula logout removendo `jornada_bb_user`.
- Simula upgrade marcando `isPremium: true` em `localStorage`.
- Exposta para o app como `user`, `isAuthenticated`, `isPremium`, `login`, `logout`, `upgrade`.

Substituicao Supabase:

- `login(email, password)` deve chamar `supabase.auth.signInWithPassword`.
- `logout()` deve chamar `supabase.auth.signOut()`.
- Sessao inicial deve usar `supabase.auth.getSession()`.
- Listener deve usar `supabase.auth.onAuthStateChange()`.
- `isPremium` deve vir de `students`, `user_profiles`, `app_metadata` ou policy equivalente, nao do frontend.
- Registro aberto no frontend deve ser removido/desabilitado; criacao principal deve vir do webhook com service role.

Risco da alteracao: alto. Este hook controla entrada no app, premium gating e estado global de autenticacao.

### `src/App.tsx`

Funcao atual:

- Consome `useAuth()`.
- Decide entre `loading`, `landing`, `login` e `app` usando `isAuthenticated`.
- Chama `login(email, name)` apos submit do formulario.
- Chama `logout()` ao encerrar sessao.
- Chama `upgrade()` no modal premium.

Substituicao Supabase:

- Ajustar assinatura do login para email/senha real.
- Remover upgrade local; premium deve ser liberado via webhook/tabela.
- Tratar loading real de sessao Supabase.
- Manter telas e layout inalterados.

Risco da alteracao: alto. Qualquer regressao aqui bloqueia acesso ao app.

### `src/pages/LoginPage.tsx`

Funcao atual:

- Mantem onboarding visual original.
- Coleta nome, email e senha.
- No submit, chama `onLogin(email, name)`.
- A senha e validada pelo input, mas nao e usada pelo hook atual.
- Registro manual ainda aparece no frontend.

Substituicao Supabase:

- Login deve enviar email e senha para Supabase.
- Registro manual aberto deve ser removido/desabilitado conforme requisito, sem alterar visual alem do minimo necessario.
- Se mantido o formulario visual, o modo "criar conta" deve orientar compra/acesso ou bloquear registro direto.
- Nome pode vir de `students`/`user_profiles`, nao do formulario de login.

Risco da alteracao: medio-alto. Ha risco de alterar o fluxo visual; a migracao deve preservar a tela e trocar apenas comportamento.

## API Firestore encontrada

No codigo ativo, nenhum uso direto foi encontrado:

- `getFirestore`: nao encontrado.
- `getDoc`: nao encontrado.
- `setDoc`: nao encontrado.
- `addDoc`: nao encontrado.
- `updateDoc`: nao encontrado.
- `deleteDoc`: nao encontrado.
- `collection(...)`: nao encontrado.
- `doc(...)`: nao encontrado.
- `onSnapshot`: nao encontrado.

Equivalentes atuais que precisarao virar Supabase Database:

### `src/lib/storage.ts`

Funcao atual:

- Helper generico para ler/escrever `localStorage`.
- Tambem gera `todayKey`, calcula diferenca de dias e monta URL de PDF.

Substituicao Supabase:

- Separar helpers puramente locais de persistencia remota.
- Manter `todayKey`, `daysBetween` e `pdfUrl`.
- Nao usar `localStorage` como fonte de verdade de usuario/premium/progresso.

Risco da alteracao: medio. O helper e usado por auth, progresso, streak e cronograma.

### `src/hooks/useLocalStorage.ts`

Funcao atual:

- Hook generico para persistir estados locais.

Substituicao Supabase:

- Progresso do aluno deve usar queries/mutations em `student_progress`.
- Pode continuar existindo para preferencias nao criticas, mas nao para dados de acesso.

Risco da alteracao: medio. E usado pelo cronograma/progresso.

### `src/hooks/useProgress.ts`

Funcao atual:

- Salva checklists e progresso em `localStorage`.
- Chaves atuais:
  - `bbProgresso`
  - `bb_rota_posse_checklist_v3`

Substituicao Supabase:

- Criar/usar tabela `student_progress`.
- Identificar registros por `auth.uid()`/`student_id`.
- Salvar status de tarefas, progresso semanal e checklist do cronograma.
- Aplicar RLS para aluno ler/escrever apenas o proprio progresso.

Risco da alteracao: medio-alto. Pode afetar dashboard, cronograma e continuidade de estudo.

### `src/pages/DashboardPage.tsx`

Funcao atual:

- Usa `useProgress("bbProgresso")`.
- Usa `isPremium` vindo de `useAuth`.
- Bloqueia/libera recursos premium com base em estado de frontend.

Substituicao Supabase:

- Progresso deve vir de `student_progress`.
- Premium deve vir de `students.status`, `students.access_status`, `purchases.status` ou claim equivalente.
- Nao alterar cards, textos ou layout.

Risco da alteracao: alto. E a primeira tela pos-login e concentra gating premium.

### `src/pages/StudyPlanPage.tsx`

Funcao atual:

- Usa `useLocalStorage("bb_rota_posse_perfil_v3")` para perfil/diagnostico.
- Usa `useProgress("bb_rota_posse_checklist_v3")` para checklist.

Substituicao Supabase:

- `bb_rota_posse_perfil_v3` pode virar `user_profiles.study_profile` ou `students.study_profile`.
- Checklists devem virar `student_progress`.
- RLS por aluno.

Risco da alteracao: medio-alto. Envolve bastante estado, mas isolado na pagina do cronograma.

### `src/hooks/useStreak.ts`

Funcao atual:

- Salva ofensiva diaria em `localStorage` na chave `bb_study_streak_v1`.

Substituicao Supabase:

- Pode virar campo em `student_progress`, `students` ou tabela especifica de atividade.
- Alternativa: manter local se a ofensiva nao for critica, mas a stack final pede banco Supabase.

Risco da alteracao: baixo-medio. Afeta indicador visual, nao bloqueia acesso.

## Firebase Storage encontrado

No codigo ativo, nenhum uso direto de Firebase Storage foi encontrado:

- `getStorage`: nao encontrado.
- `storageBucket` aparecia apenas na configuracao recuperada do deploy original.

Estado atual dos arquivos:

- PDFs sao servidos de `public/apostilas_por_materia`.
- URLs sao montadas por `pdfUrl(fileName)` em `src/lib/storage.ts`.

Substituicao Supabase:

- Nao obrigatoria para a migracao de auth/banco.
- Se no futuro migrar arquivos, usar Supabase Storage, mas isso alteraria a estrategia de entrega dos PDFs. Fora do escopo solicitado.

Risco da alteracao: baixo, desde que PDFs continuem em `public`.

## Collections/regras relacionadas a usuario, progresso, login ou liberacao

Nao ha arquivos de regras Firebase no projeto ativo:

- `firestore.rules`: nao encontrado.
- `storage.rules`: nao encontrado.
- `firebase.json`: nao encontrado.

Regras equivalentes a criar em Supabase:

- RLS em `players`: leitura limitada conforme necessidade administrativa; alunos nao devem editar.
- RLS em `students`: aluno le apenas o proprio registro; service role gerencia criacao/liberacao.
- RLS em `purchases`: aluno pode ler compras proprias se necessario; escrita apenas service role/webhook.
- RLS em `student_progress`: aluno le/escreve apenas o proprio progresso.
- `user_profiles`, se existir: aluno le/escreve apenas o proprio perfil.

Risco da alteracao: alto se RLS for permissivo demais; medio se usar policies padrao por `auth.uid()`.

## Webhook atual

### `netlify/functions/checkout-webhook.ts`

Funcao atual:

- Recebe payload generico de checkout.
- Valida segredo por `WEBHOOK_SECRET`.
- Extrai nome, email, telefone, produto e status.
- Valida status aprovado.
- Tenta criar usuario no Supabase Auth se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` existirem.
- Tenta gravar perfil em `public.users`.
- Nao identifica `PLAYER_SLUG`.
- Nao insere em `players`, `students` e `purchases` no formato final solicitado.
- Nao evita duplicidade por `transaction_id`.
- Nao envia e-mail via Resend.

Substituicao Supabase/Resend:

- Ajustar para usar `PLAYER_SLUG`.
- Extrair e persistir `transaction_id`.
- Fazer upsert idempotente em `students`.
- Inserir/upsert em `purchases`.
- Criar usuario Supabase Auth com `DEFAULT_TEMP_PASSWORD`.
- Enviar email via Resend.
- Retornar status claro.

Risco da alteracao: alto. Esta funcao sera o ponto critico de entrega automatica pos-compra.

## Documentacao com referencias a Firebase

### `README.md`

Referencias atuais:

- Informa que `src/lib` contem config Firebase recuperada.
- Informa que autenticacao atual esta em `localStorage`, no lugar de Firebase Auth/Firestore.

Substituicao:

- Atualizar apos migracao para Supabase.

Risco: baixo.

### `src/data/materials.ts`

Referencia atual:

- Em `placeholders`, registra que a autenticacao foi reconstruida em `localStorage` e que o deploy original usava Firebase Auth/Firestore.

Substituicao:

- Atualizar texto tecnico apenas se essa lista continuar exibida/documentada. Nao alterar conteudo visual do aluno sem necessidade.

Risco: baixo.

## Evidencias do deploy original recuperado

Embora nao faca parte do codigo ativo, o bundle recuperado em `work/recovered/index.pretty.js` mostra que o deploy original usava:

- Firebase config do projeto `jornada-bb`.
- Firebase Auth:
  - listener de auth equivalente a `onAuthStateChanged`;
  - login por email/senha;
  - criacao de usuario por email/senha;
  - reset de senha;
  - sign out.
- Firestore:
  - leitura de documento em `users/{email}`;
  - campo `isPremium` para liberar acesso.

Como `work/` e material de recuperacao/análise, nao deve ser migrado como codigo de producao. Ele serve apenas como referencia funcional.

## Matriz de arquivos afetados para a proxima fase

| Arquivo | Funcao atual | Substituir por | Risco |
| --- | --- | --- | --- |
| Config Firebase recuperada | Config Firebase recuperada, nao usada | Removida do runtime; usar `src/lib/supabase.ts` | Baixo |
| `package.json` | Sem Firebase e sem Supabase | Adicionar Supabase/Resend conforme implementacao | Baixo |
| `.env.example` | Variaveis parciais de checkout/Supabase | Incluir `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `PLAYER_SLUG`, Resend | Baixo |
| `src/hooks/useAuth.ts` | Auth local em `localStorage` | Supabase Auth/session/profile | Alto |
| `src/App.tsx` | Decide telas por auth local | Estado de sessao Supabase | Alto |
| `src/pages/LoginPage.tsx` | Formulario chama login local; registro aberto | Login Supabase; registro fechado/controlado | Medio-alto |
| `src/components/PremiumModal.tsx` | `upgrade()` local apos CTA | Remover upgrade local; checkout/webhook libera | Medio |
| `src/pages/DashboardPage.tsx` | `isPremium` e progresso locais | `students` + `student_progress` | Alto |
| `src/pages/LibraryPage.tsx` | Bloqueio premium por prop local | Bloqueio por status Supabase | Medio |
| `src/pages/SimuladosPage.tsx` | Bloqueio premium por prop local | Bloqueio por status Supabase | Medio |
| `src/pages/MentorPage.tsx` | Bloqueio premium por prop local | Bloqueio por status Supabase | Medio |
| `src/pages/MindMapsPage.tsx` | Bloqueio premium por prop local | Bloqueio por status Supabase | Medio |
| `src/pages/CinePage.tsx` | Bloqueio premium por prop local | Bloqueio por status Supabase | Medio |
| `src/hooks/useProgress.ts` | Progresso em `localStorage` | Tabela `student_progress` com RLS | Medio-alto |
| `src/hooks/useLocalStorage.ts` | Persistencia local generica | Manter apenas para preferencias nao criticas | Medio |
| `src/hooks/useStreak.ts` | Ofensiva em `localStorage` | Campo/tabela no Supabase ou preferencia local | Baixo-medio |
| `src/pages/StudyPlanPage.tsx` | Perfil e checklist em localStorage | `user_profiles`/`student_progress` | Medio-alto |
| `netlify/functions/checkout-webhook.ts` | Webhook generico parcialmente Supabase | Fluxo final com `players`, `students`, `purchases`, Resend e idempotencia | Alto |
| `docs/REPLICAR_CLIENTE.md` | Guia atual de replicacao | Atualizar apos schema/webhook final | Baixo |
| `README.md` | Documenta Firebase recuperado/localStorage | Atualizar apos Supabase | Baixo |

## Recomendacao de ordem para a migracao

1. Criar schema Supabase com RLS antes de tocar no frontend.
2. Criar `src/lib/supabase.ts` e instalar `@supabase/supabase-js`.
3. Migrar `useAuth.ts` mantendo a mesma API publica sempre que possivel.
4. Ajustar `App.tsx` para loading/session real.
5. Fechar registro manual no frontend.
6. Migrar premium status para `students`.
7. Migrar progresso para `student_progress`.
8. Reescrever webhook com `PLAYER_SLUG`, `students`, `purchases`, idempotencia e Resend.
9. Remover `src/lib/firebase.ts` do runtime. Concluido na preparacao de producao.
10. Rodar testes de login, webhook aprovado/recusado/duplicado, email, logout, sessao e progresso.

## Riscos principais

- Login quebrar por diferenca entre auth local e sessao Supabase.
- Usuario criado pelo webhook nao aparecer como premium no frontend se o frontend nao consultar `students`.
- RLS bloquear leituras legitimas ou permitir acesso indevido.
- Duplicidade de compra se `transaction_id` nao tiver indice unico.
- Registro manual continuar aberto no frontend, contrariando o fluxo de venda.
- Progresso local se perder se nao houver estrategia de migracao/importacao.

## Status final da Fase 1

Fase 1 concluida.

Nenhuma migracao foi implementada nesta etapa.
