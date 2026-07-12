#!/usr/bin/env bash
# Migration'ları ve RLS/trigger/fonksiyon integration testlerini gerçek bir
# PostgreSQL örneğine karşı çalıştırır. Yerel bir Postgres sunucusu gerektirir
# (Supabase CLI/Docker gerekmez) — auth/storage şemaları test fixture'ında
# taklit edilir (bkz. 00_test_fixtures.sql).
#
# Kullanım: DATABASE_URL ortam değişkeni ile (varsayılan: postgres superuser,
# yerel "garantitakip_test" veritabanı):
#   bash supabase/tests/run.sh
set -euo pipefail

PSQL_CMD=${PSQL_CMD:-"psql"}
DB_NAME=${TEST_DB_NAME:-"garantitakip_test"}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIGRATIONS_DIR="$SCRIPT_DIR/../migrations"

echo "== Test veritabanı yeniden oluşturuluyor: $DB_NAME =="
$PSQL_CMD -c "drop database if exists $DB_NAME;"
$PSQL_CMD -c "create database $DB_NAME;"

echo "== Test fixture'ları (mock auth/storage) yükleniyor =="
$PSQL_CMD -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$SCRIPT_DIR/00_test_fixtures.sql"

echo "== Migration'lar uygulanıyor =="
for f in "$MIGRATIONS_DIR"/*.sql; do
  base="$(basename "$f")"
  if [[ "$base" == *"extensions_and_helpers.sql" || "$base" == *"reminder_cron.sql" ]]; then
    # pg_cron/pg_net Supabase'e özeldir, düz Postgres'te bulunmaz; yalnızca
    # bu iki satır/blok test ortamı için atlanır (gerçek migration
    # dosyaları değiştirilmez).
    tmp="$(mktemp)"
    sed -e '/create extension if not exists "pg_cron"/d' \
        -e '/create extension if not exists "pg_net"/d' \
        -e '/^select cron.schedule(/,/^);$/d' "$f" > "$tmp"
    chmod 644 "$tmp"
    $PSQL_CMD -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$tmp"
    rm -f "$tmp"
  else
    $PSQL_CMD -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$f"
  fi
done

echo "== Integration testleri çalıştırılıyor =="
$PSQL_CMD -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$SCRIPT_DIR/01_rls_and_triggers.test.sql"

echo "== TÜM TESTLER BAŞARILI =="
