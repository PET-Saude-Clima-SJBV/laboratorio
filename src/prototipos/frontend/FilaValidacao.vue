<template>
  <main class="pagina-fila">
    <header class="cabecalho">
      <h1>Fila de Validação de Atividades</h1>
      <p>
        Use <strong>Tab</strong> e <strong>Shift + Tab</strong> para navegar,
        <strong>Enter</strong> ou <strong>Espaço</strong> para acionar e
        <strong>Esc</strong> para cancelar uma devolução.
      </p>

      <div class="controles-topo">
        <!-- Filtro por status -->
        <nav aria-label="Filtrar atividades por status" class="barra-filtros">
          <button
            type="button"
            class="botao"
            :class="{ 'filtro-ativo': filtroAtual === 'pendente' }"
            :aria-pressed="filtroAtual === 'pendente'"
            @click="filtroAtual = 'pendente'"
          >
            Pendentes ({{ contarPorStatus('pendente') }})
          </button>

          <button
            type="button"
            class="botao"
            :class="{ 'filtro-ativo': filtroAtual === 'validada' }"
            :aria-pressed="filtroAtual === 'validada'"
            @click="filtroAtual = 'validada'"
          >
            Validadas ({{ contarPorStatus('validada') }})
          </button>

          <button
            type="button"
            class="botao"
            :class="{ 'filtro-ativo': filtroAtual === 'devolvida' }"
            :aria-pressed="filtroAtual === 'devolvida'"
            @click="filtroAtual = 'devolvida'"
          >
            Devolvidas ({{ contarPorStatus('devolvida') }})
          </button>

          <button
            type="button"
            class="botao"
            :class="{ 'filtro-ativo': filtroAtual === 'todas' }"
            :aria-pressed="filtroAtual === 'todas'"
            @click="filtroAtual = 'todas'"
          >
            Todas ({{ atividadesNoTerritorio.length }})
          </button>
        </nav>

        <!-- Filtro por território usando src/dados/territorios.json -->
        <div class="filtro-territorio">
          <label for="select-territorio">Território:</label>
          <select id="select-territorio" v-model="territorioSelecionado">
            <option value="todos">
              Todos os territórios ({{ territorios.length }})
            </option>
            <option
              v-for="territorio in territorios"
              :key="territorio.codigo"
              :value="territorio.codigo"
            >
              {{ territorio.sigla }} — {{ territorio.nome }}
            </option>
          </select>
        </div>
      </div>
    </header>

    <!-- Feedback acessível após ações -->
    <div
      v-show="mensagemStatus"
      ref="feedbackRef"
      tabindex="-1"
      role="status"
      aria-live="polite"
      class="aviso-status"
    >
      {{ mensagemStatus }}
    </div>

    <!-- Lista de atividades -->
    <section aria-label="Lista de atividades da fila">
      <p v-if="atividadesFiltradas.length === 0" class="cartao estado-vazio">
        Nenhuma atividade encontrada para os filtros selecionados.
      </p>

      <ul v-else class="lista-atividades">
        <li
          v-for="(atividade, indice) in atividadesFiltradas"
          :key="atividade.id"
          class="cartao item-atividade"
        >
          <div class="topo-item">
            <h2>{{ atividade.descricao }}</h2>
            <span class="selo">{{ textoStatus(atividade.status) }}</span>
          </div>

          <p class="metadados">
            <strong>Responsável:</strong> {{ atividade.pessoa }} |
            <strong>Território:</strong> {{ nomeTerritorio(atividade.territorioCodigo) }} |
            <strong>Tipo:</strong> {{ atividade.tipo }} |
            <strong>Carga:</strong> {{ atividade.horas }}h |
            <strong>Data:</strong> {{ atividade.data }}
          </p>

          <p v-if="atividade.motivoDevolucao" class="motivo-salvo">
            <strong>Motivo da devolução:</strong> {{ atividade.motivoDevolucao }}
          </p>

          <!-- Ações para atividades pendentes -->
          <div v-if="atividade.status === 'pendente'" class="acoes">
            <button
              type="button"
              class="botao"
              :aria-label="'Validar atividade: ' + atividade.descricao"
              :ref="(el) => registrarRef(validarBtnRefs, atividade.id, el)"
              @click="validarAtividade(atividade, indice)"
            >
              Validar
            </button>

            <button
              type="button"
              class="botao botao-secundario"
              :aria-label="'Devolver atividade: ' + atividade.descricao"
              :ref="(el) => registrarRef(devolverBtnRefs, atividade.id, el)"
              :aria-expanded="devolvendoId === atividade.id"
              :aria-controls="'form-devolucao-' + atividade.id"
              @click="abrirDevolucao(atividade.id)"
            >
              Devolver
            </button>
          </div>

          <!-- Formulário inline de devolução (fecha com Esc) -->
          <form
            v-if="devolvendoId === atividade.id"
            :id="'form-devolucao-' + atividade.id"
            class="painel-devolucao"
            @submit.prevent="confirmarDevolucao(atividade, indice)"
            @keydown.esc.stop.prevent="cancelarDevolucao(atividade.id)"
          >
            <label :for="'motivo-' + atividade.id">
              Motivo da devolução (pressione Esc para cancelar):
            </label>
            <input
              :id="'motivo-' + atividade.id"
              ref="inputMotivoRef"
              v-model="motivoDigitado"
              type="text"
              required
              placeholder="Ex.: Falta evidência ou descrição incompleta"
            />

            <div class="acoes">
              <button type="submit" class="botao">
                Confirmar devolução
              </button>
              <button
                type="button"
                class="botao botao-secundario"
                @click="cancelarDevolucao(atividade.id)"
              >
                Cancelar
              </button>
            </div>
          </form>

          <!-- Reabrir item validado ou devolvido -->
          <div v-if="atividade.status !== 'pendente'" class="acoes">
            <button
              type="button"
              class="botao botao-secundario"
              :aria-label="'Mover para pendente: ' + atividade.descricao"
              :ref="(el) => registrarRef(reabrirBtnRefs, atividade.id, el)"
              @click="reabrirAtividade(atividade, indice)"
            >
              Mover para pendente
            </button>
          </div>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue';
