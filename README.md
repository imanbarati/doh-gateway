# DNS-over-HTTPS Gateway

Two deployment options are provided:

- **Cloudflare Worker (automated deployment):** a stateless RFC 8484 DoH relay using an HTTPS DNS upstream. This runs on Cloudflare's edge and does not directly use the three UDP resolver IPs below.
- **dnsdist self-hosted:** the original gateway configuration using the listed DNS resolvers.

## Cloudflare Workers deploy

1. Create a Cloudflare API token with Workers Scripts edit permission (scope it to the account).
2. In GitHub repository settings, add Actions secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. Push to `main` or manually run the Deploy Cloudflare Worker workflow in Actions.
4. Cloudflare's default Worker hostname will be `https://doh-gateway.<your-subdomain>.workers.dev/dns-query`. Replace the account subdomain with your actual Workers subdomain.

The Worker accepts RFC 8484 DNS requests using POST (`application/dns-message`) and GET (`?dns=` base64url encoding). Its HTTPS upstream defaults to `https://cloudflare-dns.com/dns-query`. The upstream may be changed in `wrangler.toml`.

## Test

Once deployed, replace the URL below with your Worker URL:

```sh
curl -sS -H 'accept: application/dns-message' \
  'https://YOUR-WORKER.workers.dev/dns-query?dns=AAABAAABAAAAAAAAB2V4YW1wbGUDY29tAAABAAE'
```

This simple curl example sends a DNS wire-format query and expects an RFC 8484 binary response. For reliable tests, use a DoH client or DNS query tool that supports RFC 8484.

## Iran censorship testing

A successful deployment and DNS response from an external test location does **not** demonstrate that the endpoint is reachable or effective on Iranian networks. Testing should be done from multiple Iranian ISPs and mobile/fixed networks, comparing:
- HTTPS reachability to the Worker hostname
- DNS query success and response consistency
- HTTPS/TLS failures, timeouts, or filtering behavior

Do not treat this as a guarantee of censorship circumvention; network filtering and Cloudflare reachability vary over time and by ISP.

## Original upstream resolver IPs

The dnsdist configuration uses:

- 185.55.224.24
- 185.55.226.26
- 185.55.225.25

Cloudflare Workers do not provide general-purpose outbound UDP sockets for forwarding conventional DNS packets directly to these IPs. The Worker relay therefore uses an HTTPS DoH upstream instead.

## Self-hosted dnsdist

Use the existing `docker-compose.yml` and `dnsdist/dnsdist.conf` files, TLS certificates, and deployment instructions.

