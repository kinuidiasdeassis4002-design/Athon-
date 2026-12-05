# Athon — PWA de treino (offline-first)

Arquivos estáticos, sem build. Publique a pasta inteira em qualquer hospedagem HTTPS (Vercel, Netlify, GitHub Pages).

- `index.html` — app completo (HTML + CSS + JS)
- `sw.js` — service worker (cache offline + atualização com botão)
- `manifest.webmanifest` — instalação na tela inicial
- `icons/` — logo e ícones
- `vercel.json` — impede cache antigo do `sw.js`

## Publicar uma nova versão
1. Altere o que quiser no `index.html` (e, se quiser, `APP_VERSION` dentro dele).
2. **Troque `CACHE` em `sw.js`** (ex.: `athon-v1.2.1`). É essa mudança que faz o celular detectar a versão nova.
3. Faça o deploy. Ao abrir o app, aparece o aviso **"Nova versão do Athon → Atualizar"**. Os dados não são apagados.

## Dados
Ficam no `localStorage` do aparelho (não vão para servidor nenhum).
Use **Ajustes → Exportar backup** com frequência: limpar dados do navegador ou trocar de celular apaga tudo.
