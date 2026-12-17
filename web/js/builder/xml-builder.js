// Geração do XML da NFS-e (modelo nacional) a partir dos dados do formulário.
// Módulo puro: não lê DOM nem faz I/O. As tags e a ordem seguem os structs de
// internal/domain/models/models.go; campos vazios não são emitidos.

const NAMESPACE_NFSE = "http://www.sped.fazenda.gov.br/nfse";

function texto(valor) {
  if (typeof valor === "string") return valor.trim();
  if (typeof valor === "number" && Number.isFinite(valor)) return String(valor);
  return "";
}

function escaparTexto(valor) {
  return valor.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escaparAtributo(valor) {
  return escaparTexto(valor).replace(/"/g, "&quot;");
}

function folha(nome, valor, atributos = {}) {
  const conteudo = texto(valor);
  if (!conteudo) return null;
  return { nome, valor: conteudo, atributos };
}

function grupo(nome, filhos = [], atributos = {}) {
  const validos = filhos.filter(Boolean);
  if (!validos.length) return null;
  return { nome, filhos: validos, atributos };
}

function formatarAtributos(atributos = {}) {
  return Object.entries(atributos)
    .filter(([, valor]) => texto(valor) !== "")
    .map(([nome, valor]) => ` ${nome}="${escaparAtributo(texto(valor))}"`)
    .join("");
}

function serializar(no, nivel = 0) {
  const recuo = "  ".repeat(nivel);
  const atributos = formatarAtributos(no.atributos);
  if (Object.prototype.hasOwnProperty.call(no, "valor")) {
    return `${recuo}<${no.nome}${atributos}>${escaparTexto(no.valor)}</${no.nome}>`;
  }
  const filhos = no.filhos.map((filho) => serializar(filho, nivel + 1));
  return [`${recuo}<${no.nome}${atributos}>`, ...filhos, `${recuo}</${no.nome}>`].join("\n");
}

// ---- Blocos de dados ----

function camposDocumento(parte = {}) {
  return [folha("CNPJ", parte.CNPJ), folha("CPF", parte.CPF), folha("NIF", parte.NIF)];
}

function blocoEndNac(endNac) {
  if (!endNac) return null;
  return grupo("endNac", [folha("cMun", endNac.cMun), folha("CEP", endNac.CEP)]);
}

// Endereço do tomador, do intermediário e do destinatário: o DPS usa apenas
// xLgr/nro/xCpl/xBairro no bloco end e cMun/CEP dentro de endNac (xMun e UF
// são enriquecidos pelo backend a partir do código IBGE).
function blocoEndereco(end) {
  if (!end) return null;
  return grupo("end", [
    folha("xLgr", end.xLgr),
    folha("nro", end.nro),
    folha("xCpl", end.xCpl),
    folha("xBairro", end.xBairro),
    blocoEndNac(end.endNac),
  ]);
}

function blocoRegTrib(regTrib) {
  if (!regTrib) return null;
  return grupo("regTrib", [
    folha("opSimpNac", regTrib.opSimpNac),
    folha("regApTribSN", regTrib.regApTribSN),
    folha("regEspTrib", regTrib.regEspTrib),
  ]);
}

function blocoPrestador(prest) {
  if (!prest) return null;
  return grupo("prest", [blocoRegTrib(prest.regTrib)]);
}

function blocoTomador(toma) {
  if (!toma) return null;
  return grupo("toma", [
    ...camposDocumento(toma),
    folha("IM", toma.IM),
    folha("xNome", toma.xNome),
    folha("fone", toma.fone),
    folha("email", toma.email),
    blocoEndereco(toma.end),
  ]);
}

function blocoIntermediario(interm) {
  if (!interm) return null;
  return grupo("interm", [
    ...camposDocumento(interm),
    folha("IM", interm.IM),
    folha("xNome", interm.xNome),
    folha("fone", interm.fone),
    folha("email", interm.email),
    blocoEndereco(interm.end),
  ]);
}

function blocoItensPedido(itens) {
  if (!Array.isArray(itens)) return [];
  return itens
    .map((item) => folha("xItemPed", typeof item === "string" ? item : item && item.xItemPed))
    .filter(Boolean)
    .map((filho) => grupo("gItemPed", [filho]));
}

function blocoServico(serv = {}) {
  const cServ = serv.cServ;
  const obra = serv.obra;
  const info = serv.infoCompl;
  const loc = serv.locPrest;
  const atv = serv.atvEvento;

  return grupo("serv", [
    grupo("cServ", [
      folha("cTribNac", cServ && cServ.cTribNac),
      folha("cTribMun", cServ && cServ.cTribMun),
      folha("xDescServ", cServ && cServ.xDescServ),
      folha("cNBS", cServ && cServ.cNBS),
    ]),
    grupo("obra", [folha("cObra", obra && obra.cObra), folha("inscImobFisc", obra && obra.inscImobFisc)]),
    grupo("infoCompl", [
      folha("xInfComp", info && info.xInfComp),
      folha("idDocTec", info && info.idDocTec),
      folha("docRef", info && info.docRef),
      folha("xPed", info && info.xPed),
      folha("xOutInf", info && info.xOutInf),
      ...blocoItensPedido(info && info.gItemPed),
    ]),
    grupo("locPrest", [
      folha("cLocPrestacao", loc && loc.cLocPrestacao),
      folha("cPaisPrestacao", loc && loc.cPaisPrestacao),
    ]),
    grupo("atvEvento", [folha("idAtvEvt", atv && atv.idAtvEvt)]),
  ]);
}

function blocoTribMunicipal(tribMun) {
  if (!tribMun) return null;
  const exig = tribMun.exigSusp;
  const bm = tribMun.BM;
  return grupo("tribMun", [
    folha("tribISSQN", tribMun.tribISSQN),
    folha("tpRetISSQN", tribMun.tpRetISSQN),
    folha("cPaisResult", tribMun.cPaisResult),
    folha("tpImunidade", tribMun.tpImunidade),
    grupo("exigSusp", [folha("tpSusp", exig && exig.tpSusp), folha("nProcesso", exig && exig.nProcesso)]),
    grupo("BM", [folha("vRedBCBM", bm && bm.vRedBCBM)]),
  ]);
}

function blocoTribFederal(tribFed) {
  if (!tribFed) return null;
  const pis = tribFed.piscofins;
  return grupo("tribFed", [
    folha("vRetIRRF", tribFed.vRetIRRF),
    folha("vRetCSLL", tribFed.vRetCSLL),
    folha("vRetCP", tribFed.vRetCP),
    grupo("piscofins", [
      folha("tpRetPisCofins", pis && pis.tpRetPisCofins),
      folha("vPis", pis && pis.vPis),
      folha("vCofins", pis && pis.vCofins),
    ]),
  ]);
}

function blocoTotaisTributos(totTrib) {
  if (!totTrib) return null;
  const v = totTrib.vTotTrib;
  const p = totTrib.pTotTrib;
  return grupo("totTrib", [
    grupo("vTotTrib", [
      folha("vTotTribFed", v && v.vTotTribFed),
      folha("vTotTribEst", v && v.vTotTribEst),
      folha("vTotTribMun", v && v.vTotTribMun),
    ]),
    grupo("pTotTrib", [
      folha("pTotTribFed", p && p.pTotTribFed),
      folha("pTotTribEst", p && p.pTotTribEst),
      folha("pTotTribMun", p && p.pTotTribMun),
    ]),
  ]);
}

function blocoValoresDps(valores = {}) {
  return grupo("valores", [
    grupo("vServPrest", [folha("vServ", valores.vServPrest && valores.vServPrest.vServ)]),
    grupo("vDescCondIncond", [
      folha("vDescCond", valores.vDescCondIncond && valores.vDescCondIncond.vDescCond),
      folha("vDescIncond", valores.vDescCondIncond && valores.vDescCondIncond.vDescIncond),
    ]),
    grupo("vDedRed", [folha("vDR", valores.vDedRed && valores.vDedRed.vDR)]),
    grupo("trib", [
      blocoTribMunicipal(valores.trib && valores.trib.tribMun),
      blocoTribFederal(valores.trib && valores.trib.tribFed),
      blocoTotaisTributos(valores.trib && valores.trib.totTrib),
    ]),
  ]);
}

function blocoDestinatario(dest) {
  if (!dest) return null;
  return grupo("dest", [
    ...camposDocumento(dest),
    folha("xNome", dest.xNome),
    folha("fone", dest.fone),
    folha("email", dest.email),
    blocoEndereco(dest.end),
  ]);
}

function blocoIbsCbsDps(ibscbs) {
  if (!ibscbs) return null;
  const trib = ibscbs.valores && ibscbs.valores.trib;
  const g = trib && trib.gIBSCBS;
  return grupo("IBSCBS", [
    folha("finNFSe", ibscbs.finNFSe),
    folha("cIndOp", ibscbs.cIndOp),
    grupo("imovel", [folha("inscImobFisc", ibscbs.imovel && ibscbs.imovel.inscImobFisc)]),
    blocoDestinatario(ibscbs.dest),
    grupo("valores", [
      grupo("trib", [grupo("gIBSCBS", [folha("CST", g && g.CST), folha("cClassTrib", g && g.cClassTrib)])]),
    ]),
  ]);
}

function blocoInfDps(inf = {}) {
  return grupo("infDPS", [
    folha("nDPS", inf.nDPS),
    folha("serie", inf.serie),
    folha("dhEmi", inf.dhEmi),
    folha("dCompet", inf.dCompet),
    folha("tpEmit", inf.tpEmit),
    folha("tpAmb", inf.tpAmb),
    blocoPrestador(inf.prest),
    blocoTomador(inf.toma),
    blocoIntermediario(inf.interm),
    blocoServico(inf.serv),
    blocoValoresDps(inf.valores),
    grupo("subst", [folha("chSubstda", inf.subst && inf.subst.chSubstda)]),
    blocoIbsCbsDps(inf.IBSCBS),
  ]);
}

function blocoEmitente(emit = {}) {
  const enderNac = emit.enderNac;
  return grupo("emit", [
    ...camposDocumento(emit),
    folha("IM", emit.IM),
    folha("xNome", emit.xNome),
    folha("fone", emit.fone),
    folha("email", emit.email),
    grupo("enderNac", [
      folha("xLgr", enderNac && enderNac.xLgr),
      folha("nro", enderNac && enderNac.nro),
      folha("xCpl", enderNac && enderNac.xCpl),
      folha("xBairro", enderNac && enderNac.xBairro),
      folha("cMun", enderNac && enderNac.cMun),
      folha("CEP", enderNac && enderNac.CEP),
    ]),
  ]);
}

function blocoValoresNfse(valores = {}) {
  return grupo("valores", [
    folha("vLiq", valores.vLiq),
    folha("vBC", valores.vBC),
    folha("vISSQN", valores.vISSQN),
    folha("pAliqAplic", valores.pAliqAplic),
    folha("vCalcBM", valores.vCalcBM),
    folha("tpBM", valores.tpBM),
    folha("vCalcDR", valores.vCalcDR),
    folha("vTotalRet", valores.vTotalRet),
  ]);
}

function blocoIbsCbsNfse(ibscbs) {
  if (!ibscbs) return null;
  const valores = ibscbs.valores || {};
  const uf = valores.uf || {};
  const mun = valores.mun || {};
  const fed = valores.fed || {};
  const tot = ibscbs.totCIBS || {};
  const gIbs = tot.gIBS || {};
  const gCbs = tot.gCBS || {};

  return grupo("IBSCBS", [
    folha("cLocalidadeIncid", ibscbs.cLocalidadeIncid),
    grupo("valores", [
      folha("vBC", valores.vBC),
      folha("vCalcReeRepRes", valores.vCalcReeRepRes),
      grupo("uf", [
        folha("pIBSUF", uf.pIBSUF),
        folha("pAliqEfetUF", uf.pAliqEfetUF),
        folha("pRedAliqUF", uf.pRedAliqUF),
      ]),
      grupo("mun", [
        folha("pIBSMun", mun.pIBSMun),
        folha("pAliqEfetMun", mun.pAliqEfetMun),
        folha("pRedAliqMun", mun.pRedAliqMun),
      ]),
      grupo("fed", [
        folha("pCBS", fed.pCBS),
        folha("pAliqEfetCBS", fed.pAliqEfetCBS),
        folha("pRedAliqCBS", fed.pRedAliqCBS),
      ]),
    ]),
    grupo("totCIBS", [
      grupo("gIBS", [
        folha("vIBSTot", gIbs.vIBSTot),
        grupo("gIBSMunTot", [folha("vIBSMun", gIbs.gIBSMunTot && gIbs.gIBSMunTot.vIBSMun)]),
        grupo("gIBSUFTot", [folha("vIBSUF", gIbs.gIBSUFTot && gIbs.gIBSUFTot.vIBSUF)]),
      ]),
      grupo("gCBS", [folha("vCBS", gCbs.vCBS)]),
      folha("vTotNF", tot.vTotNF),
    ]),
  ]);
}

function blocoInfNfse(inf = {}) {
  const dps = inf.DPS || {};
  return grupo(
    "infNFSe",
    [
      folha("dhProc", inf.dhProc),
      folha("nNFSe", inf.nNFSe),
      folha("ambGer", inf.ambGer),
      folha("cStat", inf.cStat),
      folha("cLocIncid", inf.cLocIncid),
      folha("xTribNac", inf.xTribNac),
      folha("xTribMun", inf.xTribMun),
      folha("xLocPrestacao", inf.xLocPrestacao),
      grupo("DPS", [blocoInfDps(dps.infDPS || {})]),
      blocoEmitente(inf.emit || {}),
      blocoValoresNfse(inf.valores || {}),
      blocoIbsCbsNfse(inf.IBSCBS),
    ],
    { Id: inf.Id },
  );
}

// Monta o XML completo da NFS-e a partir do payload aninhado do formulário.
export function construirXml(dados = {}) {
  const raiz = grupo("NFSe", [blocoInfNfse(dados.infNFSe || {})], {
    xmlns: NAMESPACE_NFSE,
    versao: texto(dados.versao) || "1.01",
  });
  if (!raiz) {
    throw new Error("Não há dados suficientes para montar o XML.");
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n${serializar(raiz)}\n`;
}
