// Descobre quem criou cada página de src/prototipos (autor do primeiro commit do arquivo)
// e grava src/autores.json. Roda sozinho antes de npm run dev e npm run build.
// Precisa do histórico completo do Git (fetch-depth: 0 no GitHub Actions).
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// nomes diferentes no Git para a mesma pessoa, e o nome que aparece no site
const NOMES = {
  'sofiabarroslopes': 'Sofia Barros Lopes',
  'rafaelferraz': 'Rafael Ferraz',
  'caioferreiradomenezes': 'Caio Ferreira de Menezes',
  'cristianovianadacruzjunior': 'Cristiano Viana da Cruz Junior',
  'emanuelleportogoncalves': 'Emanuelle Porto Goncalves',
  'rezescarlet': 'Reze Scarlet',
  'matheusromano': 'Matheus Romano',
};
const chave = (nome) => nome.toLowerCase().replace(/[^a-z]/g, '');
const exibir = (nome) => NOMES[chave(nome)] ?? nome;

const RAIZ = 'src/prototipos';
const arquivos = [];
const varrer = (pasta) => {
  for (const item of readdirSync(pasta)) {
    const caminho = join(pasta, item);
    if (statSync(caminho).isDirectory()) { if (item !== 'componentes') varrer(caminho); }
    else if (item.endsWith('.vue')) arquivos.push(relative('.', caminho).split(sep).join('/'));
  }
};
varrer(RAIZ);

const autores = {};
for (const arquivo of arquivos) {
  let nomes = '';
  try {
    nomes = execFileSync('git', ['log', '--follow', '--diff-filter=A', '--format=%an', '--', arquivo], { encoding: 'utf8' });
  } catch { /* sem histórico do Git: fica como "Sem autor" */ }
  const primeiro = nomes.trim().split('\n').pop();
  autores[arquivo] = primeiro ? exibir(primeiro) : 'Sem autor';
}

writeFileSync('src/autores.json', JSON.stringify(autores, null, 2) + '\n');
console.log(`autores: ${arquivos.length} páginas`);
