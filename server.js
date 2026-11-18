const port = Number(process.env.PORT) || 3000;

const server = Bun.serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = Bun.file(`./apps/web${pathname}`);

    if (await file.exists()) {
      return new Response(file);
    }

    if (pathname === '/index.html') {
      return new Response(
        `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tour Virtual LTD — Ambiente Pronto</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0c0c0e; color: #f4f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { text-align: center; border: 1px solid rgba(255,255,255,0.1); padding: 2.5rem; border-radius: 12px; background: #141417; max-width: 480px; box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
    h1 { color: #ff2a2a; margin-top: 0; font-size: 1.5rem; }
    p { color: #a1a1aa; line-height: 1.6; }
    code { background: #202025; color: #fff; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.9em; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🚀 LTD Parangaba — Tour Virtual</h1>
    <p>Ambiente de desenvolvimento Bun & Docker ativo na porta ${server.port}.</p>
    <p>Pronto para receber a interface da Sprint 1 em <code>apps/web/index.html</code>.</p>
  </div>
</body>
</html>`,
        {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }
      );
    }

    return new Response(
      JSON.stringify({
        erro: 'Recurso não encontrado',
        status: 404,
        pathname: url.pathname,
      }),
      {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  },
});

console.info(`🚀 Servidor Tour Virtual rodando em http://localhost:${server.port}`);
