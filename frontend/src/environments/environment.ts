// Ambiente de PRODUÇÃO (build padrão, servido pelo nginx).
// apiUrl relativo: o nginx faz o proxy de /api para o backend (mesma origem).
export const environment = {
  production: true,
  apiUrl: '/api',
};
