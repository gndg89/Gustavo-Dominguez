# Servidor de la Fase 0: archivos estáticos + salas de la demostración.
FROM node:22-alpine
WORKDIR /srv
COPY server.js /srv/
COPY index.html app.js app.css sw.js manifest.webmanifest /srv/public/
COPY fonts /srv/public/fonts
COPY demo /srv/public/demo
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "server.js"]
