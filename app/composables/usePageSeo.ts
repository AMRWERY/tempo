/**
 * Per-page SEO. Title is wrapped by the site-wide titleTemplate (see app.vue).
 * Pages behind sign-in pass `index: false` so they are never indexed.
 */
export function usePageSeo(opts: { title: MaybeRefOrGetter<string>; description?: MaybeRefOrGetter<string>; index?: boolean }) {
  const { t } = useI18n();
  const description = () => toValue(opts.description) ?? t("app.description");
  useSeoMeta({
    title: () => toValue(opts.title),
    ogTitle: () => toValue(opts.title),
    twitterTitle: () => toValue(opts.title),
    description,
    ogDescription: description,
    twitterDescription: description,
    robots: opts.index === false ? "noindex, nofollow" : "index, follow",
  });
}
