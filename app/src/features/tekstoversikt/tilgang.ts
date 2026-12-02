export const kanViseTekstoversikt = (hostname: string): boolean =>
  ["localhost", "127.0.0.1", "[::1]", "::1"].includes(hostname) ||
  hostname.endsWith(".dev.nav.no");
