// Conversão entre o formulário e o payload aninhado usado pelo gerador de XML.
// Os nomes dos campos seguem o caminho das tags (ex.: infNFSe.DPS.infDPS.serv).

import { formatarDataHoraLocal, formatarDataLocal } from "./datas.js";
import { limparErroCampo } from "./validation.js";

const REGRAS_DOCUMENTO = {
  CNPJ: {
    pattern: "[0-9]{14}",
    maxlength: "14",
    placeholder: "14 dígitos",
    title: "Informe os 14 dígitos do CNPJ (somente números).",
  },
  CPF: {
    pattern: "[0-9]{11}",
    maxlength: "11",
    placeholder: "11 dígitos",
    title: "Informe os 11 dígitos do CPF (somente números).",
  },
};

function aplicarTipoDocumento(grupo, manterValor) {
  const select = grupo.querySelector("[data-doc-select]");
  const input = grupo.querySelector("[data-doc-input]");
  if (!select || !input) return;

  const caminho = select.value;
  const regra = caminho.endsWith(".CPF") ? REGRAS_DOCUMENTO.CPF : REGRAS_DOCUMENTO.CNPJ;

  if (!manterValor) {
    input.value = "";
    limparErroCampo(input);
  }

  input.name = caminho;
  input.setAttribute("pattern", regra.pattern);
  input.setAttribute("maxlength", regra.maxlength);
  input.placeholder = regra.placeholder;
  input.title = regra.title;
}

function sincronizarGrupo(toggle) {
  const fieldset = document.getElementById(toggle.dataset.toggleGroup);
  if (fieldset) fieldset.disabled = !toggle.checked;
}

function sincronizarGruposOpcionais(form) {
  form.querySelectorAll("[data-toggle-group]").forEach(sincronizarGrupo);
}

function aplicarPadroesDinamicos(form) {
  const agora = new Date();
  form.querySelectorAll('[data-default-now="datetime"]').forEach((campo) => {
    campo.value = formatarDataHoraLocal(agora);
  });
  form.querySelectorAll('[data-default-now="date"]').forEach((campo) => {
    campo.value = formatarDataLocal(agora);
  });
}

function definirCaminho(raiz, caminho, valor) {
  const partes = caminho.split(".");
  let atual = raiz;
  for (let i = 0; i < partes.length - 1; i += 1) {
    const parte = partes[i];
    if (!atual[parte] || typeof atual[parte] !== "object") atual[parte] = {};
    atual = atual[parte];
  }
  atual[partes[partes.length - 1]] = valor;
}

function achatarDados(objeto) {
  const mapa = new Map();

  function percorrer(valor, caminho) {
    if (valor === null || valor === undefined) return;
    if (Array.isArray(valor)) {
      if (caminho) mapa.set(caminho, valor.map((item) => String(item).trim()).filter(Boolean));
      return;
    }
    if (typeof valor === "object") {
      Object.entries(valor).forEach(([chave, filho]) => {
        percorrer(filho, caminho ? `${caminho}.${chave}` : chave);
      });
      return;
    }
    const texto = String(valor).trim();
    if (texto !== "" && caminho) mapa.set(caminho, texto);
  }

  percorrer(objeto, "");
  return mapa;
}

function grupoDocumentoParaCaminho(form, caminho) {
  return (
    Array.from(form.querySelectorAll("[data-doc-group]")).find((grupo) => {
      const select = grupo.querySelector("[data-doc-select]");
      return select && Array.from(select.options).some((opcao) => opcao.value === caminho);
    }) || null
  );
}

