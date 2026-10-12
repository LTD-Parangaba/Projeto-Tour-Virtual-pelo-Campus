FROM oven/bun:1-alpine

WORKDIR /app

# Instalação das dependências com lockfile congelado
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Cópia do restante do código da aplicação
COPY . .

# Porta padrão para visualização da aplicação web
EXPOSE 3000

# Execução do servidor local de desenvolvimento
CMD ["bun", "run", "dev"]
