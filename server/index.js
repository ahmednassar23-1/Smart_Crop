import express from 'express';
import mysql from 'mysql2/promise';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedSources } from '../src/data/sources.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '128kb' }));
let pool;
let dbReady = false;

async function initializeRegistry() {
  if (!process.env.DATABASE_URL) return;
  try {
    pool = mysql.createPool(process.env.DATABASE_URL);
    await pool.query(`CREATE TABLE IF NOT EXISTS dataset_sources (
      id VARCHAR(96) PRIMARY KEY, name VARCHAR(180) NOT NULL, kind VARCHAR(255) NOT NULL,
      role_name VARCHAR(80) NOT NULL, role_key VARCHAR(32) NOT NULL, scope_text VARCHAR(255) NOT NULL,
      description TEXT NOT NULL, best_for TEXT NOT NULL, license_review TEXT NOT NULL, limit_note TEXT NOT NULL,
      source_url VARCHAR(1024) NOT NULL, paper_url VARCHAR(1024) NULL, ingestion_status VARCHAR(80) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await pool.query(`CREATE TABLE IF NOT EXISTS dataset_assets (
      asset_key VARCHAR(190) PRIMARY KEY, dataset_id VARCHAR(96) NOT NULL, file_name VARCHAR(255) NOT NULL,
      source_url VARCHAR(1024) NOT NULL, version_label VARCHAR(128) NOT NULL,
      license_status VARCHAR(80) NOT NULL DEFAULT 'UNVERIFIED', sha256 CHAR(64) NOT NULL,
      byte_size BIGINT UNSIGNED NOT NULL, stable_path VARCHAR(512) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_dataset_assets_dataset (dataset_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await pool.query(`CREATE TABLE IF NOT EXISTS experiment_registry (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, run_name VARCHAR(180) NOT NULL,
      model_family VARCHAR(96) NOT NULL, dataset_version VARCHAR(128) NOT NULL,
      split_policy VARCHAR(255) NOT NULL, metrics_json JSON NULL, artifact_path VARCHAR(512) NULL,
      status VARCHAR(48) NOT NULL DEFAULT 'PLANNED', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    const [[row]] = await pool.query('SELECT COUNT(*) AS total FROM dataset_sources');
    if (Number(row.total) === 0) {
      const statement = `INSERT INTO dataset_sources
        (id,name,kind,role_name,role_key,scope_text,description,best_for,license_review,limit_note,source_url,paper_url,ingestion_status)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`;
      for (const source of seedSources) {
        await pool.execute(statement, [source.id, source.name, source.kind, source.role, source.roleKey, source.scope,
          source.description, source.bestFor, source.license, source.limit, source.url, source.paper || null, source.ingestion]);
      }
    }
    dbReady = true;
  } catch {
    dbReady = false;
    console.warn('Dataset registry unavailable; using bundled catalog fallback.');
  }
}

app.get('/api/health', (_req, res) => res.json({ ok: true, registry: dbReady ? 'connected' : 'fallback' }));
app.get('/api/registry', async (_req, res) => {
  if (!pool || !dbReady) return res.json({ database: 'unavailable', sources: seedSources, detail: 'Bundled catalog is active.' });
  try {
    const [rows] = await pool.query(`SELECT id,name,kind,role_name AS role,role_key AS roleKey,scope_text AS scope,
      description,best_for AS bestFor,license_review AS license,limit_note AS \`limit\`,
      source_url AS url,paper_url AS paper,ingestion_status AS ingestion FROM dataset_sources ORDER BY id`);
    return res.json({ database: 'connected', sources: rows.length ? rows : seedSources });
  } catch {
    return res.json({ database: 'unavailable', sources: seedSources, detail: 'Bundled catalog is active.' });
  }
});

await initializeRegistry();
const port = Number(process.env.API_PORT || (process.env.API_ONLY ? 3100 : process.env.PORT || 3000));
if (!process.env.API_ONLY) {
  const distPath = path.resolve(__dirname, '../dist');
  app.use(express.static(distPath, { index: false, maxAge: '1h' }));
  app.get('*path', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
}
app.listen(port, '0.0.0.0', () => console.log(`SmartCrop server listening on ${port}`));
