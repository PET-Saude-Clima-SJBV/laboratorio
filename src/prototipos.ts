import type { Component } from 'vue';
import autores from './autores.json';

/**
 * Descobre sozinho todos os protótipos de src/prototipos/. Nada para registrar.
 *
 *   src/prototipos/Exemplo.vue                     -> página solta (grupo "Geral")
 *   src/prototipos/mapa-de-calor/Painel.vue        -> página "Painel" na área "Mapa de calor"
 *   src/prototipos/mapa-de-calor/componentes/X.vue -> NÃO vira página (peças internas da área)
 *
 * O nome do arquivo vira o título: "PainelDeAlertas.vue" -> "Painel De Alertas".
 * O nome da pasta vira o nome da área: "mapa-de-calor" -> "Mapa de calor".
 */
const arquivos = import.meta.glob<{ default: Component }>(['./prototipos/*.vue', './prototipos/*/*.vue']);

export interface Prototipo {
  slug: string;
  titulo: string;
  area: string;        // pasta da área ('' quando o arquivo está solto em src/prototipos/)
  autor: string;       // quem criou a página, pelo histórico do Git (src/autores.json, gerado no build)
  caminho: string;     // caminho no repositório, para os links do GitHub
  carregar: () => Promise<{ default: Component }>;
}
export interface Area { pasta: string; nome: string; prototipos: Prototipo[] }

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
export const nomeDaArea = (pasta: string) =>
  pasta ? pasta.charAt(0).toUpperCase() + pasta.slice(1).replace(/[-_]+/g, ' ') : 'Geral';

export const prototipos: Prototipo[] = Object.entries(arquivos)
  .map(([caminho, carregar]) => {
    const partes = caminho.replace('./prototipos/', '').split('/');
    const nome = partes.pop()!.replace(/\.vue$/, '');
    const area = partes[0] ?? '';
    return {
      slug: (area ? `${area}/` : '') + kebab(nome),
      titulo: (t => t.charAt(0).toUpperCase() + t.slice(1))(nome.replace(/([a-z0-9])([A-Z])/g, '$1 $2')),
      area,
      autor: (autores as Record<string, string>)[`src/prototipos/${area ? area + '/' : ''}${nome}.vue`] ?? 'Sem autor',
      caminho: `src/prototipos/${area ? area + '/' : ''}${nome}.vue`,
      carregar,
    };
  })
  .sort((a, b) => (a.slug === 'exemplo' ? -1 : b.slug === 'exemplo' ? 1 : a.titulo.localeCompare(b.titulo)));

/** Protótipos agrupados por área: "Geral" primeiro, depois as áreas em ordem alfabética. */
export const areas: Area[] = [...new Set(prototipos.map((p) => p.area))]
  .sort((a, b) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)))
  .map((pasta) => ({ pasta, nome: nomeDaArea(pasta), prototipos: prototipos.filter((p) => p.area === pasta) }));

/** Quem não é aluno não aparece no menu nem na vitrine (os arquivos continuam no repositório). */
const NAO_EXIBIR = ['Matheus Romano'];

/** Protótipos agrupados por aluno: nomes em ordem alfabética, "Sem autor" por último. */
export const porAutor = [...new Set(prototipos.map((p) => p.autor).filter((n) => !NAO_EXIBIR.includes(n)))]
  .sort((a, b) => (a === 'Sem autor' ? 1 : b === 'Sem autor' ? -1 : a.localeCompare(b)))
  .map((nome) => ({ nome, prototipos: prototipos.filter((p) => p.autor === nome && !NAO_EXIBIR.includes(p.autor)) }));

const REPO = 'https://github.com/PET-Saude-Clima-SJBV/laboratorio';
export const linkCodigo = (p: Prototipo) => `${REPO}/blob/main/${p.caminho}`;
export const linkHistorico = (pasta: string) => `${REPO}/commits/main/src/prototipos${pasta ? '/' + pasta : ''}`;
