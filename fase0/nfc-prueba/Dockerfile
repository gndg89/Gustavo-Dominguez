# Servidor estático para la prueba NFC (Railway pone el puerto en $PORT).
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html app.js app.css sw.js manifest.webmanifest /srv/
COPY fonts /srv/fonts
COPY demo /srv/demo
