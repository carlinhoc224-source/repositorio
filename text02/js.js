
"use strict";

document.addEventListener("DOMContentLoaded", iniciarAplicacao);

const CLASSES = [
  "10º classe",
  "11º classe",
  "12º classe",
  "13º classe"
];

const DISCIPLINAS_INICIAIS = [
  "Matemática",
  "L. Portuguesa",
  "Física",
  "Química"
];

let alunos = carregar("alunos", []);
let disciplinas = carregar("discs", DISCIPLINAS_INICIAIS);
let notas = carregar("notas", {});

function carregar(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor === null ? padrao : JSON.parse(valor);
  } catch (erro) {
    console.error("Erro ao carregar dados:", chave, erro);
    return padrao;
  }
}

function guardarDados() {
  try {
    localStorage.setItem("alunos", JSON.stringify(alunos));
    localStorage.setItem("discs", JSON.stringify(disciplinas));
    localStorage.setItem("notas", JSON.stringify(notas));
    return true;
  } catch (erro) {
    console.error("Erro ao guardar dados:", erro);
    alert("Não foi possível guardar os dados. Verifica o armazenamento do navegador.");
    return false;
  }
}

function elemento(id) {
  const el = document.getElementById(id);

  if (!el) {
    console.error(`Elemento HTML não encontrado: #${id}`);
  }

  return el;
}

function escapar(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[caractere]);
}

function iniciarAplicacao() {
  // Liga todos os botões das abas.
  document.querySelectorAll("[data-tab]").forEach(botao => {
    botao.addEventListener("click", () => {
      mudarAba(botao.dataset.tab);
    });
  });

  elemento("formAluno").addEventListener("submit", adicionarAluno);
  elemento("formDisc").addEventListener("submit", adicionarDisciplina);
  elemento("selectAluno").addEventListener("change", renderNotas);
  elemento("selectDisc").addEventListener("change", renderNotas);
  elemento("filtroClasse").addEventListener("change", renderBoletim);
  elemento("btnSalvarNotas").addEventListener("click", salvarNotas);
  elemento("btnImprimir").addEventListener("click", imprimir);

  renderAlunos();
  renderDisciplinas();
  renderNotas();
  renderBoletim();
  atualizarTotalAlunos();

  console.log("Eval-IsmaGonga: HTML, CSS e JavaScript ligados corretamente.");
}

function mudarAba(nome) {
  const permitidas = ["inicio", "alunos", "notas", "boletim"];

  if (!permitidas.includes(nome)) return;

  document.querySelectorAll(".aba").forEach(aba => {
    aba.hidden = aba.id !== `aba-${nome}`;
  });

  document.querySelectorAll(".tab").forEach(botao => {
    const ativo = botao.dataset.tab === nome;
    botao.classList.toggle("active", ativo);

    if (ativo) {
      botao.setAttribute("aria-current", "page");
    } else {
      botao.removeAttribute("aria-current");
    }
  });

  if (nome === "alunos") renderAlunos();
  if (nome === "notas") renderNotas();
  if (nome === "boletim") renderBoletim();
}

function atualizarTotalAlunos() {
  elemento("totalAlunos").textContent =
    `${alunos.length} ${alunos.length === 1 ? "aluno" : "alunos"}`;
}

// ALUNOS

function adicionarAluno(evento) {
  evento.preventDefault();

  const nome = elemento("nomeAluno").value.trim();
  const classe = elemento("classeAluno").value;
  const turma = elemento("turmaAluno").value.trim() || "A";

  if (!nome) {
    alert("Introduz o nome do aluno.");
    return;
  }

  if (!CLASSES.includes(classe)) {
    alert("Seleciona uma classe válida.");
    return;
  }

  alunos.push({
    id: criarId(),
    nome,
    classe,
    turma
  });

  if (!guardarDados()) {
    alunos.pop();
    return;
  }

  elemento("formAluno").reset();
  renderAlunos();
  renderNotas();
  atualizarTotalAlunos();
}

function criarId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 10);
}

function eliminarAluno(id) {
  if (!confirm("Tens a certeza de que queres eliminar este aluno?")) {
    return;
  }

  const anteriores = alunos;
  const notasAnteriores = notas;

  alunos = alunos.filter(aluno => String(aluno.id) !== String(id));

  // Apaga as notas que pertencem ao aluno eliminado.
  Object.keys(notas).forEach(chave => {
    if (chave.startsWith(`${id}_`)) {
      delete notas[chave];
    }
  });

  if (!guardarDados()) {
    alunos = anteriores;
    notas = notasAnteriores;
    return;
  }

  renderAlunos();
  renderNotas();
  renderBoletim();
  atualizarTotalAlunos();
}

