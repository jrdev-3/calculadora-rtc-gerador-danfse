package controller

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRouter_ServeEmbeddedWebFrontend(t *testing.T) {
	handler := NewRouter(NewDanfseController(&mockPdfService{})).Inicializar()

	casos := []struct {
		path       string
		wantStatus int
		wantCT     string
		contains   string
	}{
		{"/", http.StatusOK, "text/html", "DANFSe"},
		{"/css/base.css", http.StatusOK, "text/css", "--color-primary"},
		{"/js/main.js", http.StatusOK, "javascript", "iniciarBuilder"},
		{"/js/builder/xml-builder.js", http.StatusOK, "javascript", "construirXml"},
		{"/css/builder.css", http.StatusOK, "text/css", ".optional-panel"},
	}

	for _, tc := range casos {
		t.Run(tc.path, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, tc.path, nil)
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Fatalf("GET %s: status = %d, esperado %d", tc.path, rec.Code, tc.wantStatus)
			}
			if ct := rec.Header().Get("Content-Type"); !strings.Contains(ct, tc.wantCT) {
				t.Fatalf("GET %s: Content-Type = %q, esperado conter %q", tc.path, ct, tc.wantCT)
			}
			if body := rec.Body.String(); !strings.Contains(body, tc.contains) {
				t.Fatalf("GET %s: corpo não contém %q", tc.path, tc.contains)
			}
		})
	}
}