import territorios from '../../dados/territorios.json';

const atividades = ref([
  {
    id: 1,
    pessoa: 'Ana Clara',
    territorioCodigo: 'psf-i',
    tipo: 'Campo',
    horas: 4,
    data: '2026-12-10',
    descricao: 'Levantamento de pontos de calor na região norte',
    status: 'pendente',
    motivoDevolucao: ''
  },
  {
    id: 2,
    pessoa: 'Carlos Eduardo',
    territorioCodigo: 'ubs-i',
    tipo: 'Documentação',
    horas: 2,
    data: '2026-12-11',
    descricao: 'Atualização do boletim semanal de qualidade do ar',
    status: 'pendente',
    motivoDevolucao: ''
  },
  {
    id: 3,
    pessoa: 'Letícia Souza',
    territorioCodigo: 'usf-i',
    tipo: 'Desenvolvimento',
    horas: 3,
    data: '2026-12-12',
    descricao: 'Ajuste na tabela de indicadores climáticos',
    status: 'pendente',
    motivoDevolucao: ''
  }
]);

const filtroAtual = ref('pendente');
const territorioSelecionado = ref('todos');
const mensagemStatus = ref('');
const devolvendoId = ref(null);
const motivoDigitado = ref('');

const feedbackRef = ref(null);
const inputMotivoRef = ref(null);
const validarBtnRefs = {};
const devolverBtnRefs = {};
const reabrirBtnRefs = {};

const registrarRef = (mapa, id, el) => {
  if (el) mapa[id] = el;
  else delete mapa[id];
};

const nomeTerritorio = (codigo) => {
  const achado = territorios.find((t) => t.codigo === codigo);
  return achado ? `${achado.sigla} — ${achado.nome}` : codigo;
};

const atividadesNoTerritorio = computed(() => {
  if (territorioSelecionado.value === 'todos') return atividades.value;
  return atividades.value.filter(
    (a) => a.territorioCodigo === territorioSelecionado.value
  );
});

const atividadesFiltradas = computed(() => {
  if (filtroAtual.value === 'todas') return atividadesNoTerritorio.value;
  return atividadesNoTerritorio.value.filter(
    (a) => a.status === filtroAtual.value
  );
});

const contarPorStatus = (status) =>
  atividadesNoTerritorio.value.filter((a) => a.status === status).length;

const textoStatus = (status) => {
  const mapa = {
    pendente: 'Pendente',
    validada: 'Validada',
    devolvida: 'Devolvida'
  };
  return mapa[status] || status;
};

const moverFocoAposAcao = async (indiceAnterior) => {
  await nextTick();
  const lista = atividadesFiltradas.value;
  if (lista.length > 0) {
    const item = lista[Math.min(indiceAnterior, lista.length - 1)];
    const alvo =
      validarBtnRefs[item.id] || reabrirBtnRefs[item.id] || devolverBtnRefs[item.id];
    if (alvo) {
      alvo.focus();
      return;
    }
  }
  feedbackRef.value?.focus();
};

const validarAtividade = async (atividade, indice) => {
  atividade.status = 'validada';
  atividade.motivoDevolucao = '';
  if (devolvendoId.value === atividade.id) devolvendoId.value = null;
  mensagemStatus.value = `Atividade "${atividade.descricao}" validada.`;
  await moverFocoAposAcao(indice);
};

const abrirDevolucao = async (id) => {
  devolvendoId.value = id;
  motivoDigitado.value = '';
  await nextTick();
  const input = Array.isArray(inputMotivoRef.value)
    ? inputMotivoRef.value[0]
    : inputMotivoRef.value;
  input?.focus();
};

const cancelarDevolucao = async (id) => {
  devolvendoId.value = null;
  motivoDigitado.value = '';
  await nextTick();
  devolverBtnRefs[id]?.focus();
};

const confirmarDevolucao = async (atividade, indice) => {
  if (!motivoDigitado.value.trim()) return;
  atividade.status = 'devolvida';
  atividade.motivoDevolucao = motivoDigitado.value.trim();
  devolvendoId.value = null;
  motivoDigitado.value = '';
  mensagemStatus.value = `Atividade "${atividade.descricao}" devolvida.`;
  await moverFocoAposAcao(indice);
};

const reabrirAtividade = async (atividade, indice) => {
  atividade.status = 'pendente';
  atividade.motivoDevolucao = '';
  mensagemStatus.value = `Atividade "${atividade.descricao}" voltou para pendente.`;
  await moverFocoAposAcao(indice);
};
</script>

<style scoped>
.pagina-fila {
  max-width: 900px;
  margin: 0 auto;
  padding: 16px;
}

.controles-topo {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin: 16px 0;
}

.barra-filtros,
.acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filtro-ativo {
  outline: 2px solid #0d47a1;
  font-weight: bold;
}

.aviso-status {
  padding: 12px;
  margin-bottom: 16px;
  border-left: 4px solid #1565c0;
  background-color: #e3f2fd;
  color: #0d47a1;
}

.lista-atividades {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.topo-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.painel-devolucao {
  margin-top: 12px;
  padding: 12px;
  border: 1px solid #cbd5e1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

button:focus-visible,
select:focus-visible,
input:focus-visible,
.aviso-status:focus {
  outline: 3px solid #1565c0;
  outline-offset: 2px;
}
</style>