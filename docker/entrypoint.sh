#!/bin/sh
set -e
cd /var/www/html
mkdir -p bootstrap/cache storage/framework/views storage/framework/cache storage/framework/sessions storage/logs storage/app/public
php artisan storage:link >/dev/null 2>&1 || true
php artisan migrate --force
php artisan config:cache
php artisan view:cache
chown -R www-data:www-data storage bootstrap/cache
exec "$@"
