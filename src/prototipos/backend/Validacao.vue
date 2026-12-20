<script setup lang="ts">
import { ref, computed } from 'vue'

interface AtividadeRegistrada {
  id: number
  semana: string
  tipo: string
  data: string
  inicio: string
  fim: string
  duracaoMinutos: number
  evidenciaNome: string
}

const META_HORAS_SEMANAIS = 8
const META_MINUTOS_SEMANAIS = META_HORAS_SEMANAIS * 60

const TIPOS_VALIDOS = [
  'acao_tecnica',
  'reuniao',
  'orientacao',
  'estudo',
  'producao',
  'evento',
  'gestao',
] as const

const tipoAtividade = ref('')
const erroTipo = ref('')

const dataAtividade = ref('2026-12-18')
const erroData = ref('')

const horarioInicio = ref('09:00')
const horarioFim = ref('11:00')
const erroHorario = ref('')

const evidencia = ref<File | null>(null)
const erroEvidencia = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)

const enviadoComSucesso = ref(false)

// Dados fictícios iniciais (semana 2026-W51, cobrindo 14/12 a 20/12/2026)
const atividadesRegistradas = ref<AtividadeRegistrada[]>([
  {
    id: 1,
    semana: '2026-W51',
    tipo: 'acao_tecnica',
    data: '2026-12-15',
    inicio: '08:00',
    fim: '11:30',
    duracaoMinutos: 210,
    evidenciaNome: 'relatorio-campo.pdf',
  },
  {
    id: 2,
    semana: '2026-W51',
    tipo: 'reuniao',
    data: '2026-12-17',
    inicio: '14:00',
    fim: '16:00',
    duracaoMinutos: 120,
    evidenciaNome: 'ata-reuniao.pdf',
  },
])

function parseHoraParaMinutos(hora: string): number | null {
  const partes = hora.split(':')
  if (partes.length !== 2) return null
  const h = Number(partes[0])
  const m = Number(partes[1])
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 60 + m
}

function obterChaveSemanaISO(dataIso: string): string {
  const [anoStr, mesStr, diaStr] = dataIso.split('-')
  const data = new Date(Date.UTC(Number(anoStr), Number(mesStr) - 1, Number(diaStr)))
  if (Number.isNaN(data.getTime())) return '2026-W51'

  const diaSemana = data.getUTCDay() || 7
  data.setUTCDate(data.getUTCDate() + 4 - diaSemana)
  const anoISO = data.getUTCFullYear()
  const inicioAno = new Date(Date.UTC(anoISO, 0, 1))
  const numeroSemana = Math.ceil(((data.getTime() - inicioAno.getTime()) / 86400000 + 1) / 7)

  return `${anoISO}-W${String(numeroSemana).padStart(2, '0')}`
}

function formatarHorasMinutos(minutos: number): string {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return m === 0 ? `${h}h` : `${h}h ${String(m).padStart(2, '0')}min`
}

const semanaAtual = computed(() =>
  dataAtividade.value ? obterChaveSemanaISO(dataAtividade.value) : '2026-W51',
)

const resumoPorSemana = computed(() => {
  const mapa = new Map<string, number>()

  // Garante que a semana do formulário apareça mesmo sem envios ainda
  mapa.set(semanaAtual.value, mapa.get(semanaAtual.value) ?? 0)

  for (const item of atividadesRegistradas.value) {
    mapa.set(item.semana, (mapa.get(item.semana) ?? 0) + item.duracaoMinutos)
  }

  return Array.from(mapa.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([semana, totalMinutos]) => {
      const diferencaMinutos = totalMinutos - META_MINUTOS_SEMANAIS
      const percentual = Math.min(100, Math.round((totalMinutos / META_MINUTOS_SEMANAIS) * 100))
      const atingiuMeta = totalMinutos >= META_MINUTOS_SEMANAIS

      return {
        semana,
        totalMinutos,
        totalFormatado: formatarHorasMinutos(totalMinutos),
        metaFormatada: `${META_HORAS_SEMANAIS}h`,
        diferencaMinutos,
        diferencaFormatada:
          diferencaMinutos >= 0
            ? `+${formatarHorasMinutos(diferencaMinutos)} acima da meta`
            : `${formatarHorasMinutos(Math.abs(diferencaMinutos))} abaixo da meta`,
        percentual,
        atingiuMeta,
      }
    })
})

function validarTipo(): boolean {
  if (!tipoAtividade.value || !(TIPOS_VALIDOS as readonly string[]).includes(tipoAtividade.value)) {
    erroTipo.value = 'Tipo de atividade inválido. Selecione uma opção permitida.'
    return false
  }

  erroTipo.value = ''
  return true
}

function validarData(): boolean {
  if (!dataAtividade.value) {
    erroData.value = 'Informe a data da atividade.'
    return false
  }

  erroData.value = ''
  return true
}

