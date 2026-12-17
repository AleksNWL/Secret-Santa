export function productLink(raw?: string | null) {
  if (!raw) return null;
  try {
    const link = new URL(raw);
    return ['https:', 'http:'].includes(link.protocol) &&
      !link.username &&
      !link.password
      ? link
      : null;
  } catch {
    return null;
  }
}

// Only load public product photos. Never request the submitted page or pass its query string to a third party.
function directPhoto(link: URL | null) {
  if (!link || link.protocol !== 'https:' || link.port) return null;
  const ozon =
    /^ir-[1-9]\.ozone\.ru$/.test(link.hostname) &&
    /^\/s3\/[\w/-]+\.((jpe?g)|webp|png)$/i.test(link.pathname);
  const wb =
    /^basket-\d{2}\.wbbasket\.ru$/.test(link.hostname) &&
    /^\/vol\d+\/part\d+\/\d+\/images\/[\w]+\/\d+\.(webp|jpg)$/.test(
      link.pathname,
    );
  return ozon || wb ? link.origin + link.pathname : null;
}

// Best effort only: WB can change CDN allocation. No probing alternative hosts.
function wildberriesPhoto(link: URL) {
  if (!/(^|\.)wildberries\.ru$/.test(link.hostname)) return null;
  const id = link.pathname.match(
    /^\/catalog\/(\d{4,10})\/detail\.aspx\/?$/i,
  )?.[1];
  if (!id) return null;
  const vol = Math.floor(Number(id) / 100000);
  const limits = [
    143, 287, 431, 719, 1007, 1061, 1115, 1169, 1313, 1601, 1655, 1919, 2045,
    2189, 2405, 2621, 2837, 3053, 3269, 3485, 3701, 3917, 4133, 4349, 4565,
    4877, 5189, 5501, 5813, 6125,
  ];
  const bucket = limits.findIndex((max) => vol <= max) + 1;
  if (!bucket) return null;
  return `https://basket-${String(bucket).padStart(2, '0')}.wbbasket.ru/vol${vol}/part${Math.floor(Number(id) / 1000)}/${id}/images/big/1.webp`;
}

export function preview(url: string | null, comment: string | null) {
  const link = productLink(url);
  const host = link?.hostname.replace(/^www\./, '') ?? '';
  const store = /(^|\.)(wildberries\.ru|wb\.ru|wbbasket\.ru)$/.test(host)
    ? 'Wildberries'
    : /(^|\.)(ozon\.ru|ozon\.onelink\.me|ozone\.ru)$/.test(host)
      ? 'Ozon'
      : host;
  const manual = directPhoto(productLink(comment));
  const photo = manual ?? directPhoto(link) ?? (link && wildberriesPhoto(link));
  return { link, store, photo, comment: manual ? null : comment };
}
