/** The company's website as an absolute URL; the CMS stores most without a scheme. */
export function websiteUrl(website: string) {
  return /^https?:\/\//.test(website) ? website : `https://${website}`;
}