function validarHorario(): boolean {
  if (!horarioInicio.value || !horarioFim.value) {
    erroHorario.value = ''
    return true
  }

  if (horarioInicio.value > horarioFim.value) {
    erroHorario.value = 'O horário de início não pode ser maior que o de fim.'
    return false
  }

  erroHorario.value = ''
  return true
}

function validarEvidencia(): boolean {
  if (!evidencia.value) {
    erroEvidencia.value = 'A evidência é obrigatória. Selecione um arquivo.'
    return false
  }

  erroEvidencia.value = ''
  return true
}

function onEvidenciaChange(event: Event) {
  const input = event.target as HTMLInputElement
  evidencia.value = input.files?.[0] ?? null
  enviadoComSucesso.value = false
  validarEvidencia()
}

function handleSubmit() {
  enviadoComSucesso.value = false

  const tipoOk = validarTipo()
  const dataOk = validarData()
  const horarioOk = validarHorario()
  const evidenciaOk = validarEvidencia()

  if (!tipoOk || !dataOk || !horarioOk || !evidenciaOk) {
    return
  }

  const inicioMin = parseHoraParaMinutos(horarioInicio.value)
  const fimMin = parseHoraParaMinutos(horarioFim.value)

  if (inicioMin !== null && fimMin !== null && fimMin >= inicioMin) {
    const duracaoMinutos = fimMin - inicioMin
    atividadesRegistradas.value.unshift({
      id: Date.now(),
      semana: obterChaveSemanaISO(dataAtividade.value),
      tipo: tipoAtividade.value,
      data: dataAtividade.value,
      inicio: horarioInicio.value,
      fim: horarioFim.value,
      duracaoMinutos,
      evidenciaNome: evidencia.value!.name,
    })
  }

  enviadoComSucesso.value = true
}
</script>

<template>
  <div class="container">
    <form novalidate @submit.prevent="handleSubmit">
      <div class="form-header">
        <h1>Validar Atividade</h1>
        <p>Preencha os campos obrigatórios para validar a atividade.</p>
      </div>

      <div v-if="enviadoComSucesso" class="balao-sucesso" role="status" aria-live="polite">
        dados enviados com sucesso!
      </div>

      <div class="form-group">
        <label for="atividade">Tipo / Atividade</label>
        <select
          id="atividade"
          v-model="tipoAtividade"
          name="atividade"
          :class="{ 'input-error': Boolean(erroTipo) }"
          @change="() => { enviadoComSucesso = false; validarTipo() }"
        >
          <option value="">Selecione um tipo...</option>
          <option value="acao_tecnica">Ação Técnica</option>
          <option value="reuniao">Reunião</option>
          <option value="orientacao">Orientação</option>
          <option value="estudo">Estudo</option>
          <option value="producao">Produção</option>
          <option value="evento">Evento</option>
          <option value="gestao">Gestão</option>
          <option value="invalido">Tipo Inválido (teste)</option>
        </select>
        <span v-if="erroTipo" class="error-message">{{ erroTipo }}</span>
      </div>

      <div class="form-group">
        <label for="data">Data</label>
        <input
          id="data"
          v-model="dataAtividade"
          type="date"
          name="data"
          :class="{ 'input-error': Boolean(erroData) }"
          @input="() => { enviadoComSucesso = false; validarData() }"
        />
        <span v-if="erroData" class="error-message">{{ erroData }}</span>
      </div>

      <fieldset class="form-group fieldset-reset">
        <legend>Horário</legend>

        <div class="input-row">
          <div class="input-wrapper">
            <label for="horario_inicio">Início</label>
            <input
              id="horario_inicio"
              v-model="horarioInicio"
              type="time"
              name="horario_inicio"
              :class="{ 'input-error': Boolean(erroHorario) }"
              @input="() => { enviadoComSucesso = false; validarHorario() }"
            />
          </div>

          <div class="input-wrapper">
            <label for="horario_fim">Fim</label>
            <input
              id="horario_fim"
              v-model="horarioFim"
              type="time"
              name="horario_fim"
              :class="{ 'input-error': Boolean(erroHorario) }"
              @input="() => { enviadoComSucesso = false; validarHorario() }"
            />
          </div>
        </div>
        <span v-if="erroHorario" class="error-message">{{ erroHorario }}</span>
      </fieldset>

      <div class="form-group">
        <label for="evidencias">Evidências</label>
        <input
          ref="fileInputRef"
          id="evidencias"
          type="file"
          name="evidencias"
          :class="{ 'input-error': Boolean(erroEvidencia) }"
          @change="onEvidenciaChange"
        />
        <small v-if="evidencia">Arquivo selecionado: {{ evidencia.name }}</small>
        <small v-else>Adicione documentos ou arquivos que comprovem a atividade.</small>
        <span v-if="erroEvidencia" class="error-message">{{ erroEvidencia }}</span>
      </div>

      <div class="form-actions">
        <input type="submit" value="Enviar para Validação" />
      </div>

      <section class="resumo-semanal" aria-label="Soma de horas por semana">
        <div class="resumo-header">
          <h2>Horas por Semana</h2>
          <span>Meta: {{ META_HORAS_SEMANAIS }}h</span>
        </div>

        <div class="semana-lista">
          <div v-for="item in resumoPorSemana" :key="item.semana" class="semana-card">
            <div class="semana-topo">
              <strong>{{ item.semana }}</strong>
              <span :class="['status-meta', item.atingiuMeta ? 'meta-ok' : 'meta-pendente']">
                {{ item.totalFormatado }} / {{ item.metaFormatada }}
              </span>
            </div>

            <div class="barra-progresso" role="progressbar" :aria-valuenow="item.percentual" aria-valuemin="0" aria-valuemax="100">
              <div
                class="barra-preenchida"
                :class="{ 'barra-completa': item.atingiuMeta }"
                :style="{ width: `${item.percentual}%` }"
              ></div>
            </div>

            <small class="diferenca-texto">
              {{ item.diferencaFormatada }} ({{ item.percentual }}%)
            </small>
          </div>
        </div>
      </section>
    </form>
  </div>
