// Aba "Importar XML pronto": seleção do arquivo, opções e geração do PDF.

import { APP_CONFIG } from "./config.js";
import { $, formatarTamanho, textoOuTraco } from "./dom.js";
import { criarImportador } from "./importer.js";
import { gerarDanfse, ApiError } from "./api.js";
import { criarFeedback } from "./feedback.js";
import { baixarBlob } from "./download.js";

export function iniciarImportador() {
  const painel = $("#panel-importar");
  if (!painel) return;

  const el = {
    dropzone: $("#dropzone", painel),
    input: $("#file-input", painel),
    filePanel: $("#file-panel", painel),
    fileName: $("#file-name", painel),
    fileMeta: $("#file-meta", painel),
    fileStatus: $("#file-status", painel),
    removeFile: $("#remove-file", painel),
    facts: $("#xml-facts", painel),
    factId: $("#fact-id", painel),
    factNumero: $("#fact-numero", painel),
    factEmitente: $("#fact-emitente", painel),
    generateBtn: $("#generate-btn", painel),
    generateLabel: $("#generate-btn .btn__label", painel),
    clearBtn: $("#clear-btn", painel),
    canhoto: $("#canhoto", painel),
  };

  const estado = {
    arquivo: null,
    dados: null,
    gerando: false,
  };

  const feedback = criarFeedback($("#feedback", painel));

  function situacaoSelecionada() {
    const marcado = $('input[name="stc"]:checked', painel);
    return marcado ? marcado.value : APP_CONFIG.situacaoPadrao;
  }

  function atualizarInterface() {
    const temArquivo = Boolean(estado.arquivo);

    el.filePanel.hidden = !temArquivo;
    el.facts.hidden = !temArquivo;
    el.dropzone.classList.toggle("is-compact", temArquivo);

    if (temArquivo) {
      el.fileName.textContent = estado.arquivo.nome;
      el.fileMeta.textContent = `${formatarTamanho(estado.arquivo.tamanho)} · XML pronto para envio`;
      el.fileStatus.textContent = "XML válido";
      el.fileStatus.className = "status-badge status-badge--ok";
      el.factId.textContent = textoOuTraco(estado.dados.chave);
      el.factNumero.textContent = textoOuTraco(estado.dados.numero);
      el.factEmitente.textContent = textoOuTraco(estado.dados.prestador);
    }

    el.generateBtn.disabled = !temArquivo || estado.gerando;
    el.clearBtn.disabled = !temArquivo || estado.gerando;
    el.generateBtn.classList.toggle("is-loading", estado.gerando);
    el.generateLabel.textContent = estado.gerando ? "Gerando DANFSe..." : "Gerar DANFSe em PDF";
  }

  function limparSelecao() {
    estado.arquivo = null;
    estado.dados = null;
    importador.limpar();
    $('input[name="stc"][value="0"]', painel).checked = true;
    el.canhoto.checked = APP_CONFIG.canhotoPadrao;
    feedback.limpar();
    atualizarInterface();
  }

  const importador = criarImportador({
    dropzone: el.dropzone,
    input: el.input,
    aoSelecionar(resultado) {
      if (resultado.erro) {
        feedback.erro("Não foi possível usar esse XML", resultado.erro);
        return;
      }

      estado.arquivo = resultado.arquivo;
      estado.dados = resultado.dados;
      feedback.limpar();
      atualizarInterface();
    },
  });

  el.removeFile.addEventListener("click", limparSelecao);
  el.clearBtn.addEventListener("click", limparSelecao);

  el.generateBtn.addEventListener("click", async () => {
    if (!estado.arquivo || estado.gerando) return;

    estado.gerando = true;
    feedback.limpar();
    atualizarInterface();

    try {
      const blob = await gerarDanfse({
        xml: estado.arquivo.texto,
        stc: situacaoSelecionada(),
        canhoto: el.canhoto.checked,
      });
      baixarBlob(blob, APP_CONFIG.pdfFileName);
      feedback.sucesso(
        "DANFSe gerado com sucesso",
        `O download de ${APP_CONFIG.pdfFileName} foi iniciado (${formatarTamanho(blob.size)}).`,
      );
    } catch (erro) {
      const mensagem = erro instanceof ApiError ? erro.message : "Erro inesperado ao gerar o DANFSe. Tente novamente.";
      feedback.erro("Não foi possível gerar o DANFSe", mensagem);
    } finally {
      estado.gerando = false;
      atualizarInterface();
    }
  });

  atualizarInterface();
}
