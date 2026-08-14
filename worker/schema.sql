-- Banco do funil (Cloudflare D1).
--   npx wrangler d1 create techprovider
--   npx wrangler d1 execute techprovider --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS leads (
  id            TEXT PRIMARY KEY,   -- uuid gerado no browser, amarra o funil inteiro
  nome          TEXT,
  email         TEXT NOT NULL,
  telefone      TEXT,
  modo          TEXT,               -- cartao | pix
  utm           TEXT,
  ip            TEXT,               -- prova de consentimento (LGPD)
  consentimento TEXT,               -- texto exato aceito, não só um booleano
  checkout_id   TEXT,
  checkout_url  TEXT,
  pagamento_id  TEXT,
  regua_ids     TEXT,               -- json com os ids dos e-mails agendados
  status        TEXT DEFAULT 'lead',-- lead | pago | revogado
  liberado_em   TEXT,
  criado_em     TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leads_email    ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_checkout ON leads(checkout_id);
CREATE INDEX IF NOT EXISTS idx_leads_status   ON leads(status);

-- O Asaas entrega cada evento "pelo menos uma vez". Esta tabela é o que impede
-- o comprador de receber três e-mails de boas-vindas.
CREATE TABLE IF NOT EXISTS eventos (
  id          TEXT PRIMARY KEY,
  tipo        TEXT NOT NULL,
  recebido_em TEXT NOT NULL
);
