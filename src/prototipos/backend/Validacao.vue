<script setup lang="ts">
import { ref } from 'vue'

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

const horarioInicio = ref('')
const horarioFim = ref('')
const erroHorario = ref('')

const evidencia = ref<File | null>(null)
const erroEvidencia = ref('')

const enviadoComSucesso = ref(false)

function validarTipo(): boolean {
  if (!tipoAtividade.value || !(TIPOS_VALIDOS as readonly string[]).includes(tipoAtividade.value)) {
    erroTipo.value = 'Tipo de atividade inválido. Selecione uma opção permitida.'
    return false
  }

  erroTipo.value = ''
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
  const horarioOk = validarHorario()
  const evidenciaOk = validarEvidencia()

  if (!tipoOk || !horarioOk || !evidenciaOk) {
    return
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
        <input id="data" type="date" name="data" @input="enviadoComSucesso = false" />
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

.alert {
  padding: 12px;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 500;
}

.alert-error {
  background: #fce8e6;
  color: #c5221f;
  border: 1px solid #fad2cf;
}

.alert-success {
  background: #e6f4ea;
  color: #137333;
  border: 1px solid #ceead6;
}
</style>