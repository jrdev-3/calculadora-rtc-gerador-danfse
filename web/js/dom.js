// Helpers curtos de DOM e formatação. Sem estado global.

export function $(seletor, raiz = document) {
  return raiz.querySelector(seletor);
}

export function $$(seletor, raiz = document) {
  return Array.from(raiz.querySelectorAll(seletor));
}

export function formatarTamanho(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function textoOuTraco(valor) {
  const texto = typeof valor === "string" ? valor.trim() : "";
  return texto || "—";
}
