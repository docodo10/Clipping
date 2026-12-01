#!/usr/bin/env bash
# Brickops : met le bot en ligne sur un serveur Linux (Ubuntu ou Debian), en une commande :
#
#   curl -fsSL https://raw.githubusercontent.com/docodo10/Clipping/claude/gracious-ptolemy-7vfxrp/bot/deploy/install.sh | sudo bash
#
# Ce que fait le script :
#   - Node 22 depuis nodejs.org (empreinte SHA-256 vérifiée), le code du bot dans /opt/brickops ;
#   - un service systemd qui démarre avec la machine, redémarre en cas de panne et tourne sous un utilisateur sans droits ;
#   - une adresse HTTPS gratuite (Caddy + sslip.io, certificat automatique) pour le module en jeu et le plugin Studio.
# Le token est demandé à l'écran (rien ne s'affiche) et gardé dans /etc/brickops.env, lisible par root seul.
# Relancer la commande (ou `brickops update`) met à jour le bot : le token, la clé de chiffrement et les données restent.
#
# Options, en variables d'environnement (ex. `curl … | sudo BRICKOPS_DOMAIN=bot.example.com bash`) :
#   BRICKOPS_DOMAIN=bot.example.com   votre nom de domaine, déjà pointé vers ce serveur, au lieu de <ip>.sslip.io
#   BRICKOPS_HTTPS=0                  sans adresse publique (signalements, /servers, /errors et plugin Studio éteints)
#   BRICKOPS_BRANCH=nom               une autre branche du dépôt
#   BRICKOPS_TOKEN=...                le token sans le taper (installation automatisée)
# Argument : --token pour remplacer le token enregistré.

set -euo pipefail
umask 022

REPO_URL="${BRICKOPS_REPO:-https://github.com/docodo10/Clipping.git}"
BRANCH="${BRICKOPS_BRANCH:-claude/gracious-ptolemy-7vfxrp}"
APP=/opt/brickops
BOT="$APP/bot"
DATA=/var/lib/brickops
ENV_FILE=/etc/brickops.env
EXT_ENV=/etc/brickops-ext.env
UNIT=/etc/systemd/system/brickops.service
NODE_MAJOR=22
PORT=8080
# Clé qui signe le dépôt apt officiel de Caddy (Caddy Web Server <contact@caddyserver.com>).
CADDY_KEY_FPR=65760C51EDEA2017CEA2CA15155B6D79CA56EA34

say() { printf '\n\033[1m› %s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*" >&2; }
die() {
  printf '\n\033[31m✗ %s\033[0m\n' "$*" >&2
  exit 1
}

# Le clavier reste lisible même quand le script arrive par « curl | bash » (l'entrée standard est alors le script).
has_tty() { (: </dev/tty) 2>/dev/null; }
ask_secret() {
  local value
  read -rs -p "$1" value </dev/tty
  printf '\n' >/dev/tty
  printf '%s' "$value"
}

env_get() { [ -f "$ENV_FILE" ] && sed -n "s/^$1=//p" "$ENV_FILE" | tail -n 1 || true; }
# Remplace ou retire une ligne CLÉ=valeur, en gardant le fichier à root seul (mode 600).
env_write() {
  local key=$1 value=${2-} tmp
  tmp=$(mktemp "$ENV_FILE.XXXXXX")
  if [ -f "$ENV_FILE" ]; then grep -v "^$key=" "$ENV_FILE" >"$tmp" || true; fi
  if [ -n "$value" ]; then printf '%s=%s\n' "$key" "$value" >>"$tmp"; fi
  chmod 600 "$tmp"
  chown root:root "$tmp"
  mv -f "$tmp" "$ENV_FILE"
}

preflight() {
  [ "$(id -u)" = 0 ] || die "Lancez le script avec sudo : curl -fsSL … | sudo bash"
  [ -d /run/systemd/system ] || die "Ce serveur ne tourne pas avec systemd."
  command -v apt-get >/dev/null || die "Il faut Ubuntu ou Debian (sur Oracle Cloud, choisissez l'image Ubuntu)."
  case "$(uname -m)" in
    x86_64 | amd64) ARCH=x64 ;;
    aarch64 | arm64) ARCH=arm64 ;;
    *) die "Processeur non pris en charge : $(uname -m)" ;;
  esac
}