function renderAlunos() {
  const corpo = elemento("tabelaAlunos");

  if (alunos.length === 0) {
    corpo.innerHTML =
      '<tr><td colspan="4">Ainda não existem alunos registados.</td></tr>';
  } else {
    corpo.innerHTML = alunos.map(aluno => `
      <tr>
        <td>${escapar(aluno.nome)}</td>
        <td>${escapar(aluno.classe)}</td>
        <td>${escapar(aluno.turma)}</td>
        <td>
          <button type="button" class="btn-red"
            data-eliminar-aluno="${escapar(aluno.id)}">
            Eliminar
          </button>
        </td>
      </tr>
    `).join("");
  }

  corpo.querySelectorAll("[data-eliminar-aluno]").forEach(botao => {
    botao.addEventListener("click", () => {
      eliminarAluno(botao.dataset.eliminarAluno);
    });
  });

  const seletor = elemento("selectAluno");
  const alunoAnterior = seletor.value;

  seletor.innerHTML =
    '<option value="">Selecionar aluno</option>' +
    alunos.map(aluno => `
      <option value="${escapar(aluno.id)}">
        ${escapar(aluno.nome)} - ${escapar(aluno.classe)}
      </option>
    `).join("");

  if (alunos.some(a => String(a.id) === alunoAnterior)) {
    seletor.value = alunoAnterior;
  }

  atualizarTotalAlunos();
}

// DISCIPLINAS

function adicionarDisciplina(evento) {
  evento.preventDefault();

  const campo = elemento("novaDisc");
  const nome = campo.value.trim();

  if (!nome) {
    alert("Introduz o nome da disciplina.");
    return;
  }

  if (disciplinas.some(d => d.toLowerCase() === nome.toLowerCase())) {
    alert("Esta disciplina já existe.");
    return;
  }

  disciplinas.push(nome);

  if (!guardarDados()) {
    disciplinas.pop();
    return;
  }

  campo.value = "";
  renderDisciplinas();
  renderNotas();
  renderBoletim();
}

function eliminarDisciplina(nome) {
  if (!confirm(`Eliminar a disciplina "${nome}"? As notas associadas também serão eliminadas.`)) {
    return;
  }

  const anteriores = disciplinas;
  const notasAnteriores = notas;

  disciplinas = disciplinas.filter(d => d !== nome);

  Object.keys(notas).forEach(chave => {
    if (chave.endsWith(`_${nome}_t1`) ||
        chave.endsWith(`_${nome}_t2`) ||
        chave.endsWith(`_${nome}_t3`)) {
      delete notas[chave];
    }
  });

  if (!guardarDados()) {
    disciplinas = anteriores;
    notas = notasAnteriores;
    return;
  }

  renderDisciplinas();
  renderNotas();
  renderBoletim();
}

function renderDisciplinas() {
  const lista = elemento("listaDisc");
  const seletor = elemento("selectDisc");
  const disciplinaAnterior = seletor.value;

  lista.innerHTML = disciplinas.length
    ? disciplinas.map(d => `
        <div class="disc-item">
          <span>${escapar(d)}</span>
          <button type="button" class="btn-red"
            data-eliminar-disc="${escapar(d)}"
            aria-label="Eliminar ${escapar(d)}">Eliminar</button>
        </div>
      `).join("")
    : "<p>Não existem disciplinas registadas.</p>";

  lista.querySelectorAll("[data-eliminar-disc]").forEach(botao => {
    botao.addEventListener("click", () => {
      eliminarDisciplina(botao.dataset.eliminarDisc);
    });
  });

  seletor.innerHTML =
    '<option value="">Selecionar disciplina</option>' +
    disciplinas.map(d => `
      <option value="${escapar(d)}">${escapar(d)}</option>
    `).join("");

  if (disciplinas.includes(disciplinaAnterior)) {
    seletor.value = disciplinaAnterior;
  }
}

// NOTAS E MÉDIAS

function chaveNota(alunoId, disciplina, trimestre) {
  return `${alunoId}_${disciplina}_t${trimestre}`;
}

function lerNota(valor) {
  if (valor === "" || valor === null || valor === undefined) {
    return null;
  }

  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero < 0 || numero > 20) {
    return null;
  }

  return numero;
}

function calcularMedia(ac1, ac2, prova) {
  const n1 = lerNota(ac1);
  const n2 = lerNota(ac2);
  const np = lerNota(prova);

  if (n1 === null || n2 === null || np === null) {
    return null;
  }

  return n1 * 0.25 + n2 * 0.25 + np * 0.50;
}

function formatarMedia(media) {
  return media === null ? "—" : media.toFixed(1);
}

