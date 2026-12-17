// Importador de arquivo: drag & drop, teclado e input file.
// Cuida só da entrada do arquivo e delega o resultado para o callback.

import { APP_CONFIG } from "./config.js";
import { analisarXml } from "./xml.js";

export function criarImportador({ dropzone, input, aoSelecionar }) {
  let arrasteAtivo = 0;

  function definirArraste(ativo) {
    dropzone.classList.toggle("is-dragover", ativo);
  }

  async function processarArquivo(arquivo) {
    if (!arquivo) return;

    const nome = arquivo.name || "";
    if (!nome.toLowerCase().endsWith(APP_CONFIG.extensaoPermitida)) {
      aoSelecionar({ erro: "Selecione um arquivo com extensão .xml." });
      return;
    }

    if (arquivo.size === 0) {
      aoSelecionar({ erro: "O arquivo selecionado está vazio." });
      return;
    }

    if (arquivo.size > APP_CONFIG.maxFileBytes) {
      aoSelecionar({ erro: "O arquivo excede o limite de 5 MiB." });
      return;
    }

    let texto;
    try {
      texto = await arquivo.text();
    } catch {
      aoSelecionar({ erro: "Não foi possível ler o arquivo selecionado." });
      return;
    }

    const analise = analisarXml(texto);
    if (!analise.valido) {
      aoSelecionar({ erro: analise.erro });
      return;
    }

    aoSelecionar({
      arquivo: { nome, tamanho: arquivo.size, texto },
      dados: analise.dados,
    });
  }

  function abrirSelecao() {
    input.click();
  }

  dropzone.addEventListener("click", abrirSelecao);

  dropzone.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      abrirSelecao();
    }
  });

  input.addEventListener("change", () => {
    const arquivo = input.files && input.files[0];
    input.value = "";
    processarArquivo(arquivo);
  });

  dropzone.addEventListener("dragenter", (evento) => {
    evento.preventDefault();
    arrasteAtivo += 1;
    definirArraste(true);
  });

  dropzone.addEventListener("dragover", (evento) => {
    evento.preventDefault();
    evento.dataTransfer.dropEffect = "copy";
  });

  dropzone.addEventListener("dragleave", (evento) => {
    evento.preventDefault();
    arrasteAtivo = Math.max(0, arrasteAtivo - 1);
    if (arrasteAtivo === 0) definirArraste(false);
  });

  dropzone.addEventListener("drop", (evento) => {
    evento.preventDefault();
    arrasteAtivo = 0;
    definirArraste(false);
    const arquivo = evento.dataTransfer && evento.dataTransfer.files && evento.dataTransfer.files[0];
    processarArquivo(arquivo);
  });

  // Evita que o navegador abra o arquivo caso o drop aconteça fora da área.
  window.addEventListener("dragover", (evento) => evento.preventDefault());
  window.addEventListener("drop", (evento) => evento.preventDefault());

  return {
    limpar() {
      input.value = "";
      arrasteAtivo = 0;
      definirArraste(false);
    },
  };
}