</template>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f7f7;
}

form {
  display: flex;
  flex-direction: column;
  gap: 20px;

  margin: 0 auto;
  padding: 20px 16px;

  background: #ffffff;
  border: 1px solid var(--borda, #d8dfdd);
  border-radius: var(--raio, 8px);

  box-shadow: 0 2px 10px rgba(20, 117, 110, 0.05);
}

.form-header {
  padding-bottom: 16px;
  border-bottom: 1px solid #edf0ef;
}

.form-header h1 {
  margin: 0 0 6px;
  color: var(--texto, #162221);
  font-size: 1.35rem;
  font-weight: 650;
}

.form-header p {
  margin: 0;
  color: var(--texto, #162221);
  font-size: 0.85rem;
  line-height: 1.4;
}

.balao-sucesso {
  position: relative;
  padding: 12px 16px;
  border-radius: 999px;
  background: #e6f4ea;
  border: 1px solid #34a853;
  color: #137333;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 4px 12px rgba(19, 115, 51, 0.12);
}

.balao-sucesso::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -7px;
  transform: translateX(-50%) rotate(45deg);
  width: 12px;
  height: 12px;
  background: #e6f4ea;
  border-right: 1px solid #34a853;
  border-bottom: 1px solid #34a853;
}

.fieldset-reset {
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-group label,
.form-group legend {
  color: var(--texto, #162221);
  font-size: 0.88rem;
  font-weight: 600;
}

select,
input {
  box-sizing: border-box;
  width: 100%;

  padding: 12px;

  border: 1px solid #d8dfdd;
  border-radius: 7px;

  background: #ffffff;
  color: var(--texto, #162221);

  font-family: inherit;
  font-size: 0.95rem;

  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

select:focus,
input:focus {
  border-color: var(--teal-900, #14756e);
  box-shadow: 0 0 0 3px rgba(20, 117, 110, 0.1);
}

.input-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.input-wrapper label {
  color: var(--texto-2, #5f6d6b);
  font-size: 0.75rem;
  font-weight: 500;
}

input[type="file"] {
  padding: 8px;
  background: var(--teal-50, #eef7f6);
  font-size: 0.85rem;
}

input[type="file"]::file-selector-button {
  padding: 7px 10px;
  margin-right: 10px;
  border: none;
  border-radius: 5px;
  background: var(--teal-50, #eef7f6);
  color: var(--teal-900, #14756e);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.form-group small {
  color: var(--texto-2, #5f6d6b);
  font-size: 0.75rem;
  line-height: 1.4;
}

.form-actions {
  margin-top: 4px;
  padding-top: 18px;
  border-top: 1px solid var(--teal-50, #eef7f6);
}

input[type="submit"] {
  width: 100%;
  padding: 13px 16px;
  border: none;
  border-radius: 7px;
  background: var(--teal-900, #14756e);
  color: #fff;
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
}

.input-error {
  border-color: #c5221f;
  box-shadow: 0 0 0 3px rgba(197, 34, 31, 0.1);
}

.error-message {
  color: #c5221f;
  font-size: 0.78rem;
  font-weight: 500;
}

.resumo-semanal {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #edf0ef;
}

.resumo-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.resumo-header h2 {
  margin: 0;
  font-size: 1rem;
  color: var(--texto, #162221);
}

.resumo-header span {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--teal-900, #14756e);
}

.semana-lista {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.semana-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  border: 1px solid #e2e8e6;
  border-radius: 7px;
  background: #fafcfb;
}

.semana-topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.88rem;
}

.status-meta {
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.78rem;
}

.meta-pendente {
  background: #fef7e0;
  color: #b06000;
}

.meta-ok {
  background: #e6f4ea;
  color: #137333;
}

.barra-progresso {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: #e3eae8;
  overflow: hidden;
}

.barra-preenchida {
  height: 100%;
  background: var(--teal-900, #14756e);
  transition: width 0.25s ease;
}

.barra-completa {
  background: #1e8e3e;
}

.diferenca-texto {
  color: var(--texto-2, #5f6d6b);
  font-size: 0.76rem;
}
</style>