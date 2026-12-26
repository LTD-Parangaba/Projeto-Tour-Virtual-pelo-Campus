import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

function listarArquivosRecursivo(dir, baseDir = dir) {
  const resultados = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const caminhoCompleto = path.join(dir, entrada.name);
    if (entrada.isDirectory()) {
      resultados.push(...listarArquivosRecursivo(caminhoCompleto, baseDir));
    } else if (entrada.isFile()) {
      const relativo = path.relative(baseDir, caminhoCompleto).split(path.sep).join('/');
      const hashArquivo = crypto
        .createHash('sha256')
        .update(fs.readFileSync(caminhoCompleto))
        .digest('hex');
      resultados.push({ relativo, hashArquivo });
    }
  }
  return resultados;
}

function pwaPrecachePlugin() {
  return {
    name: 'ltd-pwa-precache',
    apply: 'build',
    writeBundle(options) {
      const outDir = options.dir || path.resolve(repoRoot, 'apps/web/dist');
      if (!fs.existsSync(outDir)) {
        return;
      }

      const arquivos = listarArquivosRecursivo(outDir)
        .filter(
          ({ relativo }) =>
            relativo !== 'sw.js' &&
            relativo !== 'precache-manifest.json' &&
            !relativo.endsWith('.map')
        )
        .sort((a, b) => a.relativo.localeCompare(b.relativo));

      const urls = ['/', ...arquivos.map(({ relativo }) => `/${relativo}`)];
      const hash = crypto
        .createHash('sha256')
        .update(JSON.stringify(arquivos))
        .digest('hex')
        .slice(0, 12);

      fs.writeFileSync(
        path.join(outDir, 'precache-manifest.json'),
        JSON.stringify({ version: hash, urls }, null, 2)
      );

      const swDistPath = path.join(outDir, 'sw.js');
      if (fs.existsSync(swDistPath)) {
        const swConteudo = fs.readFileSync(swDistPath, 'utf8');
        const swAtualizado = swConteudo.replace(
          /const BUILD_VERSION = ['"][^'"]*['"];/,
          `const BUILD_VERSION = '${hash}';`
        );
        fs.writeFileSync(swDistPath, swAtualizado);
      }
    },
  };
}

export default defineConfig({
  plugins: [pwaPrecachePlugin()],
  server: {
    fs: {
      allow: [repoRoot],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/ol/')) {
            return 'vendor-ol';
          }
          return undefined;
        },
      },
    },
  },
});