packages() {
  local missing=()
  for p in git curl ca-certificates gnupg python3 tzdata; do dpkg -s "$p" >/dev/null 2>&1 || missing+=("$p"); done
  [ ${#missing[@]} = 0 ] && return
  apt-get update -qq
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${missing[@]}" >/dev/null
  ok "Paquets installés : ${missing[*]}"
}

fetch_code() {
  if [ -d "$APP/.git" ]; then
    git -C "$APP" fetch -q --depth 1 origin "$BRANCH"
    git -C "$APP" reset -q --hard FETCH_HEAD
  else
    [ -e "$APP" ] && die "$APP existe déjà sans être une copie du dépôt : déplacez-le puis relancez."
    # Seul le dossier bot/ est récupéré (le site et la vidéo ne servent pas ici).
    git clone -q --depth 1 --branch "$BRANCH" --filter=blob:none --sparse "$REPO_URL" "$APP"
    git -C "$APP" sparse-checkout set bot
  fi
  ok "Code du bot : $(git -C "$APP" log -1 --format='%h · %s')"
}

swap() {
  local mem
  mem=$(awk '/MemTotal/ {print int($2 / 1024)}' /proc/meminfo)
  [ "$mem" -ge 1800 ] && return
  [ -n "$(swapon --show --noheadings)" ] && return
  # Les petites machines gratuites ont 1 Go de mémoire : 1 Go d'échange évite les arrêts pendant l'installation.
  if [ ! -f /swapfile ]; then
    fallocate -l 1G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=1024 status=none
    chmod 600 /swapfile
    mkswap /swapfile >/dev/null
  fi
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >>/etc/fstab
  ok "Fichier d'échange de 1 Go (la machine a $mem Mo de mémoire)"
}

node_major() { command -v node >/dev/null && node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }

install_node() {
  if [ "$(node_major)" -ge "$NODE_MAJOR" ]; then
    ok "Node $(node -v)"
    return
  fi
  local base="https://nodejs.org/dist/latest-v$NODE_MAJOR.x" line file tmp
  line=$(curl -fsSL "$base/SHASUMS256.txt" | grep -E "  node-v[0-9.]+-linux-$ARCH\.tar\.gz\$" | head -n 1) ||
    die "Node $NODE_MAJOR introuvable pour $ARCH sur nodejs.org"
  file=${line##* }
  tmp=$(mktemp -d)
  curl -fsSL "$base/$file" -o "$tmp/$file"
  (cd "$tmp" && printf '%s\n' "$line" | sha256sum -c --quiet -) || die "Empreinte SHA-256 de Node incorrecte : téléchargement refusé."
  rm -rf /opt/node.new
  mkdir -p /opt/node.new
  tar -xzf "$tmp/$file" -C /opt/node.new --strip-components=1
  rm -rf /opt/node "$tmp"
  mv /opt/node.new /opt/node
  for bin in node npm npx; do ln -sf "/opt/node/bin/$bin" "/usr/local/bin/$bin"; done
  hash -r
  ok "Node $(/usr/local/bin/node -v) installé (empreinte vérifiée)"
}

install_app() {
  id -u brickops >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --no-create-home --shell /usr/sbin/nologin brickops
  (cd "$BOT" && npm ci --omit=dev --no-audit --no-fund --loglevel=error >/dev/null)
  ok "Dépendances installées"
}

# Le token : gardé s'il est déjà enregistré, demandé sinon (ou avec --token), puis vérifié auprès de Discord.
setup_token() {
  local token tries=0 code body
  token=${BRICKOPS_TOKEN:-$(env_get DISCORD_TOKEN)}
  [ "${REPLACE_TOKEN:-0}" = 1 ] && token=""
  body=$(mktemp)
  while :; do
    if [ -z "$token" ]; then
      has_tty || die "Pas de clavier pour taper le token : lancez le script dans un terminal, ou passez BRICKOPS_TOKEN."
      printf '\n  Token du bot : portail développeur Discord › votre application › Bot › Reset Token.\n' >/dev/tty
      token=$(ask_secret "  Collez-le ici (rien ne s'affiche) : ")
    fi
    token=$(printf '%s' "$token" | tr -d '[:space:]')
    code=$(printf 'Authorization: Bot %s\n' "$token" | curl -sS --max-time 15 -o "$body" -w '%{http_code}' -H @- https://discord.com/api/v10/users/@me) || code=000
    case $code in
      200)
        ok "Token accepté : $(sed -n 's/.*"username": *"\([^"]*\)".*/\1/p' "$body")"
        break
        ;;
      401)
        tries=$((tries + 1))
        if [ "$tries" -ge 3 ] || ! has_tty; then die "Discord refuse ce token. Recréez-le (Bot › Reset Token) puis relancez avec --token."; fi
        warn "Discord refuse ce token, réessayez."
        token=""
        ;;
      *)
        warn "Discord injoignable pour vérifier le token (code $code) : il sera vérifié au démarrage."
        break
        ;;
    esac
  done
  rm -f "$body"
  env_write DISCORD_TOKEN "$token"
}

# Clé de l'API d'extensions, à part du token : vos scripts la lisent (groupe brickops-ext), jamais le token Discord.
setup_ext_key() {
  getent group brickops-ext >/dev/null || groupadd --system brickops-ext
  if [ ! -f "$EXT_ENV" ] || ! grep -q '^BRICKOPS_KEY=.\{24,\}' "$EXT_ENV"; then
    printf 'BRICKOPS_URL=http://127.0.0.1:8081\nBRICKOPS_KEY=%s\n' "$(head -c 32 /dev/urandom | base64 | tr '+/' '-_' | tr -d '=\n')" >"$EXT_ENV"
    ok "Clé de l'API d'extensions créée"
  fi
  chown root:brickops-ext "$EXT_ENV"
  chmod 640 "$EXT_ENV"
  # Celui qui installe peut lancer ses scripts à la main (après s'être reconnecté). Les services, eux, la reçoivent de systemd.
  if [ -n "${SUDO_USER:-}" ] && [ "$SUDO_USER" != root ] && id -u "$SUDO_USER" >/dev/null 2>&1; then usermod -aG brickops-ext "$SUDO_USER"; fi
}

public_ip() {
  local ip
  ip=$(curl -fsS4 --max-time 10 https://checkip.amazonaws.com 2>/dev/null | tr -d '[:space:]') || true
  [[ $ip =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]] && printf '%s' "$ip"
}

install_caddy() {
  command -v caddy >/dev/null && return
  local key=/usr/share/keyrings/caddy-stable-archive-keyring.gpg tmp fpr
  tmp=$(mktemp -d)
  curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key -o "$tmp/key.asc"
  fpr=$(gpg --homedir "$tmp" --batch --show-keys --with-colons "$tmp/key.asc" 2>/dev/null | awk -F: '$1 == "fpr" {print $10}')
  grep -qx "$CADDY_KEY_FPR" <<<"$fpr" ||
    die "La clé de signature de Caddy n'est pas celle attendue : installation arrêtée."
  gpg --homedir "$tmp" --batch --dearmor <"$tmp/key.asc" >"$key"
  chmod 644 "$key"
  rm -rf "$tmp"
  echo "deb [signed-by=$key] https://dl.cloudsmith.io/public/caddy/stable/deb/debian any-version main" >/etc/apt/sources.list.d/caddy-stable.list
  apt-get update -qq
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq caddy >/dev/null
  ok "Caddy $(caddy version | cut -d' ' -f1) installé (dépôt officiel, signature vérifiée)"
}

# Pare-feu de la machine. Celui de l'hébergeur (règles réseau du projet) se règle dans sa console : voir le README.
open_ports() {
  if command -v ufw >/dev/null && [[ $(ufw status 2>/dev/null || true) == *"Status: active"* ]]; then
    ufw allow 80/tcp >/dev/null
    ufw allow 443/tcp >/dev/null
    ok "Ports 80 et 443 ouverts dans ufw"
  fi
  # Images Ubuntu d'Oracle Cloud : iptables refuse tout sauf SSH. On ouvre 80 et 443 juste avant la règle de refus.
  if command -v iptables >/dev/null && [[ $(iptables -S INPUT 2>/dev/null || true) == *"-j REJECT"* ]]; then
    local p n
    for p in 80 443; do
      iptables -C INPUT -p tcp --dport "$p" -m state --state NEW -j ACCEPT 2>/dev/null && continue
      n=$(iptables -L INPUT --line-numbers -n | awk '$2 == "REJECT" {print $1; exit}')
      iptables -I INPUT "$n" -p tcp --dport "$p" -m state --state NEW -j ACCEPT
    done
    if command -v netfilter-persistent >/dev/null; then netfilter-persistent save >/dev/null 2>&1 || true; fi
    ok "Ports 80 et 443 ouverts dans iptables"
  fi
}

setup_https() {
  if [ "${BRICKOPS_HTTPS:-1}" = 0 ]; then
    env_write PUBLIC_URL ""
    DOMAIN=""
    warn "Sans adresse publique : signalements, /servers, /errors et plugin Studio restent éteints."
    return
  fi
  local current ip
  current=$(env_get PUBLIC_URL)
  current=${current#https://}
  if [ -n "${BRICKOPS_DOMAIN:-}" ]; then
    DOMAIN=$BRICKOPS_DOMAIN
  elif [ -n "$current" ] && [[ $current != *.sslip.io ]]; then
    DOMAIN=$current
  else
    # <ip>.sslip.io pointe vers l'ip elle-même : une adresse gratuite, sans acheter de nom de domaine.
    # Recalculée à chaque mise à jour, au cas où l'ip de la machine aurait changé.
    ip=$(public_ip) || true
    [ -n "$ip" ] || die "Adresse IP publique introuvable. Relancez avec BRICKOPS_DOMAIN=votre.domaine, ou BRICKOPS_HTTPS=0."
    DOMAIN="${ip//./-}.sslip.io"
  fi
  install_caddy
  local file=/etc/caddy/Caddyfile
  if [ -f "$file" ] && ! grep -q 'Brickops' "$file" && [ ! -f "$file.before-brickops" ]; then cp "$file" "$file.before-brickops"; fi
  cat >"$file" <<EOF
# Brickops : adresse HTTPS publique du bot, certificat automatique. Écrit par bot/deploy/install.sh.
$DOMAIN {
	request_body {
		max_size 64KB
	}
	reverse_proxy 127.0.0.1:$PORT
}
EOF
  caddy validate --config "$file" --adapter caddyfile >/dev/null 2>&1 || die "Configuration de Caddy refusée (caddy validate --config $file)."
  open_ports
  systemctl enable -q caddy
  systemctl reload-or-restart caddy
  env_write PUBLIC_URL "https://$DOMAIN"
  ok "Adresse publique : https://$DOMAIN"
}

write_service() {
  cat >"$UNIT" <<EOF
# Brickops : écrit par bot/deploy/install.sh (relancez le script plutôt que de modifier ce fichier).
[Unit]
Description=Brickops Discord bot
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=brickops
Group=brickops
WorkingDirectory=$BOT
EnvironmentFile=$ENV_FILE
EnvironmentFile=-$EXT_ENV
Environment=NODE_ENV=production
Environment=DATA_DIR=$DATA
Environment=HTTP_HOST=127.0.0.1
Environment=HTTP_PORT=$PORT
Environment=API_PORT=8081
ExecStart=$(command -v node) --import tsx src/index.ts
Restart=always
RestartSec=5
TimeoutStopSec=15

# Données (clés chiffrées, réglages des serveurs) : seul dossier où le bot peut écrire.
StateDirectory=brickops
StateDirectoryMode=0700

# Le bot n'a besoin de rien d'autre : le reste de la machine lui est fermé.
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectKernelLogs=true
ProtectControlGroups=true
ProtectClock=true
ProtectHostname=true
RestrictSUIDSGID=true
RestrictRealtime=true
RestrictNamespaces=true
LockPersonality=true
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX AF_NETLINK
CapabilityBoundingSet=
UMask=0077

[Install]
WantedBy=multi-user.target
EOF
  install -m 755 "$BOT/deploy/brickops" /usr/local/bin/brickops
  # Sauvegarde chaque jour (données du bot et dossiers des scripts), 14 gardées dans /var/backups/brickops.
  cat >/etc/systemd/system/brickops-backup.service <<UNIT
[Unit]
Description=Brickops backup

[Service]
Type=oneshot
ExecStart=/usr/local/bin/brickops backup --quiet
UNIT
  cat >/etc/systemd/system/brickops-backup.timer <<UNIT
[Unit]
Description=Brickops daily backup

[Timer]
OnCalendar=daily
RandomizedDelaySec=1h
Persistent=true

[Install]
WantedBy=timers.target
UNIT
  systemctl daemon-reload
  systemctl enable -q brickops
  systemctl enable -q --now brickops-backup.timer
  # Les scripts reprennent la clé et la nouvelle version du SDK.
  local u
  for u in /etc/systemd/system/brickops-script-*.service; do
    if [ -e "$u" ]; then systemctl try-restart "$(basename "$u")"; fi
  done
}

# Ligne « Connecté : … » du journal depuis le démarrage (vide tant que le bot n'est pas connecté).
connected_line() { journalctl -u brickops --since "$1" --no-pager -o cat 2>/dev/null | grep '^Connecté' | tail -n 1 || true; }

start_and_check() {
  local since i line=""
  since=$(date '+%Y-%m-%d %H:%M:%S')
  systemctl restart brickops
  for i in $(seq 1 45); do
    line=$(connected_line "$since")
    [ -n "$line" ] && break
    systemctl is-failed -q brickops && break
    sleep 1
  done
  if [ -z "$line" ]; then
    journalctl -u brickops --since "$since" --no-pager -o cat 2>/dev/null | tail -n 25 >&2 || true
    die "Le bot n'a pas réussi à se connecter à Discord (journal ci-dessus ; brickops logs pour la suite)."
  fi
  ok "$line"
  [ -n "${DOMAIN:-}" ] || return 0
  # Le premier certificat prend quelques secondes ; on attend jusqu'à une minute.
  for i in $(seq 1 12); do
    if curl -fsS --max-time 5 "https://$DOMAIN/health" >/dev/null 2>&1; then
      ok "https://$DOMAIN répond en HTTPS"
      return 0
    fi
    sleep 5
  done
  warn "https://$DOMAIN ne répond pas encore. Ouvrez les ports 80 et 443 dans la console de l'hébergeur (voir le README) :"
  warn "Caddy obtiendra le certificat tout seul dès qu'ils seront ouverts. /status dans Discord le confirmera."
}

main() {
  REPLACE_TOKEN=0
  [ "${1:-}" = --token ] && REPLACE_TOKEN=1
  preflight
  if [ "${BRICKOPS_STAGE:-}" != 2 ]; then
    say "Préparation"
    packages
    fetch_code
    # La suite s'exécute depuis la version du script qui vient d'être récupérée, celle qui va avec ce code.
    export BRICKOPS_STAGE=2 BRICKOPS_BRANCH="$BRANCH"
    exec bash "$BOT/deploy/install.sh" "$@"
  fi
  say "Installation"
  swap
  install_node
  install_app
  say "Token Discord"
  setup_token
  say "Adresse publique"
  setup_https
  say "Démarrage"
  setup_ext_key
  write_service
  start_and_check
  printf '\n\033[1;32mBrickops est en ligne.\033[0m Il redémarre tout seul avec la machine et en cas de panne.\n'
  printf 'Dans Discord : /setup. Sur ce serveur : brickops (status, logs, update…), et brickops scripts pour vos programmes.\n\n'
}

# Tout le script est lu avant de commencer : un téléchargement coupé ou une mise à jour en cours ne l'exécutent pas à moitié.
main "$@"
