# Miyagi Hot — Plataforma web de intermediación de comida rápida

Proyecto académico (Gestión de Tecnologías de Información, UNAJ). Aplicación web responsive, pensada para Linux.

| Carpeta | Contenido |
|---|---|
| `frontend/` | React + Vite + Tailwind CSS (11 pantallas) |
| `backend/`  | API REST con Node.js + Express + PostgreSQL (JWT, bcrypt) |
| `deploy/`   | Configuración de Nginx y servicio systemd para Linux |

> El stack (Node.js, Express, PostgreSQL) es una **propuesta**; el equipo debe confirmarlo antes de citarlo como decisión final en el Project Charter.

## 1. Requisitos en Linux (Ubuntu/Debian)
    sudo apt update
    sudo apt install -y postgresql nginx curl
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs

## 2. Base de datos
    sudo -u postgres psql -c "CREATE USER miyagi WITH PASSWORD 'cambia_esta_clave';"
    sudo -u postgres psql -c "CREATE DATABASE miyagi_hot OWNER miyagi;"

## 3. Backend
    cd backend
    cp .env.example .env        # edita DATABASE_URL y JWT_SECRET
    npm install
    npm run db:setup            # crea las tablas y carga datos de demostración
    npm run dev                 # API en http://localhost:3000  (prueba: /api/health)

Usuarios de demostración (cámbialos antes de publicar):

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@miyagihot.pe | Admin123! |
| Establecimiento (Burger Fuego) | duenio@miyagihot.pe | Duenio123! |
| Cliente | cliente@miyagihot.pe | Cliente123! |

## 4. Frontend (desarrollo)
    cd frontend
    npm install
    npm run dev                 # http://localhost:5173 (las llamadas /api van al backend)

## 5. IntelliJ IDEA
`File > Open` y elige la carpeta raíz `miyagi-hot`. Abre dos terminales (`Alt+F12`): una en `backend` (`npm run dev`) y otra en `frontend` (`npm run dev`).
El soporte de JavaScript/React viene en IntelliJ IDEA Ultimate; en Community usa solo las terminales. Instala Node.js 18 o superior.

## 6. Publicar en un servidor Linux
En tu PC:

    cd frontend && npm install && npm run build && cd ..   # genera frontend/dist
    rm -rf backend/node_modules backend/.env                # no se copian al servidor
    ssh usuario@IP "mkdir -p /tmp/miyagi-hot"
    scp -r frontend/dist deploy backend usuario@IP:/tmp/miyagi-hot/

En el servidor (tras instalar los requisitos y crear la base de datos como en los pasos 1 y 2):

    sudo mkdir -p /var/www/miyagi-hot /opt/miyagi-hot
    sudo cp -r /tmp/miyagi-hot/dist/* /var/www/miyagi-hot/
    sudo cp -r /tmp/miyagi-hot/backend /opt/miyagi-hot/
    cd /opt/miyagi-hot/backend
    sudo cp .env.example .env && sudo nano .env           # clave de BD y JWT_SECRET largo y aleatorio
    sudo npm install --omit=dev
    sudo npm run db:setup                                  # solo la primera vez (borra y recrea las tablas)
    sudo chown -R www-data:www-data /opt/miyagi-hot
    sudo cp /tmp/miyagi-hot/deploy/miyagi-hot-api.service /etc/systemd/system/
    sudo systemctl daemon-reload && sudo systemctl enable --now miyagi-hot-api
    sudo cp /tmp/miyagi-hot/deploy/nginx.conf /etc/nginx/sites-available/miyagi-hot
    sudo ln -s /etc/nginx/sites-available/miyagi-hot /etc/nginx/sites-enabled/
    sudo rm -f /etc/nginx/sites-enabled/default
    sudo nginx -t && sudo systemctl reload nginx

Visita `http://IP_DEL_SERVIDOR`. Con dominio propio, HTTPS: `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx`.
Si `which node` no devuelve `/usr/bin/node`, corrige `ExecStart` en el servicio.

## API (resumen)
`POST /api/auth/register|login` · `GET /api/auth/me` · `GET /api/restaurants` y `/:slug` · `POST /api/orders` · `GET /api/orders/mine` y `/:code` ·
`/api/owner/*` (rol establecimiento: pedidos y productos) · `/api/admin/*` (rol admin: usuarios y establecimientos).

## Notas de seguridad
- El servidor recalcula los precios del pedido; nunca confía en los precios del navegador.
- Las contraseñas se guardan con bcrypt; las sesiones usan JWT de 8 horas.
- El registro público solo crea clientes; los demás roles los crea el administrador.
- Un pedido solo puede incluir productos de un establecimiento.

## Aplicación móvil (PWA)
La versión móvil es la misma plataforma web instalada como aplicación (PWA): `frontend/public/manifest.webmanifest` y `frontend/public/sw.js`.
En el teléfono (con el sitio en HTTPS): Android/Chrome → menú ⋮ → "Instalar aplicación"; iPhone/Safari → Compartir → "Agregar a inicio".
No es una app nativa de Android/iOS.

## Subir el proyecto a GitHub
    git init
    git add .
    git commit -m "Miyagi Hot: versión inicial"
    git branch -M main
    git remote add origin https://github.com/USUARIO/miyagi-hot.git
    git push -u origin main
El `.gitignore` excluye `node_modules`, `dist` y `.env` (nunca subas el `.env`).

## Documentación (carpeta `docs/`)
Manual de instalación · Manual de configuración · Manual de uso · Project Charter.
