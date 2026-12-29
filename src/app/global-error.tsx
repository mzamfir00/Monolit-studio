"use client";

// Last resort, when the root layout itself fails: no stylesheet or font can be counted on here.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ro">
      <body style={{ margin: 0, background: "#f7f5f0", color: "#181818", fontFamily: "Georgia, serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", gap: 20, padding: 24, textAlign: "center" }}>
          <h1 style={{ margin: 0, fontSize: 40, fontWeight: 500 }}>Pagina nu s-a putut încărca.</h1>
          <p style={{ margin: 0, fontSize: 18 }}>Problema e la noi, nu la tine. Mai încearcă o dată peste câteva secunde.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              justifySelf: "center",
              padding: "14px 28px",
              border: 0,
              background: "#1e352f",
              color: "#f7f5f0",
              fontSize: 16,
            }}
          >
            Încearcă din nou
          </button>
        </main>
      </body>
    </html>
  );
}