function renderNotas() {
  const corpo = elemento("tabelaNotas");
  const alunoId = elemento("selectAluno").value;
  const disciplina = elemento("selectDisc").value;

  if (!alunos.length) {
    corpo.innerHTML =
      '<tr><td colspan="5">Regista um aluno antes de lançar notas.</td></tr>';
    return;
  }

  if (!alunoId || !disciplina) {
    corpo.innerHTML =
      '<tr><td colspan="5">Seleciona um aluno e uma disciplina.</td></tr>';
    return;
  }

  let html = "";

  for (let trimestre = 1; trimestre <= 3; trimestre++) {
    const dados = notas[chaveNota(alunoId, disciplina, trimestre)] || {
      ac1: "",
      ac2: "",
      prova: ""
    };

    html += `
      <tr>
        <td><strong>${trimestre}º trimestre</strong></td>
        <td>
          <input class="nota-input" data-nota="ac1"
            data-trimestre="${trimestre}" type="number"
            min="0" max="20" step="0.1" required
            aria-label="AC1 do ${trimestre}º trimestre"
            value="${escapar(dados.ac1)}">
        </td>
        <td>
          <input class="nota-input" data-nota="ac2"
            data-trimestre="${trimestre}" type="number"
            min="0" max="20" step="0.1" required
            aria-label="AC2 do ${trimestre}º trimestre"
            value="${escapar(dados.ac2)}">
        </td>
        <td>
          <input class="nota-input" data-nota="prova"
            data-trimestre="${trimestre}" type="number"
            min="0" max="20" step="0.1" required
            aria-label="Prova do ${trimestre}º trimestre"
            value="${escapar(dados.prova)}">
        </td>
        <td><strong id="media-${trimestre}">—</strong></td>
      </tr>
    `;
  }

  corpo.innerHTML = html;

  corpo.querySelectorAll("[data-nota]").forEach(campo => {
    campo.addEventListener("input", atualizarMedias);
  });

  atualizarMedias();
}

function atualizarMedias() {
  for (let trimestre = 1; trimestre <= 3; trimestre++) {
    const ac1 = document.querySelector(
      `[data-nota="ac1"][data-trimestre="${trimestre}"]`
    );
    const ac2 = document.querySelector(
      `[data-nota="ac2"][data-trimestre="${trimestre}"]`
    );
    const prova = document.querySelector(
      `[data-nota="prova"][data-trimestre="${trimestre}"]`
    );

    const resultado = calcularMedia(
      ac1?.value, ac2?.value, prova?.value
    );

    elemento(`media-${trimestre}`).textContent =
      formatarMedia(resultado);
  }
}

function salvarNotas() {
  const alunoId = elemento("selectAluno").value;
  const disciplina = elemento("selectDisc").value;
  const mensagem = elemento("mensagemNotas");

  mensagem.textContent = "";

  if (!alunoId || !disciplina) {
    alert("Seleciona um aluno e uma disciplina.");
    return;
  }

  const novasNotas = {};

  for (let trimestre = 1; trimestre <= 3; trimestre++) {
    const dados = {};

    for (const tipo of ["ac1", "ac2", "prova"]) {
      const campo = document.querySelector(
        `[data-nota="${tipo}"][data-trimestre="${trimestre}"]`
      );

      if (!campo || campo.value.trim() === "") {
        alert(`Preenche todas as notas do ${trimestre}º trimestre.`);
        campo?.focus();
        return;
      }

      const numero = Number(campo.value);

      if (!Number.isFinite(numero) || numero < 0 || numero > 20) {
        alert("Todas as notas devem estar entre 0 e 20.");
        campo.focus();
        return;
      }

      dados[tipo] = numero;
    }

    novasNotas[chaveNota(alunoId, disciplina, trimestre)] = dados;
  }

  const anteriores = { ...notas };
  Object.assign(notas, novasNotas);

  if (!guardarDados()) {
    notas = anteriores;
    return;
  }

  mensagem.textContent = "Notas guardadas com sucesso!";
  renderBoletim();
}

// BOLETIM GERAL

function renderBoletim() {
  const corpo = elemento("tabelaBoletim");
  const filtro = elemento("filtroClasse").value;
  let linhas = "";

  const alunosFiltrados = alunos.filter(aluno =>
    !filtro || aluno.classe === filtro
  );

  alunosFiltrados.forEach(aluno => {
    disciplinas.forEach(disciplina => {
      const medias = [1, 2, 3].map(trimestre => {
        const dados = notas[
          chaveNota(aluno.id, disciplina, trimestre)
        ];

        if (!dados) return null;

        return calcularMedia(dados.ac1, dados.ac2, dados.prova);
      });

      // Só mostra disciplinas com pelo menos um trimestre completo.
      if (medias.every(media => media === null)) return;

      const mediaFinal = medias.every(media => media !== null)
        ? medias.reduce((soma, media) => soma + media, 0) / 3
        : null;

      let estado = '<span class="badge">Em avaliação</span>';

      if (mediaFinal !== null) {
        estado = mediaFinal >= 10
          ? '<span class="badge aprovado">Aprovado</span>'
          : '<span class="badge reprovado">Reprovado</span>';
      }

      linhas += `
        <tr>
          <td>${escapar(aluno.nome)}</td>
          <td>${escapar(disciplina)}</td>
          <td>${formatarMedia(medias[0])}</td>
          <td>${formatarMedia(medias[1])}</td>
          <td>${formatarMedia(medias[2])}</td>
          <td><strong>${formatarMedia(mediaFinal)}</strong></td>
          <td>${estado}</td>
        </tr>
      `;
    });
  });

  corpo.innerHTML = linhas ||
    '<tr><td colspan="7">Ainda não existem notas para apresentar.</td></tr>';
}

function imprimir() {
  mudarAba("boletim");
  window.print();
}
