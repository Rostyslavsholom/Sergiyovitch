export type EventName = 'article_view' | 'article_read_50' | 'article_read_90' | 'article_complete' | 'random_article_click' | 'category_click' | 'related_article_click' | 'article_saved' | 'search' | 'share_article' | 'support_cta_click' | 'outbound_base_click' | 'social_link_click' | 'rodovid_demo_open' | 'begin_checkout';
/** Browser-local hook only. No provider, network request, or payment-success event. */
export function track(name: EventName, detail: Record<string, unknown> = {}) {
  document.dispatchEvent(new CustomEvent('sz:event', { detail: { name, ...detail } }));
}
