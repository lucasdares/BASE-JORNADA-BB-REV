# Checklist de Producao

Use este checklist antes do deploy oficial.

☐ Build OK
☐ Lint OK
☐ TypeScript OK
☐ Supabase conectado
☐ Login funcionando
☐ Logout funcionando
☐ Sessao persistente
☐ Players funcionando
☐ Students funcionando
☐ Purchases funcionando
☐ Progress funcionando
☐ Webhook funcionando
☐ Resend funcionando
☐ Deploy Netlify OK

## Conferencias recomendadas

- [ ] `.env.example` esta atualizado.
- [ ] Variaveis da Netlify configuradas.
- [ ] `PLAYER_SLUG` existe em `public.players` e esta ativo.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` esta configurada somente no ambiente server-side da Netlify.
- [ ] Webhook exige `WEBHOOK_SECRET`.
- [ ] Compra aprovada cria usuario no Supabase Auth.
- [ ] Compra aprovada cria/atualiza `students`.
- [ ] Compra aprovada registra `purchases`.
- [ ] E-mail de acesso chega no comprador.
- [ ] Botao de checkout abre o link correto.
- [ ] Botao de suporte abre o link correto.
- [ ] Dominio publico esta correto.
