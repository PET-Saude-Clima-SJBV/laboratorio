<script setup>
import { computed, ref } from 'vue'
import atividadesData from '../../dados/atividades-ficticias.json'

const pessoaSelecionada = ref('todas')
const semanaSelecionada = ref('todas')
const modoVisualizacao = ref('agrupado') // 'agrupado' | 'empilhado'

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
  let max = 1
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

const paleta = ['#0f766e', '#2563eb', '#d97706', '#7c3aed', '#db2777']

function corPessoa(index) {
  return paleta[index % paleta.length]
}

function percentualAltura(valor) {
  return Math.max((valor / maiorValor.value) * 100, valor > 0 ? 4 : 0)
}
</script>

<template>
  <section class="horas-por-semana">
    <header class="cabecalho">
      <div>
        <h2>Horas por Semana por Pessoa</h2>
        <p class="subtitulo">Fonte: <code>src/dados/atividades-ficticias.json</code></p>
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
      <span v-for="(pessoa, idx) in pessoasAtivas" :key="pessoa" class="legenda-item">
        <i class="swatch" :style="{ backgroundColor: corPessoa(idx) }" />
        {{ pessoa }}
      </span>
    </div>

    <div class="grafico-container" role="img" aria-label="Gráfico de barras de horas por semana">
      <div class="eixo-y">
        <span>{{ maiorValor.toFixed(0) }}h</span>
        <span>{{ (maiorValor / 2).toFixed(0) }}h</span>
        <span>0h</span>
      </div>

      <div class="colunas-semana">
        <div v-for="semana in semanasAtivas" :key="semana" class="grupo-semana">
          <!-- Modo agrupado -->
          <div v-if="modoVisualizacao === 'agrupado'" class="barras-agrupadas">
            <div
              v-for="(pessoa, idx) in pessoasAtivas"
              :key="pessoa"
              class="barra-wrapper"
              :title="`${pessoa} — Semana ${semana}: ${matrizHoras[semana][pessoa].toFixed(1)}h`"
            >
              <span class="valor-barra">
                {{ matrizHoras[semana][pessoa].toFixed(1) }}h
              </span>
              <div
                class="barra"
                :style="{
                  height: `${percentualAltura(matrizHoras[semana][pessoa])}%`,
                  backgroundColor: corPessoa(idx)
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
                v-for="(pessoa, idx) in pessoasAtivas"
                :key="pessoa"
                class="segmento"
                :title="`${pessoa} — Semana ${semana}: ${matrizHoras[semana][pessoa].toFixed(1)}h`"
                :style="{
                  height: `${percentualAltura(matrizHoras[semana][pessoa])}%`,
                  backgroundColor: corPessoa(idx)
                }"
              />
            </div>
          </div>

          <div class="rotulo-semana">Semana {{ semana }}</div>
        </div>
      </div>
    </div>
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

.colunas-semana {
  display: flex;
  gap: 20px;
  align-items: flex-end;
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
</style>