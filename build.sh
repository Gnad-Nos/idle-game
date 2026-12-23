#!/bin/sh
# Gom đúng các file người chơi cần vào dist/ để đưa lên mạng; ghi chú, test, schema ở lại repo.
# Thêm file mới cho game thì thêm vào đây (test.js nhắc nếu quên).
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist/vendor
cp index.html privacy.html lang.js account.js sprites.js scenes.js icons.js dist/
cp vendor/supabase.js dist/vendor/
