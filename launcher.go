package main

import (
	"embed"
	"flag"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"
)

//go:embed dist
var webFiles embed.FS

// Keep the same loopback origin across launches so localStorage persists.
const address = "127.0.0.1:43317"

func main() {
	noBrowser := flag.Bool("no-browser", false, "serve Task Manager without opening a browser")
	flag.Parse()

	files, err := fs.Sub(webFiles, "dist")
	if err != nil {
		log.Fatal(err)
	}
	listener, err := net.Listen("tcp4", address)
	if err != nil {
		log.Fatalf("Could not start Task Manager at %s. Close any running copy and try again: %v", address, err)
	}

	url := "http://" + address + "/"
	static := http.FileServer(http.FS(files))
	server := &http.Server{
		ReadHeaderTimeout: 5 * time.Second,
		Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Host != address {
				http.Error(w, "Invalid host", http.StatusForbidden)
				return
			}
			w.Header().Set("X-Content-Type-Options", "nosniff")
			static.ServeHTTP(w, r)
		}),
	}

	fmt.Printf("Task Manager: %s\nClose this window or press Ctrl+C to exit.\n", url)
	if !*noBrowser && runtime.GOOS == "windows" {
		go func() {
			rundll32 := filepath.Join(os.Getenv("SystemRoot"), "System32", "rundll32.exe")
			if err := exec.Command(rundll32, "url.dll,FileProtocolHandler", url).Run(); err != nil {
				log.Printf("Open %s in your browser: %v", url, err)
			}
		}()
	}
	log.Fatal(server.Serve(listener))
}
