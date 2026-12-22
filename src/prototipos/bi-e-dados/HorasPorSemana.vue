<script setup>
import { computed, ref } from 'vue'
import atividadesData from '../../dados/atividades-ficticias.json'

const META_SEMANAL = 8

const pessoaSelecionada = ref('todas')
const semanaSelecionada = ref('todas')
const modoVisualizacao = ref('agrupado')

const pessoas = computed(() => {
  return [...new Set(atividadesData.map((item) => item.pessoa))].sort()
})

const semanas = computed(() => {
  return [...new Set(atividadesData.map((item) => Number(item.semana)))].sort((a, b) => a - b)
})

const registrosFiltrados = computed(() => {
  return atividadesData.filter((item) => {
    const matchPessoa =
      pessoaSelecionada.value === 'todas' || item.pessoa === pessoaSelecionada.value
    const matchSemana =
      semanaSelecionada.value === 'todas' || Number(item.semana) === Number(semanaSelecionada.value)
    return matchPessoa && matchSemana
  })
})

const pessoasAtivas = computed(() => {
  if (pessoaSelecionada.value !== 'todas') return [pessoaSelecionada.value]
  return pessoas.value
})

const semanasAtivas = computed(() => {
  if (semanaSelecionada.value !== 'todas') return [Number(semanaSelecionada.value)]
  return semanas.value
})

// Matriz: { [semana]: { [pessoa]: totalHoras } }
const matrizHoras = computed(() => {
  const mapa = {}
  for (const semana of semanasAtivas.value) {
    mapa[semana] = {}
    for (const pessoa of pessoasAtivas.value) {
      mapa[semana][pessoa] = 0
    }
  }

  for (const item of registrosFiltrados.value) {
    const semana = Number(item.semana)
    const pessoa = item.pessoa
    if (mapa[semana] && pessoa in mapa[semana]) {
      mapa[semana][pessoa] += Number(item.horas) || 0
    }
  }
  return mapa
})

const maiorValor = computed(() => {
  let max = META_SEMANAL
  for (const semana of semanasAtivas.value) {
    const valores = Object.values(matrizHoras.value[semana] || {})
    if (modoVisualizacao.value === 'empilhado') {
      const soma = valores.reduce((acc, v) => acc + v, 0)
      if (soma > max) max = soma
    } else {
      for (const v of valores) {
        if (v > max) max = v
      }
    }
  }
  return max
})

const totalGeralHoras = computed(() => {
  return registrosFiltrados.value.reduce((acc, item) => acc + (Number(item.horas) || 0), 0)
})

// Ranking de horas por pessoa (respeitando filtros de pessoa/semana)
const rankingPessoas = computed(() => {
  const totais = new Map()
  for (const pessoa of pessoasAtivas.value) {
    totais.set(pessoa, { pessoa, horas: 0, semanas: new Set() })
  }

  for (const item of registrosFiltrados.value) {
    const atual = totais.get(item.pessoa)
    if (atual) {
      atual.horas += Number(item.horas) || 0
      atual.semanas.add(Number(item.semana))
    }
  }

  const qtdSemanasRef = Math.max(semanasAtivas.value.length, 1)
  const metaEsperada = META_SEMANAL * qtdSemanasRef

  return [...totais.values()]
    .sort((a, b) => b.horas - a.horas || a.pessoa.localeCompare(b.pessoa))
    .map((entry, idx) => ({
      posicao: idx + 1,
      pessoa: entry.pessoa,
      horas: entry.horas,
      metaEsperada,
      deltaMeta: entry.horas - metaEsperada,
      atingiuMeta: entry.horas >= metaEsperada,
      cor: corPessoa(pessoas.value.indexOf(entry.pessoa)),
    }))
})

const paleta = ['#0f766e', '#2563eb', '#d97706', '#7c3aed', '#db2777']

function corPessoa(index) {
  return paleta[Math.max(index, 0) % paleta.length]
}

function percentualAltura(valor) {
  return Math.max((valor / maiorValor.value) * 100, valor > 0 ? 4 : 0)
}

const percentualLinhaMeta = computed(() => {
  return Math.min(Math.max((META_SEMANAL / maiorValor.value) * 100, 0), 100)
})
</script>

