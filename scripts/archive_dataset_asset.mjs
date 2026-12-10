import { createHash, randomUUID } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';

const [filePath, datasetId, sourceUrl, versionLabel, licenseStatus = 'UNVERIFIED'] = process.argv.slice(2);
if (!filePath || !datasetId || !sourceUrl || !versionLabel) {
  console.error('Usage: pnpm archive:asset <file> <dataset-id> <source-url> <version> [license-status]');
  process.exit(2);
}
const apiBase = process.env.MANUS_API_URL;
const apiKey = process.env.MANUS_API_KEY;
const databaseUrl = process.env.DATABASE_URL;
if (!apiBase || !apiKey || !databaseUrl) throw new Error('Storage archiving requires the managed MANUS_API_URL, MANUS_API_KEY, and DATABASE_URL environment variables.');
const resolvedPath = path.resolve(filePath);
const fileStat = await stat(resolvedPath);
if (!fileStat.isFile() || fileStat.size === 0 || fileStat.size > 100 * 1024 * 1024) throw new Error('Choose a non-empty file no larger than 100 MB.');
const bytes = await readFile(resolvedPath);
const sha256 = createHash('sha256').update(bytes).digest('hex');
const basename = path.basename(resolvedPath).normalize('NFKD').replace(/[^A-Za-z0-9._-]/g, '-').slice(-100) || 'asset.bin';
const assetKey = `smartcrop/datasets/${datasetId}/${randomUUID()}-${basename}`;
const auth = { Authorization: `Bearer ${apiKey}` };
const presignUrl = `${apiBase.replace(/\/$/, '')}/v1/storage/presign/put?path=${encodeURIComponent(assetKey)}`;
const presignResponse = await fetch(presignUrl, { headers: auth });
const presignData = await presignResponse.json().catch(() => ({}));
if (!presignResponse.ok || !presignData.url) throw new Error(presignData.error || `Storage presign failed (${presignResponse.status}).`);
const mimeType = ({ '.json':'application/json', '.csv':'text/csv', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.pdf':'application/pdf' })[path.extname(basename).toLowerCase()] || 'application/octet-stream';
const uploadResponse = await fetch(presignData.url, { method: 'PUT', headers: { 'Content-Type': mimeType }, body: bytes });
if (!uploadResponse.ok) throw new Error(`Object upload failed (${uploadResponse.status}).`);
const stablePath = `/manus-storage/${assetKey}`;
const pool = mysql.createPool(databaseUrl);
try {
  await pool.execute(`INSERT INTO dataset_assets (asset_key,dataset_id,file_name,source_url,version_label,license_status,sha256,byte_size,stable_path)
    VALUES (?,?,?,?,?,?,?,?,?)`, [assetKey,datasetId,basename,sourceUrl,versionLabel,licenseStatus.toUpperCase(),sha256,fileStat.size,stablePath]);
} finally { await pool.end(); }
console.log(JSON.stringify({ datasetId, versionLabel, fileName: basename, sha256, bytes: fileStat.size, licenseStatus: licenseStatus.toUpperCase(), stablePath }, null, 2));
