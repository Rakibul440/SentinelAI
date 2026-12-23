import { Helmet } from 'react-helmet-async';
import { APP_NAME } from '../../lib/env';

export function Seo({
  title,
  description = 'Intelligent, explainable cyber defense for Linux infrastructure.',
  path = '',
  indexable = false,
}: {
  title: string;
  description?: string;
  path?: string;
  indexable?: boolean;
}) {
  const fullTitle = `${title} / ${APP_NAME}`;
  const canonical =
    typeof window !== 'undefined'
      ? `${window.location.origin}${path || window.location.pathname}`
      : undefined;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta
        name="robots"
        content={indexable ? 'index,follow,max-image-preview:large' : 'noindex,nofollow'}
      />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={APP_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta name="twitter:card" content="summary_large_image" />
      {canonical && <link rel="canonical" href={canonical} />}
    </Helmet>
  );
}