<template>
  <section class="horas-por-semana">
    <header class="cabecalho">
      <div>
        <h2>Horas por Semana por Pessoa</h2>
        <p class="subtitulo">
          Fonte: <code>src/dados/atividades-ficticias.json</code> · Meta: {{ META_SEMANAL }}h/semana
        </p>
      </div>
      <div class="kpi">
        <span>Total filtrado</span>
        <strong>{{ totalGeralHoras.toFixed(1) }}h</strong>
      </div>
    </header>

    <div class="controles">
      <label>
        Pessoa
        <select v-model="pessoaSelecionada">
          <option value="todas">Todas</option>
          <option v-for="pessoa in pessoas" :key="pessoa" :value="pessoa">
            {{ pessoa }}
          </option>
        </select>
      </label>

      <label>
        Semana
        <select v-model="semanaSelecionada">
          <option value="todas">Todas</option>
          <option v-for="semana in semanas" :key="semana" :value="semana">
            Semana {{ semana }}
          </option>
        </select>
      </label>

      <label>
        Layout
        <select v-model="modoVisualizacao">
          <option value="agrupado">Barras agrupadas</option>
          <option value="empilhado">Barras empilhadas</option>
        </select>
      </label>
    </div>

    <div class="legenda">
      <span v-for="pessoa in pessoasAtivas" :key="pessoa" class="legenda-item">
        <i
          class="swatch"
          :style="{ backgroundColor: corPessoa(pessoas.indexOf(pessoa)) }"
        />
        {{ pessoa }}
      </span>
      <span class="legenda-item legenda-meta">
        <i class="linha-swatch" />
        Meta semanal ({{ META_SEMANAL }}h)
      </span>
    </div>

    <div class="grafico-container" role="img" aria-label="Gráfico de barras de horas por semana">
      <div class="eixo-y">
        <span>{{ maiorValor.toFixed(0) }}h</span>
        <span>{{ (maiorValor / 2).toFixed(0) }}h</span>
        <span>0h</span>
      </div>

      <div class="area-plotagem">
        <div
          class="linha-meta"
          :style="{ bottom: `calc(${percentualLinhaMeta}% + 34px)` }"
          title="Meta de 8 horas semanais"
        >
          <span class="tag-meta">Meta {{ META_SEMANAL }}h</span>
        </div>

        <div class="colunas-semana">
          <div v-for="semana in semanasAtivas" :key="semana" class="grupo-semana">
            <!-- Modo agrupado -->
            <div v-if="modoVisualizacao === 'agrupado'" class="barras-agrupadas">
              <div
                v-for="pessoa in pessoasAtivas"
                :key="pessoa"
                class="barra-wrapper"
                :title="`${pessoa} — Semana ${semana}: ${matrizHoras[semana][pessoa].toFixed(1)}h (meta ${META_SEMANAL}h)`"
              >
                <span class="valor-barra">
                  {{ matrizHoras[semana][pessoa].toFixed(1) }}h
                </span>
                <div
                  class="barra"
                  :style="{
                    height: `${percentualAltura(matrizHoras[semana][pessoa])}%`,
                    backgroundColor: corPessoa(pessoas.indexOf(pessoa)),
                  }"
                />
                <span class="rotulo-pessoa">{{ pessoa.split(' ')[0] }}</span>
              </div>
            </div>

            <!-- Modo empilhado -->
            <div v-else class="barra-empilhada-wrapper">
              <span class="valor-barra">
                {{
                  Object.values(matrizHoras[semana])
                    .reduce((acc, v) => acc + v, 0)
                    .toFixed(1)
                }}h
              </span>
              <div class="pilha">
                <div
                  v-for="pessoa in pessoasAtivas"
                  :key="pessoa"
                  class="segmento"
                  :title="`${pessoa} — Semana ${semana}: ${matrizHoras[semana][pessoa].toFixed(1)}h`"
                  :style="{
                    height: `${percentualAltura(matrizHoras[semana][pessoa])}%`,
                    backgroundColor: corPessoa(pessoas.indexOf(pessoa)),
                  }"
                />
              </div>
            </div>

            <div class="rotulo-semana">Semana {{ semana }}</div>
          </div>
        </div>
      </div>
    </div>

    <section class="ranking" aria-label="Ranking de horas por pessoa">
      <div class="ranking-header">
        <h3>Ranking de horas por pessoa</h3>
        <span class="ranking-meta">
          Referência: {{ (META_SEMANAL * Math.max(semanasAtivas.length, 1)).toFixed(0) }}h no recorte
        </span>
      </div>

      <table class="tabela-ranking">
        <thead>
          <tr>
            <th>#</th>
            <th>Pessoa</th>
            <th>Horas</th>
            <th>Vs. meta</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in rankingPessoas" :key="item.pessoa">
            <td class="col-pos">{{ item.posicao }}º</td>
            <td>
              <span class="pessoa-cell">
                <i class="swatch" :style="{ backgroundColor: item.cor }" />
                {{ item.pessoa }}
              </span>
            </td>
            <td><strong>{{ item.horas.toFixed(1) }}h</strong></td>
            <td :class="item.deltaMeta >= 0 ? 'positivo' : 'negativo'">
              {{ item.deltaMeta >= 0 ? '+' : '' }}{{ item.deltaMeta.toFixed(1) }}h
            </td>
            <td>
              <span class="badge" :class="item.atingiuMeta ? 'ok' : 'pendente'">
                {{ item.atingiuMeta ? 'Meta atingida' : 'Abaixo da meta' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </section>
</template>

<style scoped>
.horas-por-semana {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  font-family: system-ui, -apple-system, sans-serif;
  color: #0f172a;
}

.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.cabecalho h2 {
  margin: 0;
  font-size: 1.25rem;
}

.subtitulo {
  margin: 4px 0 0;
  font-size: 0.875rem;
  color: #64748b;
}

.kpi {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 14px;
  text-align: right;
}

.kpi span {
  display: block;
  font-size: 0.75rem;
  color: #64748b;
}

.kpi strong {
  font-size: 1.15rem;
}

.controles {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}

.controles label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.8rem;
  color: #475569;
}

.controles select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #0f172a;
}

