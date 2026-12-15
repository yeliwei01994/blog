import { useEffect } from 'react';
import { LibraryJourney } from '../../features/library/LibraryJourney';
import { SITE } from '../../site/site-config';

export function HomePage() {
  useEffect(() => {
    document.title = SITE.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', SITE.description);
  }, []);

  return <LibraryJourney />;
}
