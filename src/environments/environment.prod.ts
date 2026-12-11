/**
 * Ambiente de produção (`npm run build`, deploy na Vercel).
 *
 * TODO (Fase 1): trocar pela URL real do backend no Render assim que o
 * primeiro deploy existir (ver `backend/README.md` → "Deploy no Render").
 * Até lá, a build de produção aponta para o mesmo backend local — não
 * quebra o build, só não funciona contra um servidor real.
 */
export const environment = {
  production: true,
  apiUrl: 'https://TROCAR-PELA-URL-DO-RENDER.onrender.com/api',
};
