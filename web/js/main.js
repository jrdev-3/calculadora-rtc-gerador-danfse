// Bootstrap do front-end: abas + controladores de cada modo.

import { inicializarAbas } from "./tabs.js";
import { iniciarImportador } from "./importer-page.js";
import { iniciarBuilder } from "./builder/builder-page.js";

inicializarAbas(document.querySelector(".mode-tabs"));
iniciarImportador();
iniciarBuilder();
