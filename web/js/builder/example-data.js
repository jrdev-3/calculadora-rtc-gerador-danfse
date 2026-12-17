// Conjunto fictício de dados para preencher o formulário com um exemplo
// completo. Não representa uma NFS-e real nem foi validado pelo schema oficial.

import { formatarDataHoraLocal, formatarDataLocal } from "./datas.js";

// 50 dígitos após o prefixo NFS, como a chave de acesso da NFS-e nacional.
const CHAVE_ACESSO = "0".repeat(50);

export function criarDadosExemplo(agora = new Date()) {
  const dh = formatarDataHoraLocal(agora);
  const data = formatarDataLocal(agora);

  return {
    versao: "1.01",
    infNFSe: {
      Id: `NFS${CHAVE_ACESSO}`,
      dhProc: dh,
      nNFSe: "1001",
      ambGer: "2",
      cStat: "100",
      cLocIncid: "3550308",
      xTribNac: "Serviços de desenvolvimento de sistemas (exemplo)",
      xLocPrestacao: "São Paulo",
      DPS: {
        infDPS: {
          nDPS: "1",
          serie: "1",
          dhEmi: dh,
          dCompet: data,
          tpEmit: "1",
          tpAmb: "2",
          prest: {
            regTrib: { opSimpNac: "3", regApTribSN: "1", regEspTrib: "0" },
          },
          toma: {
            CNPJ: "99999999999999",
            xNome: "Tomador de Serviços Exemplo S.A.",
            fone: "0000000000",
            email: "tomador@exemplo.test",
            end: {
              xLgr: "Avenida Exemplo",
              nro: "200",
              xCpl: "Conjunto 5",
              xBairro: "Bela Vista",
              endNac: { cMun: "3550308", CEP: "00000000" },
            },
          },
          interm: {
            CNPJ: "55555555555555",
            IM: "0000000",
            xNome: "Intermediário Exemplo Ltda.",
            fone: "1111111111",
            email: "intermediario@exemplo.test",
            end: {
              xLgr: "Rua do Intermediário",
              nro: "150",
              xBairro: "Centro",
              endNac: { cMun: "3550308", CEP: "00000000" },
            },
          },
          serv: {
            cServ: {
              cTribNac: "010101",
              xDescServ: "Desenvolvimento de sistemas para teste de geração de DANFSe (dados fictícios).",
              cNBS: "115021000",
            },
            obra: { cObra: "OBRA-001", inscImobFisc: "000000000" },
            atvEvento: { idAtvEvt: "EVT-001" },
            infoCompl: {
              xInfComp: "Informação complementar de exemplo.",
              idDocTec: "DOC-TEC-001",
              docRef: "DOC-REF-2026-001",
              xPed: "PED-001",
              xOutInf: "Informação adicional de teste.",
              gItemPed: ["Item 1 — Desenvolvimento", "Item 2 — Consultoria"],
            },
            locPrest: { cLocPrestacao: "3550308", cPaisPrestacao: "BR" },
          },
          valores: {
            vServPrest: { vServ: "100.00" },
            vDescCondIncond: { vDescCond: "0.00", vDescIncond: "0.00" },
            vDedRed: { vDR: "0.00" },
            trib: {
              tribMun: { tribISSQN: "1", tpRetISSQN: "1", cPaisResult: "BR" },
              tribFed: {
                vRetIRRF: "0.00",
                vRetCSLL: "0.00",
                vRetCP: "0.00",
                piscofins: { tpRetPisCofins: "0", vPis: "0.00", vCofins: "0.00" },
              },
              totTrib: {
                vTotTrib: { vTotTribFed: "12.50", vTotTribEst: "0.00", vTotTribMun: "5.00" },
              },
            },
          },
          IBSCBS: {
            finNFSe: "0",
            cIndOp: "010101",
            imovel: { inscImobFisc: "000000000" },
            dest: {
              CNPJ: "77777777777777",
              xNome: "Destinatário Exemplo Ltda.",
              fone: "2222222222",
              email: "destinatario@exemplo.test",
              end: {
                xLgr: "Rua do Destinatário",
                nro: "300",
                xBairro: "Centro",
                endNac: { cMun: "3550308", CEP: "00000000" },
              },
            },
            valores: { trib: { gIBSCBS: { CST: "000", cClassTrib: "000001" } } },
          },
        },
      },
      emit: {
        CNPJ: "00000000000000",
        IM: "9999999",
        xNome: "Prestador de Serviços Exemplo Ltda.",
        fone: "00000000000",
        email: "prestador@exemplo.test",
        enderNac: {
          xLgr: "Rua Exemplo",
          nro: "100",
          xCpl: "Sala 1",
          xBairro: "Centro",
          cMun: "3550308",
          CEP: "00000000",
        },
      },
      valores: {
        vLiq: "100.00",
        vBC: "100.00",
        vISSQN: "5.00",
        pAliqAplic: "5.00",
        vTotalRet: "0.00",
      },
      IBSCBS: {
        cLocalidadeIncid: "3550308",
        valores: {
          vBC: "100.00",
          vCalcReeRepRes: "0.00",
          uf: { pIBSUF: "0.10", pAliqEfetUF: "0.10", pRedAliqUF: "0.00" },
          mun: { pIBSMun: "0.00", pAliqEfetMun: "0.00", pRedAliqMun: "0.00" },
          fed: { pCBS: "0.90", pAliqEfetCBS: "0.90", pRedAliqCBS: "0.00" },
        },
        totCIBS: {
          gIBS: {
            vIBSTot: "0.10",
            gIBSMunTot: { vIBSMun: "0.00" },
            gIBSUFTot: { vIBSUF: "0.10" },
          },
          gCBS: { vCBS: "0.90" },
          vTotNF: "100.00",
        },
      },
    },
  };
}
