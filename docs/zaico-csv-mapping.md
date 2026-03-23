# zaico / 汎用CSV との列マッピング

エクスポート・インポートで使用するヘッダー（1行目）と意味です。zaico の列名が異なる場合は、Excel で列名を合わせてからインポートしてください。

| 列名 | 説明 |
|------|------|
| name | 物品名（必須） |
| model_number | 型番 |
| serial_number | シリアル（一意なら更新に利用） |
| category | カテゴリ名（存在しなければ自動作成） |
| location | 保管場所名（存在しなければ自動作成） |
| status | in_stock / loaned / maintenance / retired / disposed |
| assignee_name | 貸出中の利用者の表示名（エクスポートのみ） |
| notes | 備考 |
| acquired_at | 取得日（YYYY-MM-DD） |

## インポート時の注意

- **serial_number** がある行は、同一シリアルがあれば更新、なければ新規作成されます。
- **serial_number** が空の行は常に新規作成されます。
- 新規作成時は「入庫（stock_in）」の履歴が1件自動登録されます。
