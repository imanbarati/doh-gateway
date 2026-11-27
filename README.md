# DNS-over-HTTPS Gateway

A dnsdist-based DoH front end forwarding requests to these DNS resolvers:

- 185.55.224.24
- 185.55.226.26
- 185.55.225.25

## Endpoint

After deploying with a domain and TLS certificate, use:

`https://YOUR_DOMAIN/dns-query`

## Deploy

1. Set a DNS A record for your domain to your server's public IP.
2. Obtain a valid TLS certificate for that domain.
3. Put certificate and key at `certs/fullchain.pem` and `certs/privkey.pem`.
4. Replace `YOUR_DOMAIN` in the config if needed.
5. Run `docker compose up -d`.

Open TCP port 443. Do not expose an unauthenticated management interface. Consider abuse controls before making a public resolver.

## Client configuration

Use `https://YOUR_DOMAIN/dns-query` as the DNS-over-HTTPS endpoint.

## Test

Use a DoH-capable client, or curl with an RFC 8484 DNS message and the appropriate content type. See RFC 8484.

## Upstream servers

dnsdist forwards to the configured upstreams and can balance/monitor them. Verify upstream availability from the host before deployment.
