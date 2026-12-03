#!/bin/bash
S="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$S/storage"
(cd "$S" && node db-server.mjs ../../supabase/migrations/0001_init.sql ../../supabase/migrations/0002_catalog_marketing.sql ../../supabase/migrations/0003_phase2.sql ../../supabase/migrations/0004_affiliates.sql ../../supabase/migrations/0005_hardening.sql ../../supabase/migrations/0006_launch_audit.sql ../../supabase/migrations/0007_subscriber_goal.sql ../../supabase/migrations/0008_program_enrollments.sql ../../supabase/migrations/0009_notify_requests.sql ../../supabase/migrations/0010_review_free_product.sql ../../supabase/migrations/0011_kit_orders.sql > db.log 2>&1 &)
sleep 4
("$S/bin/postgrest" "$S/postgrest.conf" > "$S/pgrst.log" 2>&1 &)
(cd "$S" && node fake-stripe.mjs > fake.log 2>&1 &)
sleep 3
