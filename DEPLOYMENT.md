# 本番運用メモ

## 環境変数

- `APP_ENV=production`、`APP_DEBUG=false`
- `APP_URL` を実際の HTTPS URL に設定（末尾スラッシュなし）。
- `DB_*` を MySQL 本番接続に設定。
- `SESSION_DOMAIN` / `SANCTUM_STATEFUL_DOMAINS`: SPA をフロント用サブドメインで配信する場合、Cookie が届くよう両方のドメインを列挙する（例: `app.example.com,api.example.com`）。

## HTTPS

セッション Cookie と Sanctum の保護のため、本番は HTTPS を必須とする。

## バックアップ

- MySQL の論理バックアップ（`mysqldump` またはマネージド DB のスナップショット）を週次以上で取得する。
- アプリの `storage/` にはアップロードを想定していないが、利用する場合はオブジェクトストレージまたはボリュームのスナップショットも含める。

## デプロイ手順（概要）

1. `composer install --no-dev --optimize-autoloader`
2. `php artisan migrate --force`
3. `npm ci && npm run build`（または CI でビルド済み成果物を配置）
4. `php artisan config:cache` / `route:cache` / `view:cache`

## キュー

ジョブを使う場合は `QUEUE_CONNECTION` を `database` または `redis` にし、ワーカー（`php artisan queue:work`）を常駐させる。
