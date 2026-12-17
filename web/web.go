// Package web embute o front-end estático do DANFSe (HTML, CSS e JS) no
// binário Go via go:embed. O servidor HTTP expõe esses arquivos em "/".
package web

import (
	"embed"
	"io/fs"
)

//go:embed pages css js
var content embed.FS

// FS retorna o sistema de arquivos embutido com a raiz do pacote web.
func FS() fs.FS {
	return content
}

// Sub retorna um subdiretório do pacote web (ex.: "css", "js", "pages").
// O diretório é fixo no código, portanto a falha só indica erro de build.
func Sub(dir string) fs.FS {
	sub, err := fs.Sub(content, dir)
	if err != nil {
		panic("web: diretório embutido ausente: " + dir)
	}
	return sub
}
