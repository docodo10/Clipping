# Image du bot : Node 22, dépendances de production seulement. Le code TypeScript tourne avec tsx, sans étape de compilation.
FROM node:22-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

# Données des serveurs Discord : montez un volume persistant ici.
# Le processus tourne en root parce que les volumes de Railway sont montés en root (un utilisateur non root n'y écrit pas).
ENV DATA_DIR=/data
RUN mkdir -p /data

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:'+(process.env.HTTP_PORT||process.env.PORT||8080)+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"

CMD ["npm", "start"]
