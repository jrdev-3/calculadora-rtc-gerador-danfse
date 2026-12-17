// Leitura e inspeção local do XML da NFS-e. Espelha apenas as validações
// básicas do backend para dar retorno rápido ao usuário.

const RE_DECLARACAO_PROIBIDA = /<!DOCTYPE|<!ENTITY/i;

function primeiroNo(doc, nome) {
  return doc.getElementsByTagNameNS("*", nome)[0] || null;
}

function textoFilho(pai, nome) {
  if (!pai) return "";
  const nos = pai.getElementsByTagNameNS("*", nome);
  return nos.length > 0 ? (nos[0].textContent || "").trim() : "";
}

function falha(erro) {
  return { valido: false, erro };
}

export function analisarXml(texto) {
  if (typeof texto !== "string" || !texto.trim()) {
    return falha("O arquivo XML está vazio.");
  }

  if (RE_DECLARACAO_PROIBIDA.test(texto)) {
    return falha("O XML contém declaração DOCTYPE/ENTITY, que não é aceita por segurança.");
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(texto, "application/xml");
  const erroParser = doc.getElementsByTagName("parsererror")[0] || (doc.documentElement && doc.documentElement.nodeName === "parsererror" ? doc.documentElement : null);
  if (erroParser) {
    return falha("O arquivo não é um XML bem-formado.");
  }

  const raiz = doc.documentElement;
  if (!raiz || raiz.localName !== "NFSe") {
    return falha(`A raiz do XML deve ser <NFSe> (encontrado: <${raiz ? raiz.nodeName : "vazio"}>).`);
  }

  const inf = primeiroNo(doc, "infNFSe");
  if (!inf) {
    return falha("O XML não contém o elemento <infNFSe>.");
  }

  const id = (inf.getAttribute("Id") || "").trim();
  if (!id) {
    return falha("O atributo Id de <infNFSe> está vazio.");
  }

  const emit = inf.getElementsByTagNameNS("*", "emit")[0] || null;

  return {
    valido: true,
    dados: {
      chave: id.replace(/NFS/g, ""),
      numero: textoFilho(inf, "nNFSe"),
      prestador: textoFilho(emit, "xNome"),
    },
  };
}
