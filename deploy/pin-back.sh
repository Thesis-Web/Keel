#!/usr/bin/env bash
# The pin back of Keel, for when a version of Keel that went live is bad.
#
#   deploy/pin-back.sh
#     Repoints /home/deploy/keel/current, in one act (a rename over the link),
#     to the release that the link /home/deploy/keel/previous names, then
#     restarts keel.service, so that the release current points at is the one
#     that runs. It refuses when previous names no release folder.
#
# The droplet is reached as deploy/ship.sh reaches it: as $DEPLOY_USER@$DEPLOY_HOST
# over ssh, with the keys of whoever runs it, so no cred and no host are in the
# repo. It changes and removes no release, and leaves previous as it is.
set -uo pipefail

need=""
[ -n "${DEPLOY_HOST:-}" ] || need="$need DEPLOY_HOST"
[ -n "${DEPLOY_USER:-}" ] || need="$need DEPLOY_USER"
[ -z "$need" ] || {
  echo "the droplet is reached by DEPLOY_HOST and DEPLOY_USER; not set:$need"
  exit 1
}

# Run on the droplet by bash.
back='set -e
k=/home/deploy/keel
prev=$(readlink "$k/previous" || true)
if [ -z "$prev" ] || [ "$(dirname "$prev")" != "$k/releases" ] || [ ! -d "$prev" ]; then
  echo "$k/previous names no release folder of $k/releases/: refused, nothing repointed"
  exit 1
fi
live=$(readlink "$k/current" || true)
if [ "$live" = "$prev" ]; then
  echo "current is $prev already: nothing repointed"
  exit 0
fi
ln -sfn "$prev" "$k/current.new"
mv -T "$k/current.new" "$k/current"
echo "current -> $prev (it was $live)"
if ! sudo -n systemctl restart keel.service; then
  echo "current is pinned back, but the restart of keel.service failed"
  exit 1
fi
echo "restarted keel.service"'

echo "pin back on $DEPLOY_USER@$DEPLOY_HOST"
ssh -o BatchMode=yes "$DEPLOY_USER@$DEPLOY_HOST" "bash -c '$back' pin-back" </dev/null
