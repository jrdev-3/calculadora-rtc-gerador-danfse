// Cliente HTTP do endpoint de geração. Erros sempre viram ApiError com
// mensagem pronta para exibição.

import { APP_CONFIG } from "./config.js";

export class ApiError extends Error {
  constructor(mensagem, status = 0) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

async function extrairMensagemDeErro(resposta) {
  const tipo = (resposta.headers.get("content-type") || "").toLowerCase();
  if (tipo.includes("application/json")) {
    try {
      const corpo = await resposta.json();
      if (corpo && typeof corpo.mensagem === "string" && corpo.mensagem.trim()) {
        return corpo.mensagem.trim();
      }
    } catch {
      // Cai no fallback abaixo.
    }
  }
  return `Não foi possível gerar o PDF (HTTP ${resposta.status}).`;
}

export async function gerarDanfse({ xml, stc, canhoto }) {
  const parametros = new URLSearchParams({
    stc: String(stc),
    canhoto: String(Boolean(canhoto)),
  });

  let resposta;
  try {
    resposta = await fetch(`${APP_CONFIG.apiUrl}?${parametros.toString()}`, {
      method: "POST",
      headers: { "Content-Type": "application/xml" },
      body: xml,
    });
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor. Verifique se ele está em execução e tente novamente.");
  }

  if (!resposta.ok) {
    throw new ApiError(await extrairMensagemDeErro(resposta), resposta.status);
  }

  const tipo = (resposta.headers.get("content-type") || "").toLowerCase();
  const blob = await resposta.blob();
  if (!blob.size) {
    throw new ApiError("O servidor respondeu sem conteúdo de PDF.");
  }
  if (tipo && !tipo.includes("application/pdf")) {
    throw new ApiError("O servidor respondeu em um formato inesperado.");
  }

  return blob;
}
