# Deploy Algo Debugger to the AWS server

The web version is a static site. One Docker image holds the built pages and an nginx that serves them.
There is no backend, database or env file. In the browser, each visitor's progress is kept in localStorage
(see `src/debugger/userData.ts`).

Inside the container nginx listens on port 80.
On the server, Docker maps it to local port **3110**. The server's nginx forwards the domain to that port.

| Item | Value |
| --- | --- |
| Docker image | `esheleyni/algo-debugger` |
| Container name | `algo-debugger` |
| Host port | `127.0.0.1:3110` → container `80` |
| Domain | `algo-debugger.esheleyni.com` |
| Nginx file | `/etc/nginx/sites-enabled/algo-debugger.conf` |

Other apps on the server use 3040 (Roza) and 3100 (Northern Front).
The port is bound to `127.0.0.1`, so only nginx can reach it.

## 0. Before you start

**DNS.** Add an `A` record for `algo-debugger.esheleyni.com` that points to `51.84.165.110`.
Certbot fails until this record works. Check it with `nslookup algo-debugger.esheleyni.com`.

## 1. Local: build and push the image

Run from the repo root (`C:\dev\algo-debugger`):

```powershell
npm.cmd run docker:publish
```

Uncommitted changes go into the image too. The build runs `npm run check`, so a problem file with an error stops it.

Use `npm.cmd`, not `npm`, if PowerShell says running scripts is disabled.

## 2. Server: connect

From `Documents\AWS`:

```powershell
ssh -i "esheleyni_aws_server.pem" ubuntu@ec2-51-84-165-110.il-central-1.compute.amazonaws.com
```

## 3. Server: run the container

```bash
sudo docker pull esheleyni/algo-debugger:latest
sudo docker run --name algo-debugger -d --restart unless-stopped -p 127.0.0.1:3110:80 esheleyni/algo-debugger:latest
curl -I http://127.0.0.1:3110
```

You should see `HTTP/1.1 200 OK`.

## 4. Server: add the nginx config

```bash
sudo nano /etc/nginx/sites-enabled/algo-debugger.conf
```

Paste this:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name algo-debugger.esheleyni.com;

    location / {
        proxy_pass http://127.0.0.1:3110;
        proxy_http_version 1.1;

        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Test the config, then reload:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` checks every site. If it shows an error, fix it before you reload.

## 5. Server: add HTTPS

```bash
sudo certbot --nginx -d algo-debugger.esheleyni.com
sudo nginx -t && sudo systemctl reload nginx
```

Certbot adds a `listen 443 ssl` block and a redirect from HTTP to HTTPS to `algo-debugger.conf`.

Open `https://algo-debugger.esheleyni.com` to check it.

## Updating the app later

Run these from the repo root on your PC:

| Command | What it does |
| --- | --- |
| `npm.cmd run deploy` | Builds and pushes the Docker image, then redeploys AWS. |
| `npm.cmd run deploy:restart` | Only redeploys AWS with the latest image already on Docker Hub. |
| `npm.cmd run docker:publish` | Only builds and pushes the Docker image. |

The redeploy step connects over SSH with `Documents\AWS\esheleyni_aws_server.pem`.
It sends [scripts/deploy/server-redeploy.sh](../scripts/deploy/server-redeploy.sh) to the server and runs it as root.
The script pulls the new image, swaps the container, and checks that the site answers.
If the new container doesn't answer within about a minute, it puts the old container back.

If SSH times out, your home IP probably changed. Update the port 22 rule in the server's security group.

Nginx and certbot need no changes on updates.
