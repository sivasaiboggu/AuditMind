# AuditMind web

AuditMind is a workspace for reviewing contracts. Upload a PDF, DOCX, or TXT file up to 15 MB. If the file is a scan, run OCR before you upload it.

## Review a contract

- In **Contracts**, search by name or filter by analysis status and risk level. The review queue separates contracts that need a decision from those you’ve reviewed.
- Open an analyzed contract and select a clause. Read its original wording, the reason it was flagged, and any suggested revision before recording a decision.
- Open **Document** to read the extracted clauses in order. Open **Chat** to ask about the contract and check each answer against the source text.
- Select **Export report** to download the findings and recorded decisions as Markdown.

## Run locally

Run these commands from the repository root.

```sh
npm ci
npm run dev -w apps/web
npm test -w apps/web
npm run build -w apps/web
```

Use the repository’s `.env.example` for the API, WebSocket, and Supabase settings. The local demo opens without Supabase. Sign-in, uploads, and saved reviews require the configured services.
