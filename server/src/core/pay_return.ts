// Where a payment platform sends the customer back: /order/<order id>, an ordinary address without 「#」. Some platforms refuse one with a
// fragment (PerPay: invalid_return_url), and what a platform adds after 「?」 would land inside the fragment. The app itself opens orders at
// #/order/<id>, so the server passes the customer on. It must be a redirect: the app's files are asked for relative to the address, so the
// app opened at /order/<id> would be a blank page.

/** the order page as a payment platform gets it (return_url, success_url, quit_url…) */
export const orderReturnUrl = (site: string, orderId: string): string => `${site.replace(/\/+$/, "")}/order/${encodeURIComponent(orderId)}`;

/**
 * GET /order/<id> → the app's own order page, or null for any other path. What the platform added (?trade_status=…&sign=…) is dropped: an
 * address the customer opens proves nothing, the order is paid by the platform's own notice and our question back to it.
 */
export function orderReturnTarget(pathname: string): string | null {
  const id = /^\/order\/([A-Za-z0-9-]{1,80})\/?$/.exec(pathname)?.[1];
  return id ? `/#/order/${id}` : null;
}
