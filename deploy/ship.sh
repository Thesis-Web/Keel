#!/usr/bin/env bash
# The CD of Keel, in two steps. Keel goes live as the ExNulla site does: a
# folder for each release on the droplet, named by its full commit, and one
# link, current, that says which release is live.
#
#   deploy/ship.sh release
#     Run in the repo at a commit on main with nothing uncommitted: builds that
#     commit and copies what the web app needs to run (package.json, dist/app/,
#     dist/commit, the page, app/page/index.html, and the starting flow,
#     app/typical.json) into /home/deploy/keel/releases/<full commit>/. Its last
#     line is cd passed or cd failed. It repoints nothing.
#
#   deploy/ship.sh pin <full commit>
#     Notes the release that was live in the link /home/deploy/keel/previous and
#     repoints /home/deploy/keel/current to the release folder of that commit in
#     one act: a rename over the link. Then it restarts keel.service, so that
#     the release current points at is the one that runs. It refuses a commit
#     with no release folder.
#
# The droplet is reached as $DEPLOY_USER@$DEPLOY_HOST over ssh, with the keys
# of whoever runs it: no cred and no host are in the repo. A release that is
# there is never changed or removed.
set -uo pipefail

need=""
[ -n "${DEPLOY_HOST:-}" ] || need="$need DEPLOY_HOST"
[ -n "${DEPLOY_USER:-}" ] || need="$need DEPLOY_USER"

# Run on the droplet by bash, with the full commit as $1. The release comes in
# as a tar on stdin, into a folder of its own that is renamed to its name only
# when it is whole.
put='set -e
r=/home/deploy/keel/releases
mkdir -p "$r"
if [ -e "$r/$1" ]; then
  echo "$r/$1/ is there already: refused, it is left as it is"
  exit 1
fi
t="$r/.$1.$$"
mkdir "$t"
trap "rm -rf \"$t\"" EXIT
tar -xf - -C "$t"
mv -T "$t" "$r/$1"
echo "copied into $r/$1/"'

# Run on the droplet by bash, with the full commit as $1.
point='set -e
k=/home/deploy/keel
if [ ! -d "$k/releases/$1" ]; then
  echo "$k/releases/$1/ is not there: refused"
  exit 1
fi
live=$(readlink "$k/current" || true)
if [ "$live" = "$k/releases/$1" ]; then
  echo "current is $live already: nothing repointed"
  exit 0
fi
if [ -n "$live" ]; then
  ln -sfn "$live" "$k/previous.new"
  mv -T "$k/previous.new" "$k/previous"
  echo "previous -> $live"
fi
ln -sfn "$k/releases/$1" "$k/current.new"
mv -T "$k/current.new" "$k/current"
echo "current -> $k/releases/$1"
if ! sudo -n systemctl restart keel.service; then
  echo "current is repointed, but the restart of keel.service failed"
  exit 1
fi
echo "restarted keel.service"'

droplet() {
  ssh -o BatchMode=yes "$DEPLOY_USER@$DEPLOY_HOST" "bash -c '$1' ship $2"
}

fail() {
  echo "$1"
  echo "cd failed"
  exit 1
}

release() {
  [ -z "$need" ] || fail "the droplet is reached by DEPLOY_HOST and DEPLOY_USER; not set:$need"
  root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel) && cd "$root" ||
    fail "deploy/ship.sh is not in a git repo"
  commit=$(git rev-parse HEAD) || fail "the repo has no commit"
  git merge-base --is-ancestor "$commit" refs/heads/main ||
    fail "$commit is not on main: refused"
  open=$(git status --porcelain --untracked-files=all) || fail "git status failed"
  [ -z "$open" ] || fail "uncommitted: refused
$open"
  echo "release of $commit, on main, nothing uncommitted"

  rm -rf dist
  npm run build 2>&1 || fail "the build of $commit failed"
  echo "built $commit"

  echo "copying package.json dist/app/ dist/commit app/page/index.html app/typical.json to $DEPLOY_USER@$DEPLOY_HOST:/home/deploy/keel/releases/$commit/"
  tar -cf - package.json dist/app dist/commit app/page/index.html app/typical.json | droplet "$put" "$commit" ||
    fail "the copy to the droplet failed"
  echo "cd passed"
}

pin() {
  [ -z "$need" ] || { echo "the droplet is reached by DEPLOY_HOST and DEPLOY_USER; not set:$need"; exit 1; }
  [[ "${1:-}" =~ ^([0-9a-f]{40}|[0-9a-f]{64})$ ]] ||
    { echo "pin takes the full commit of a release: deploy/ship.sh pin <full commit>"; exit 1; }
  echo "pin of $1 on $DEPLOY_USER@$DEPLOY_HOST"
  droplet "$point" "$1" </dev/null || exit 1
}

case "${1:-}" in
  release) release ;;
  pin) pin "${2:-}" ;;
  *)
    echo "deploy/ship.sh release | deploy/ship.sh pin <full commit>"
    exit 1
    ;;
esac
