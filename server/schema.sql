-- SmartCrop AI experiment and dataset asset registry.
-- The application uses CREATE TABLE IF NOT EXISTS; no tables or records are dropped.
CREATE TABLE IF NOT EXISTS dataset_sources (
  id VARCHAR(96) PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  kind VARCHAR(255) NOT NULL,
  role_name VARCHAR(80) NOT NULL,
  role_key VARCHAR(32) NOT NULL,
  scope_text VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  best_for TEXT NOT NULL,
  license_review TEXT NOT NULL,
  limit_note TEXT NOT NULL,
  source_url VARCHAR(1024) NOT NULL,
  paper_url VARCHAR(1024) NULL,
  ingestion_status VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS dataset_assets (
  asset_key VARCHAR(190) PRIMARY KEY,
  dataset_id VARCHAR(96) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  source_url VARCHAR(1024) NOT NULL,
  version_label VARCHAR(128) NOT NULL,
  license_status VARCHAR(80) NOT NULL DEFAULT 'UNVERIFIED',
  sha256 CHAR(64) NOT NULL,
  byte_size BIGINT UNSIGNED NOT NULL,
  stable_path VARCHAR(512) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dataset_assets_dataset (dataset_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS experiment_registry (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  run_name VARCHAR(180) NOT NULL,
  model_family VARCHAR(96) NOT NULL,
  dataset_version VARCHAR(128) NOT NULL,
  split_policy VARCHAR(255) NOT NULL,
  metrics_json JSON NULL,
  artifact_path VARCHAR(512) NULL,
  status VARCHAR(48) NOT NULL DEFAULT 'PLANNED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
