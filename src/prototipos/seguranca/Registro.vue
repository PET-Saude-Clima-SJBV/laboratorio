<script setup>
import { ref } from 'vue'

const LIMITE = 300
const tipos = ['Reunião', 'Oficina', 'Visita a território', 'Estudo']

const pessoa = ref('')
const data = ref('')
const tipo = ref(tipos[0])
const horas = ref(1)
const descricao = ref('')
const erro = ref('')
const registros = ref([])

function registrar() {
  erro.value = ''
  if (!pessoa.value.trim() || !data.value) {
    erro.value = 'Preencha a pessoa e a data.'
    return
  }
  if (horas.value < 0 || horas.value > 24) {
    erro.value = 'As horas devem estar entre 0 e 24.'
    return
  }
  if (descricao.value.length > LIMITE) {
    erro.value = `A descrição pode ter no máximo ${LIMITE} caracteres.`
    return
  }
  registros.value.push({
    pessoa: pessoa.value.trim(),
    data: data.value,
    tipo: tipo.value,
    horas: horas.value,
    descricao: descricao.value,
  })
  descricao.value = ''
}

// Exemplo FIXO e fictício, com marcação inofensiva (só negrito).
const exemploFicticio = 'Visita ao território <b>(esta parte virou negrito)</b>'
</script>

<template>
  <h1>Registro de atividade</h1>
  <p class="sub">
    Formulário de teste com dados fictícios. Nada é enviado nem salvo: os registros
    ficam só na memória desta página.
  </p>

  <form class="form" @submit.prevent="registrar">
    <label>Pessoa (nome fictício)
      <input v-model="pessoa" type="text" maxlength="60" required />
    </label>
    <label>Data
      <input v-model="data" type="date" required />
    </label>
    <label>Tipo
      <select v-model="tipo">
        <option v-for="t in tipos" :key="t" :value="t">{{ t }}</option>
      </select>
    </label>
    <label>Horas
      <input v-model.number="horas" type="number" min="0" max="24" step="0.5" />
    </label>
    <label>Descrição ({{ descricao.length }}/{{ LIMITE }})
      <textarea v-model="descricao" :maxlength="LIMITE" rows="4"></textarea>
    </label>
    <p v-if="erro" class="erro">{{ erro }}</p>
    <button type="submit">Registrar</button>
  </form>

  <h2>Registros desta sessão</h2>
  <p v-if="registros.length === 0">Nenhum registro ainda.</p>
  <table v-else class="tabela">
    <thead>
      <tr><th>Pessoa</th><th>Data</th><th>Tipo</th><th>Horas</th><th>Descrição</th></tr>
    </thead>
    <tbody>
      <tr v-for="(r, i) in registros" :key="i">
        <td>{{ r.pessoa }}</td>
        <td>{{ r.data }}</td>
        <td>{{ r.tipo }}</td>
        <td>{{ r.horas }}</td>
        <td>{{ r.descricao }}</td>
      </tr>
    </tbody>
  </table>

  <h2>O que aconteceria sem escape (exemplo fictício)</h2>
  <p>
    Suponha que alguém escreveu esta descrição:
    <code>{{ exemploFicticio }}</code>
  </p>
  <table class="tabela">
    <thead>
      <tr><th>Como a lista exibe</th><th>Resultado</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>Sem escape (<code v-pre>v-html</code>)</td>
        <td><span v-html="exemploFicticio"></span></td>
      </tr>
      <tr>
        <td>Com escape (<code v-pre>{{ }}</code>)</td>
        <td>{{ exemploFicticio }}</td>
      </tr>
    </tbody>
  </table>
  <p>
    Sem escape, o navegador tratou o texto como HTML e a marcação funcionou. Aqui era só
    negrito, mas o mesmo caminho serviria para um script, que rodaria na tela de quem
    abre a lista de validação.
  </p>

  <h2>A defesa</h2>
  <ul>
    <li>Exibir a descrição com <code v-pre>{{ }}</code>, como a tabela de registros acima faz: o Vue trata o conteúdo como texto.</li>
    <li>Não usar <code v-pre>v-html</code> com texto digitado por usuários.</li>
    <li>Validar o que entra: limite de tamanho, horas de 0 a 24 e tipo em lista fechada.</li>
    <li>No sistema real, repetir a validação no servidor e usar cookie <code v-pre>HttpOnly</code> e uma política de segurança de conteúdo (CSP).</li>
    <li>Se for indispensável exibir HTML, sanitizar com uma biblioteca como a DOMPurify. Isso exigiria mexer no <code v-pre>package.json</code>, então precisa avisar o grupo antes.</li>
  </ul>
</template>

<style scoped>
.form { display: grid; gap: .75rem; max-width: 480px; margin-bottom: 1.5rem; }
.form label { display: grid; gap: .25rem; }
.erro { color: #b00020; }
.tabela { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
.tabela th, .tabela td { border: 1px solid #ccc; padding: .5rem; text-align: left; vertical-align: top; }
.tabela th { background: #f0f0f0; }
</style>