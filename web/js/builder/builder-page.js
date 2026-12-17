// Aba "Montar XML de teste": valida o formulário, gera o XML, baixa o arquivo
// e/ou envia o XML à API para baixar o DANFSe em PDF.

import { APP_CONFIG } from "../config.js";
import { $, formatarTamanho } from "../dom.js";
import { criarFeedback } from "../feedback.js";
import { baixarBlob, baixarTexto } from "../download.js";
import { gerarDanfse, ApiError } from "../api.js";
import { analisarXml } from "../xml.js";
import { construirXml } from "./xml-builder.js";
import { criarDadosExemplo } from "./example-data.js";
import {
  inicializarFormulario,
  coletarPayload,
  preencherFormulario,
  resetarFormulario,
} from "./form-data.js";
import {
  validarFormulario,
  limparErroCampo,
  limparTodosErros,
  focarPrimeiroErro,
} from "./validation.js";

export function iniciarBuilder() {
  const form = $("#builder-form");
  if (!form) return;

  const ui = {
    campos: $("#builder-fields", form),
    feedback: criarFeedback($("#builder-feedback", form)),
    pdfBtn: $("#builder-pdf-btn", form),
    pdfLabel: $("#builder-pdf-btn .btn__label", form),
    xmlBtn: $("#builder-xml-btn", form),
    exemploBtn: $("#builder-example-btn", form),
    limparBtn: $("#builder-clear-btn", form),
    canhoto: $("#builder-canhoto", form),
    previewWrap: $("#builder-preview-wrap"),
    preview: $("#builder-preview"),
    copiarBtn: $("#builder-copy-btn"),
  };
  const rotuloCopiar = ui.copiarBtn.textContent;

  const estado = {
    gerando: false,
    xmlAtual: "",
  };

  function situacaoSelecionada() {
    const marcado = form.querySelector('input[name="stc-builder"]:checked');
    return marcado ? marcado.value : APP_CONFIG.situacaoPadrao;
  }

  function atualizarBotoes() {
    const gerando = estado.gerando;
    ui.pdfBtn.disabled = gerando;
    ui.xmlBtn.disabled = gerando;
    ui.exemploBtn.disabled = gerando;
    ui.limparBtn.disabled = gerando;
    ui.pdfBtn.classList.toggle("is-loading", gerando);
    ui.pdfLabel.textContent = gerando ? "Gerando DANFSe..." : "Gerar DANFSe em PDF";
  }

  function mostrarPreview(xml) {
    estado.xmlAtual = xml;
    ui.preview.textContent = xml;
    ui.previewWrap.hidden = false;
  }

  function ocultarPreview() {
    if (ui.previewWrap.hidden) return;
    estado.xmlAtual = "";
    ui.preview.textContent = "";
    ui.previewWrap.hidden = true;
  }

  function prepararXml() {
    const resultado = validarFormulario(form);
    if (!resultado.valido) {
      ui.feedback.erro(
        "Revise os campos obrigatórios",
        `${resultado.erros.length} campo(s) precisam de atenção. O primeiro está destacado no formulário.`,
      );
      focarPrimeiroErro(resultado.erros);
      return null;
    }

    let xml;
    try {
      xml = construirXml(coletarPayload(form));
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : "Confira os campos preenchidos e tente novamente.";
      ui.feedback.erro("Não foi possível montar o XML", mensagem);
      return null;
    }

    const analise = analisarXml(xml);
    if (!analise.valido) {
      ui.feedback.erro("O XML gerado não passou na conferência local", analise.erro);
      return null;
    }

    mostrarPreview(xml);
    return { xml, analise };
  }

  inicializarFormulario(form);

  form.addEventListener("submit", (evento) => evento.preventDefault());

  ui.campos.addEventListener("input", (evento) => {
    const campo = evento.target;
    if (campo.matches && campo.matches("[name]")) limparErroCampo(campo);
    ocultarPreview();
  });

  ui.campos.addEventListener("change", (evento) => {
    const alvo = evento.target;
    if (alvo.matches && alvo.matches("[name]")) limparErroCampo(alvo);
    if (alvo.matches && alvo.matches("[data-toggle-group]")) {
      const fieldset = document.getElementById(alvo.dataset.toggleGroup);
      if (fieldset) fieldset.querySelectorAll("[name]").forEach(limparErroCampo);
    }
    ocultarPreview();
  });

  ui.exemploBtn.addEventListener("click", () => {
    limparTodosErros(form);
    preencherFormulario(form, criarDadosExemplo());
    ocultarPreview();
    ui.feedback.info(
      "Exemplo preenchido",
      "Dados fictícios foram aplicados nos campos obrigatórios e opcionais. Revise as informações antes de gerar o XML ou o PDF.",
    );
  });

  ui.limparBtn.addEventListener("click", () => {
    resetarFormulario(form);
    limparTodosErros(form);
    ocultarPreview();
    ui.feedback.limpar();
  });

  ui.xmlBtn.addEventListener("click", () => {
    if (estado.gerando) return;
    ui.feedback.limpar();

    const resultado = prepararXml();
    if (!resultado) return;

    baixarTexto(resultado.xml, APP_CONFIG.xmlFileName, "application/xml");
    const tamanho = new Blob([resultado.xml], { type: "application/xml" }).size;
    ui.feedback.sucesso(
      "XML gerado e baixado",
      `O download de ${APP_CONFIG.xmlFileName} foi iniciado (${formatarTamanho(tamanho)}). Use-o para importar ou enviar à API.`,
    );
  });

  ui.pdfBtn.addEventListener("click", async () => {
    if (estado.gerando) return;
    ui.feedback.limpar();

    const resultado = prepararXml();
    if (!resultado) return;

    estado.gerando = true;
    atualizarBotoes();

    try {
      const blob = await gerarDanfse({
        xml: resultado.xml,
        stc: situacaoSelecionada(),
        canhoto: ui.canhoto.checked,
      });
      baixarBlob(blob, APP_CONFIG.pdfFileName);
      ui.feedback.sucesso(
        "DANFSe gerado com sucesso",
        `O download de ${APP_CONFIG.pdfFileName} foi iniciado (${formatarTamanho(blob.size)}).`,
      );
    } catch (erro) {
      const mensagem =
        erro instanceof ApiError ? erro.message : "Erro inesperado ao gerar o DANFSe. Tente novamente.";
      ui.feedback.erro("Não foi possível gerar o DANFSe", mensagem);
    } finally {
      estado.gerando = false;
      atualizarBotoes();
    }
  });

  ui.copiarBtn.addEventListener("click", async () => {
    if (!estado.xmlAtual) {
      ui.feedback.info("Nada para copiar", "Gere o XML antes de copiar a prévia.");
      return;
    }
    try {
      await navigator.clipboard.writeText(estado.xmlAtual);
      ui.copiarBtn.textContent = "Copiado!";
      window.setTimeout(() => {
        ui.copiarBtn.textContent = rotuloCopiar;
      }, 1500);
    } catch {
      ui.feedback.erro("Não foi possível copiar", "Selecione o XML na prévia e copie manualmente.");
    }
  });

  atualizarBotoes();
}
