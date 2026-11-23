// A tenant's public origin, for canonical URLs, Open Graph, sitemap and robots. Picks the first
// non-loopback domain (dev hosts never belong in crawlable URLs) and returns it as an https origin.
export function publicOrigin(domains: string[]): string | undefined {
  const domain = domains.find((d) => !/^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(d));
  return domain ? `https://${domain}` : undefined;
}
