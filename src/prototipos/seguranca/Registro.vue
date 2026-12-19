<script setup>
import { computed, ref } from 'vue'

const LIMITE_PESSOA = 60
const LIMITE_DESCRICAO = 300
const tipos = ['Reunião', 'Oficina', 'Visita a território', 'Estudo']

// Caracteres permitidos (testados um por vez).
// Pessoa: letras de qualquer idioma (com acento), espaço, ponto, apóstrofo e hífen.
const PERMITIDO_PESSOA = /[\p{L} .'-]/u
// Descrição: letras, números, espaços e pontuação comum.
const PERMITIDO_DESCRICAO = /[\p{L}\p{N}\s.,;:!?()\-_\/%'"ºª]/u

function caracteresInvalidos(texto, permitido) {
  const invalidos = new Set()
  for (const c of texto) {
    if (!permitido.test(c)) invalidos.add(c)
  }
  return [...invalidos]
}

function validarPessoa(valor) {
  const texto = valor.trim()
  if (!texto) return 'Informe o nome da pessoa (um nome fictício, neste laboratório).'
  if (texto.length > LIMITE_PESSOA) {
    return `O nome pode ter no máximo ${LIMITE_PESSOA} caracteres (agora tem ${texto.length}).`
  }
  const ruins = caracteresInvalidos(texto, PERMITIDO_PESSOA)
  if (ruins.length) {
    return `O nome tem caracteres não permitidos: ${ruins.join(' ')}. Use só letras, espaço, ponto, hífen e apóstrofo.`
  }
  return ''
}

function validarData(valor) {
  return valor ? '' : 'Informe a data da atividade.'
}

function validarTipo(valor) {
  return tipos.includes(valor) ? '' : 'Escolha um tipo da lista.'
}

function validarHoras(valor) {
  if (valor === '' || valor === null || Number.isNaN(Number(valor))) {
    return 'Informe as horas como um número.'
  }
  if (valor < 0 || valor > 24) return 'As horas devem estar entre 0 e 24.'
  if ((valor * 2) % 1 !== 0) return 'Use passos de meia hora, por exemplo 1 ou 1,5.'
  return ''
}

function validarDescricao(valor) {
  if (!valor.trim()) return 'Descreva a atividade em poucas palavras.'
  if (valor.length > LIMITE_DESCRICAO) {
    return `A descrição pode ter no máximo ${LIMITE_DESCRICAO} caracteres (agora tem ${valor.length}). Apague ${valor.length - LIMITE_DESCRICAO}.`
  }
  const ruins = caracteresInvalidos(valor, PERMITIDO_DESCRICAO)
  if (ruins.length) {
    return `A descrição tem caracteres não permitidos: ${ruins.join(' ')}. Use letras, números e pontuação comum.`
  }
  return ''
}

const pessoa = ref('')
const data = ref('')
const tipo = ref(tipos[0])
const horas = ref(1)
const descricao = ref('')
const registros = ref([])
const tentou = ref(false)
const sucesso = ref(false)

const erros = computed(() => ({
  pessoa: validarPessoa(pessoa.value),
  data: validarData(data.value),
  tipo: validarTipo(tipo.value),
  horas: validarHoras(horas.value),
  descricao: validarDescricao(descricao.value),
}))

const temErro = computed(() => Object.values(erros.value).some(Boolean))

// Pessoa e descrição mostram o erro enquanto se digita; os demais, depois de tentar registrar.
const mostrar = computed(() => ({
  pessoa: !!erros.value.pessoa && (tentou.value || pessoa.value !== ''),
  data: !!erros.value.data && tentou.value,
  tipo: !!erros.value.tipo && tentou.value,
  horas: !!erros.value.horas && tentou.value,
  descricao: !!erros.value.descricao && (tentou.value || descricao.value !== ''),
}))

function registrar() {
  sucesso.value = false
  tentou.value = true
  if (temErro.value) return
  registros.value.push({
    pessoa: pessoa.value.trim(),
    data: data.value,
    tipo: tipo.value,
    horas: horas.value,
    descricao: descricao.value,
  })
  descricao.value = ''
  tentou.value = false
  sucesso.value = true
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

  <form class="form" novalidate @submit.prevent="registrar">
    <label>Pessoa (nome fictício)
      <input v-model="pessoa" type="text" :class="{ invalido: mostrar.pessoa }" />
      <span v-if="mostrar.pessoa" class="erro" role="alert">{{ erros.pessoa }}</span>
    </label>

    <label>Data
      <input v-model="data" type="date" :class="{ invalido: mostrar.data }" />
      <span v-if="mostrar.data" class="erro" role="alert">{{ erros.data }}</span>
    </label>

    <label>Tipo
      <select v-model="tipo" :class="{ invalido: mostrar.tipo }">
        <option v-for="t in tipos" :key="t" :value="t">{{ t }}</option>
      </select>
      <span v-if="mostrar.tipo" class="erro" role="alert">{{ erros.tipo }}</span>
    </label>

    <label>Horas
      <input v-model.number="horas" type="number" min="0" max="24" step="0.5" :class="{ invalido: mostrar.horas }" />
      <span v-if="mostrar.horas" class="erro" role="alert">{{ erros.horas }}</span>
    </label>

    <label>
      Descrição
      (<span :class="{ erro: descricao.length > LIMITE_DESCRICAO }">{{ descricao.length }}/{{ LIMITE_DESCRICAO }}</span>)
      <textarea v-model="descricao" rows="4" :class="{ invalido: mostrar.descricao }"></textarea>
      <span v-if="mostrar.descricao" class="erro" role="alert">{{ erros.descricao }}</span>
    </label>

    <p v-if="tentou && temErro" class="erro" role="alert">
      Há campos com problema. Corrija os avisos em vermelho e tente de novo.
    </p>
    <p v-if="sucesso" class="ok">Registro adicionado (os dados ficam só na memória desta página).</p>
    <button type="submit">Registrar</button>
  </form>

  <h2>Regras de validação desta página</h2>
  <ul>
    <li>Pessoa: obrigatória, até {{ LIMITE_PESSOA }} caracteres, só letras, espaço, ponto, hífen e apóstrofo.</li>
    <li>Descrição: obrigatória, até {{ LIMITE_DESCRICAO }} caracteres, só letras, números e pontuação comum.</li>
    <li>Tipo: precisa estar na lista. Horas: número de 0 a 24, em passos de meia hora. Data: obrigatória.</li>
  </ul>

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
    <li>Exibir a descrição com <code v-pre>{{ }}</code>, como a tabela de registros acima faz: o Vue trata o conteúdo como texto. Esta é a defesa principal.</li>
    <li>Validar o que entra, como o formulário acima: tamanho máximo, lista de caracteres permitidos, tipo em lista fechada e horas de 0 a 24. É uma segunda camada, que também gera mensagens claras para quem usa.</li>
    <li>No sistema real, repetir a validação no servidor, porque a validação no navegador pode ser contornada. Usar também cookie <code v-pre>HttpOnly</code> e uma política de segurança de conteúdo (CSP).</li>
    <li>Não usar <code v-pre>v-html</code> com texto digitado por usuários. Se for indispensável exibir HTML, sanitizar com uma biblioteca como a DOMPurify, o que exigiria mexer no <code v-pre>package.json</code> e avisar o grupo antes.</li>
  </ul>
</template>

<style scoped>
.form { display: grid; gap: .75rem; max-width: 480px; margin-bottom: 1.5rem; }
.form label { display: grid; gap: .25rem; }
.invalido { border: 2px solid #b00020; }
.erro { color: #b00020; font-size: .9rem; }
.ok { color: #1b5e20; }
.tabela { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
.tabela th, .tabela td { border: 1px solid #ccc; padding: .5rem; text-align: left; vertical-align: top; }
.tabela th { background: #f0f0f0; }
</style>