package web

import (
	"io/fs"
	"testing"
)

func TestFSContemPaginaEAssets(t *testing.T) {
	caminhos := []string{
		"pages/index.html",
		"css/base.css",
		"css/layout.css",
		"css/components.css",
		"css/importer.css",
		"css/builder.css",
		"js/config.js",
		"js/dom.js",
		"js/download.js",
		"js/feedback.js",
		"js/xml.js",
		"js/api.js",
		"js/importer.js",
		"js/importer-page.js",
		"js/tabs.js",
		"js/main.js",
		"js/builder/builder-page.js",
		"js/builder/datas.js",
		"js/builder/example-data.js",
		"js/builder/form-data.js",
		"js/builder/validation.js",
		"js/builder/xml-builder.js",
	}

	for _, caminho := range caminhos {
		if _, err := fs.Stat(FS(), caminho); err != nil {
			t.Fatalf("arquivo embutido %q não encontrado: %v", caminho, err)
		}
	}
}
