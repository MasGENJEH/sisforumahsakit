# Deploy (Docker + nginx, Ubuntu)

Stack: `web` (nginx) → `app` (php-fpm) → `db` (mysql:8.4). Aset React di-build di image, server tidak perlu Node.

## 1. Server

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # logout/login

sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw enable

sudo ss -tlnp | grep :80        # pastikan kosong; kalau ada: sudo systemctl disable --now apache2 nginx
```

## 2. Kode + .env

```bash
sudo mkdir -p /opt && cd /opt
sudo git clone <repo-url> sisforumahsakit && cd sisforumahsakit
cp .env.example .env
echo "APP_KEY=base64:$(openssl rand -base64 32)"   # salin ke .env
```

Wajib diubah di `.env`:

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=http://IP-atau-domain
LOG_LEVEL=warning

DB_HOST=db
DB_DATABASE=simrs
DB_USERNAME=simrs
DB_PASSWORD=<password-kuat>
DB_ROOT_PASSWORD=<password-root>   # hanya dipakai container MySQL
```

## 3. Jalankan

```bash
docker compose up -d --build
docker compose logs -f app          # migrate + cache jalan otomatis (entrypoint)
```

## 4. Data awal (sekali, DB masih kosong)

```bash
docker compose exec app php artisan db:seed
# atau hanya master data: --class=MasterDataSeeder
```

## 5. Verifikasi

```bash
curl -I http://localhost
docker compose ps
```

## Update

```bash
git pull && docker compose up -d --build
```

## Backup DB

```bash
docker compose exec -T db mysqldump -uroot -p"$DB_ROOT_PASSWORD" simrs > backup-$(date +%F).sql
```

## HTTPS (opsional)

```bash
sudo apt install certbot
sudo certbot certonly --webroot -w /opt/sisforumahsakit/public -d domain.com
```

Lalu ubah `web.ports` jadi `"443:443"` (+ mount `/etc/letsencrypt`), dan tambahkan `listen 443 ssl;` + `ssl_certificate ...` di `docker/nginx.conf`.

## Catatan

- Port 80 dipakai `web`; kalau sudah ada nginx host, ganti ke `"8080:80"`.
- Tidak ada queue worker/scheduler: project ini tidak punya job maupun jadwal.
- `route:cache` tidak dipakai karena `routes/api.php` punya closure route.