.legenda {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  margin-bottom: 16px;
  font-size: 0.85rem;
}

.legenda-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  display: inline-block;
}

.linha-swatch {
  width: 18px;
  border-top: 2px dashed #dc2626;
  display: inline-block;
}

.grafico-container {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 12px;
  align-items: stretch;
  min-height: 290px;
}

.eixo-y {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-bottom: 34px;
  font-size: 0.75rem;
  color: #64748b;
  text-align: right;
}

.area-plotagem {
  position: relative;
  display: flex;
}

.linha-meta {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 2px dashed #dc2626;
  pointer-events: none;
  z-index: 2;
}

.tag-meta {
  position: absolute;
  right: 8px;
  top: -20px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  border-radius: 999px;
  padding: 1px 8px;
  font-size: 0.7rem;
  font-weight: 600;
}

.colunas-semana {
  display: flex;
  gap: 20px;
  align-items: flex-end;
  width: 100%;
  border-left: 1px solid #cbd5e1;
  border-bottom: 1px solid #cbd5e1;
  padding: 16px 16px 8px;
  overflow-x: auto;
}

.grupo-semana {
  flex: 1;
  min-width: 140px;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 240px;
  justify-content: flex-end;
}

.barras-agrupadas {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12px;
  width: 100%;
  height: 100%;
}

.barra-wrapper {
  flex: 1;
  max-width: 64px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

.barra {
  width: 100%;
  border-radius: 6px 6px 0 0;
  transition: height 0.25s ease;
}

.barra-empilhada-wrapper {
  width: 84px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

.pilha {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column-reverse;
  overflow: hidden;
  border-radius: 6px 6px 0 0;
}

.segmento {
  width: 100%;
  transition: height 0.25s ease;
}

.valor-barra {
  font-size: 0.72rem;
  font-weight: 600;
  margin-bottom: 4px;
  color: #334155;
}

.rotulo-pessoa {
  margin-top: 6px;
  font-size: 0.72rem;
  color: #475569;
  white-space: nowrap;
}

.rotulo-semana {
  margin-top: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #0f172a;
}

.ranking {
  margin-top: 22px;
  border-top: 1px solid #e2e8f0;
  padding-top: 16px;
}

.ranking-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 10px;
}

.ranking-header h3 {
  margin: 0;
  font-size: 1rem;
}

.ranking-meta {
  font-size: 0.8rem;
  color: #64748b;
}

.tabela-ranking {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.tabela-ranking th,
.tabela-ranking td {
  padding: 8px 10px;
  border-bottom: 1px solid #f1f5f9;
  text-align: left;
}

.tabela-ranking th {
  color: #475569;
  font-weight: 600;
  font-size: 0.8rem;
}

.col-pos {
  font-weight: 700;
  color: #334155;
  width: 48px;
}

.pessoa-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.positivo {
  color: #0f766e;
  font-weight: 600;
}

.negativo {
  color: #b91c1c;
  font-weight: 600;
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.ok {
  background: #ccfbf1;
  color: #0f766e;
}

.badge.pendente {
  background: #fee2e2;
  color: #b91c1c;
}
</style>