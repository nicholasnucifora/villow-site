export const returnCopy = {
  published: 'Your contribution is confirmed, and the details you chose to share are now public. Thank you for helping Villow grow.',
  review: 'Your contribution is confirmed — thank you for helping Villow grow. Your message is waiting for a quick review before it appears. We appreciate your support.',
  hidden: 'Your contribution is confirmed — thank you for helping Villow grow. Your message isn’t currently shown publicly, and your supporter benefits stay with you.',
  private: 'Your contribution is confirmed — thank you for helping Villow grow. Your details will stay private.',
};

export function mountCheckoutReturn(root, { payment, token, request, reloadFeed }) {
  const get = selector => root.querySelector(selector);
  const notice = get('[data-checkout-return]'), title = get('[data-checkout-return-title]'), copy = get('[data-checkout-return-copy]');
  const retry = get('[data-checkout-return-retry]');
  let active = false, tries = 0, timer;
  if (payment === 'returned' || payment === 'cancelled') {
    notice.hidden = false;
    title.textContent = payment === 'returned' ? 'Thanks for supporting Villow.' : 'Checkout closed.';
    copy.textContent = payment === 'returned' ? (token ? 'Confirming your contribution…' : 'You can check your Stripe receipt for payment details.') : 'You can try again whenever you like.';
  }
  async function check() {
    if (active || !token) return;
    clearTimeout(timer); active = true; retry.hidden = true; tries++;
    try {
      const result = await request('checkout-status', { token });
      if (result.payment === 'paid' && Object.hasOwn(returnCopy, result.sharing)) {
        copy.textContent = returnCopy[result.sharing];
        if (result.sharing === 'published') await reloadFeed();
      } else if (result.payment === 'processing' && tries < 6) {
        copy.textContent = 'Your payment is still being confirmed. This page will check again shortly. Thank you for your support.';
        timer = setTimeout(check, Math.min(tries * 2000, 8000));
      } else {
        copy.textContent = 'Your confirmation isn’t ready yet. Please check again in a little while. There’s no need to make another payment.';
        retry.hidden = false;
      }
    } catch (error) {
      copy.textContent = error.status === 400
        ? 'This confirmation link has expired. You can still check your Stripe receipt.'
        : 'We couldn’t check your confirmation just now. Please try again. There’s no need to make another payment.';
      retry.hidden = error.status === 400;
    } finally { active = false; }
  }
  retry.addEventListener('click', () => { tries = 0; void check(); });
  window.addEventListener('pagehide', () => clearTimeout(timer));
  return { unavailable() {
    if (payment !== 'returned' || !token) return;
    copy.textContent = 'We couldn’t check your confirmation just now. Please try again. There’s no need to make another payment.';
    retry.hidden = false;
  }, start() {
    if (payment === 'returned' && token) void check();
  } };
}
