#!/usr/bin/env bash
# Runs on the AWS server as root. release-local.ps1 sends this file over SSH on every deploy,
# so the server needs no setup beyond the nginx config (docs/deploy-aws.md).
# Pulls the latest image, swaps the container, checks that it answers, and rolls back if not.
set -Eeuo pipefail
export PATH=/usr/sbin:/usr/bin:/sbin:/bin

name="algo-debugger"
image="esheleyni/algo-debugger:latest"
port="3110"
backup="$name-previous"

if [[ "$EUID" -ne 0 ]]; then
  echo "Run this script as root." >&2
  exit 1
fi
for tool in docker curl flock; do
  command -v "$tool" >/dev/null || { echo "Missing required tool: $tool" >&2; exit 1; }
done

exec 9>/run/lock/$name-deploy.lock
flock -n 9 || { echo "Another $name deployment is already running." >&2; exit 1; }

if docker container inspect "$backup" >/dev/null 2>&1; then
  echo "$backup already exists. Inspect the interrupted deployment before trying again." >&2
  exit 1
fi
has_old=0
docker container inspect "$name" >/dev/null 2>&1 && has_old=1

# Download first. A failed pull leaves the current site running.
docker pull "$image"
# Run the image just pulled, even if something changes the latest tag meanwhile.
image_id="$(docker image inspect --format '{{.Id}}' "$image")"
echo "Deploying $image ($image_id)"

old_stopped=0
old_renamed=0
rollback() {
  trap - ERR INT TERM
  set +e
  echo "Deployment failed. Restoring the previous container." >&2
  echo "--- Logs of the failed container ---" >&2
  docker logs --tail 40 "$name" >&2
  if [[ "$old_renamed" -eq 1 ]]; then
    docker rm -f "$name" >/dev/null 2>&1
    if docker rename "$backup" "$name" && docker start "$name"; then
      echo "Previous container restored." >&2
    else
      echo "Automatic rollback failed. Inspect $name and $backup on the server." >&2
    fi
  elif [[ "$old_stopped" -eq 1 ]]; then
    docker start "$name" || echo "Could not restart the previous container." >&2
  fi
  exit 1
}
trap rollback ERR INT TERM

if [[ "$has_old" -eq 1 ]]; then
  docker stop --time 30 "$name"
  old_stopped=1
  docker rename "$name" "$backup"
  old_renamed=1
fi

# nginx proxies to localhost:3110. Keep the port private to this host.
docker run --name "$name" -d --restart unless-stopped \
  -p "127.0.0.1:$port:80" \
  "$image_id"

# Check that nginx in the container answers before removing the old container.
ready=0
for ((attempt=1; attempt<=30; attempt++)); do
  if [[ "$(docker container inspect --format '{{.State.Running}}' "$name")" != "true" ]]; then
    break
  fi
  if curl --fail --silent --show-error --max-time 3 \
      "http://127.0.0.1:$port/" --output /dev/null 2>/dev/null; then
    ready=1
    break
  fi
  sleep 2
done

if [[ "$ready" -ne 1 ]]; then
  echo "The new container did not answer on port $port." >&2
  rollback
fi

trap - ERR INT TERM
# Remove the old container only after the new one answers.
if [[ "$old_renamed" -eq 1 ]]; then docker rm "$backup"; fi
# Free disk space taken by old image versions.
docker image prune -f >/dev/null || true
echo "Algo Debugger deployment succeeded: $image_id"
