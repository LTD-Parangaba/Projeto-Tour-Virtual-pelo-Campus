FROM oven/bun:1-alpine

WORKDIR /app

# Instalação unificada das dependências do monorepo (raiz + apps/web) com lockfile congelado
COPY package.json bun.lock ./
COPY apps/web/package.json ./apps/web/package.json
RUN bun install --frozen-lockfile

# Cópia do código-fonte e geração do bundle otimizado de produção (Vite -> apps/web/dist)
COPY . .
RUN bun run build

# Porta padrão para visualização da aplicação web
EXPOSE 3000

# Execução enxuta do servidor HTTP servindo apps/web/dist e /data/*
CMD ["bun", "run", "start"]