// Registra os comportamentos dos campos (máscara de dígitos, tipo de documento
// e grupos opcionais) e aplica as datas padrão.
export function inicializarFormulario(form) {
  form.addEventListener("input", (evento) => {
    const campo = evento.target;
    if (campo.matches && campo.matches("[data-digits]")) {
      const limpo = campo.value.replace(/\D+/g, "");
      if (limpo !== campo.value) campo.value = limpo;
    }
  });

  form.addEventListener("change", (evento) => {
    const alvo = evento.target;
    if (alvo.matches && alvo.matches("[data-doc-select]")) {
      const grupo = alvo.closest("[data-doc-group]");
      if (grupo) aplicarTipoDocumento(grupo, false);
      return;
    }
    if (alvo.matches && alvo.matches("[data-toggle-group]")) {
      sincronizarGrupo(alvo);
    }
  });

  form.querySelectorAll("[data-doc-group]").forEach((grupo) => aplicarTipoDocumento(grupo, true));
  form.querySelectorAll("[data-toggle-group]").forEach((toggle) => {
    toggle.checked = false;
  });
  sincronizarGruposOpcionais(form);
  aplicarPadroesDinamicos(form);
}

// Lê os campos habilitados e devolve o payload aninhado (campos vazios omitidos).
export function coletarPayload(form) {
  const dados = {};

  for (const campo of form.querySelectorAll("[name]")) {
    if (campo.disabled) continue;
    if (["checkbox", "radio", "file", "submit", "button", "reset"].includes(campo.type)) continue;

    const caminho = campo.name;
    if (!caminho) continue;

    let valor = campo.value ?? "";
    if (campo.hasAttribute("data-digits")) valor = valor.replace(/\D+/g, "");
    valor = valor.trim();
    if (!valor) continue;

    if (campo.hasAttribute("data-list")) {
      const itens = valor
        .split(/\r?\n/)
        .map((linha) => linha.trim())
        .filter(Boolean);
      if (itens.length) definirCaminho(dados, caminho, itens);
      continue;
    }

    if (campo.hasAttribute("data-decimal")) valor = valor.replace(",", ".");
    definirCaminho(dados, caminho, valor);
  }

  return dados;
}

// Preenche o formulário com um payload completo e liga os grupos opcionais
// que receberam algum valor. Datas padrão são sobrescritas pelas do payload.
export function preencherFormulario(form, dados) {
  form.reset();

  form.querySelectorAll("[data-doc-group]").forEach((grupo) => {
    const select = grupo.querySelector("[data-doc-select]");
    const input = grupo.querySelector("[data-doc-input]");
    if (select && select.options.length) select.selectedIndex = 0;
    if (input) input.value = "";
    aplicarTipoDocumento(grupo, true);
  });

  const mapa = achatarDados(dados);

  for (const [caminho, valor] of mapa) {
    const campo = form.querySelector(`[name="${caminho}"]`);
    if (campo) {
      campo.value = Array.isArray(valor) ? valor.join("\n") : valor;
      continue;
    }

    const grupo = grupoDocumentoParaCaminho(form, caminho);
    if (!grupo) continue;
    const select = grupo.querySelector("[data-doc-select]");
    const input = grupo.querySelector("[data-doc-input]");
    if (!select || !input) continue;
    select.value = caminho;
    aplicarTipoDocumento(grupo, true);
    input.value = Array.isArray(valor) ? valor.join("\n") : valor;
  }

  form.querySelectorAll("[data-grupo-opcional]").forEach((fieldset) => {
    const toggle = form.querySelector(`[data-toggle-group="${fieldset.id}"]`);
    if (!toggle) return;
    toggle.checked = Array.from(fieldset.querySelectorAll("[name]")).some(
      (campo) => (campo.value || "").trim() !== "",
    );
  });
  sincronizarGruposOpcionais(form);
}

// Restaura os padrões do HTML (datas atuais, CNPJ, situação etc.) e desliga
// todos os grupos opcionais.
export function resetarFormulario(form) {
  form.reset();

  form.querySelectorAll("[data-doc-group]").forEach((grupo) => {
    const select = grupo.querySelector("[data-doc-select]");
    const input = grupo.querySelector("[data-doc-input]");
    if (select && select.options.length) select.selectedIndex = 0;
    if (input) input.value = "";
    aplicarTipoDocumento(grupo, true);
  });

  form.querySelectorAll("[data-toggle-group]").forEach((toggle) => {
    toggle.checked = false;
  });
  sincronizarGruposOpcionais(form);
  aplicarPadroesDinamicos(form);
}
