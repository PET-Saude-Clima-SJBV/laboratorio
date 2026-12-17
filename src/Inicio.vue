<script setup lang="ts">
import { areas, porAutor, prototipos } from './prototipos';

// modelo e exemplo não são de aluno: ficam de fora da vitrine
const vitrine = porAutor
  .map((g) => ({ ...g, prototipos: g.prototipos.filter((p) => p.area !== 'exemplo-de-area' && p.slug !== 'exemplo') }))
  .filter((g) => g.prototipos.length);
const nomeArea = (pasta: string) => areas.find((a) => a.pasta === pasta)?.nome ?? 'Geral';
</script>

<template>
  <h1>Laboratório do Grupo PET II</h1>
  <p class="sub">Espaço para treinar o fluxo de desenvolvimento do HUB e criar protótipos. Pode errar à vontade: nada aqui chega ao sistema real.</p>

  <h2 class="vitrine-titulo">Protótipos por aluno</h2>
  <div class="grade vitrine">
    <section v-for="g in vitrine" :key="g.nome" class="cartao area">
      <h3>{{ g.nome }} <span class="miudo">({{ g.prototipos.length }})</span></h3>
      <ul>
        <li v-for="p in g.prototipos" :key="p.slug">
          <RouterLink :to="`/${p.slug}`">{{ p.titulo }}</RouterLink>
          <span class="miudo">{{ nomeArea(p.area) }}</span>
        </li>
      </ul>
    </section>
  </div>

  <section class="cartao espaco">
    <h2>Como criar o seu protótipo</h2>
    <ol class="passos">
      <li><strong>Traga as novidades:</strong> <code>git pull</code></li>
      <li><strong>Crie a pasta da sua área</strong> em <code>src/prototipos/</code>, por exemplo <code>mapa-de-calor/</code>. Copie a pasta <code>exemplo-de-area/</code> para começar.</li>
      <li><strong>Rode na sua máquina</strong> com <code>npm run dev</code>. Cada <code>.vue</code> da pasta aparece sozinho no menu, dentro da sua área.</li>
      <li><strong>Registre e envie:</strong> <code>git add .</code>, <code>git commit -m "O que você fez"</code>, <code>git pull</code>, <code>git push</code></li>
      <li><strong>Em alguns minutos</strong> o protótipo fica no ar no link público do laboratório.</li>
    </ol>
  </section>

  <div class="grade duas espaco">
    <section class="cartao">
      <h2>O que você já tem pronto</h2>
      <ul>
        <li><code>src/dados/metas.json</code>: as 45 metas oficiais do projeto</li>
        <li><code>src/dados/territorios.json</code>: as 14 unidades de saúde (PSF, UBS, USF)</li>
        <li><code>src/estilo.css</code>: as cores e os estilos do HUB (classes <code>cartao</code>, <code>botao</code>, <code>selo</code>, <code>tabela</code>...)</li>
        <li><code>src/componentes/</code>: componentes para todas as áreas. Criou algo útil? Coloque aqui para os colegas usarem.</li>
      </ul>
    </section>
    <section class="cartao">
      <h2>Regras</h2>
      <ul>
        <li>Só dados fictícios. Nunca dado real de pessoa.</li>
        <li>Mexa só na pasta da sua área. Para mudar algo compartilhado, avise o grupo.</li>
        <li>Sem senhas, tokens ou chaves no código.</li>
      </ul>
    </section>
  </div>

  <p class="miudo">{{ prototipos.length }} protótipo(s) no laboratório. Exercícios guiados: <code>docs/exercicios.md</code>.</p>
</template>

<style scoped>
.passos { margin: 0; padding-left: 1.2rem; display: flex; flex-direction: column; gap: .55rem; line-height: 1.5; }
ul { margin: 0; padding-left: 1.2rem; line-height: 1.7; }
code { background: #EEF0EC; border-radius: 4px; padding: .05rem .35rem; font-size: .88em; }
.espaco { margin-top: 1rem; }
.vitrine-titulo { margin-top: 1.5rem; font-size: 1.15rem; }
.vitrine { grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); margin-top: .75rem; }
.area h3 { margin: 0 0 .5rem; font-size: 1rem; color: var(--teal-900); }
.area ul { list-style: none; padding: 0; line-height: 1.5; }
.area li { display: flex; flex-direction: column; padding: .3rem 0; border-bottom: 1px solid var(--borda); }
.area li:last-child { border-bottom: 0; }
.area a { color: var(--teal-700); font-weight: 600; text-decoration: none; }
.area a:hover { text-decoration: underline; }
.miudo { color: var(--texto-2); font-size: .85rem; margin-top: 1rem; }
</style>
