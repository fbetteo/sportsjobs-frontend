import type { Metadata } from 'next';
import JobLandingContent from '@/components/JobLandingContent';
import { fetchJobsServer } from '@/lib/fetchJobsServer';
import {
  filterLandingPageJobs,
  jobLandingPages,
  type JobLandingPageConfig,
  type LandingPageJob,
} from '@/lib/jobLandingPages';
import { getLandingPageStats } from '@/lib/landingPageStats';

const SITE_URL = 'https://www.sportsjobs.online';
const VISIBLE_JOBS = 10;

async function fetchMatchingJobs(config: JobLandingPageConfig) {
  // Stats need about two months of jobs; other pages only need enough to fill the visible list.
  const limit = config.showMarketStats ? 1200 : config.matchAny ? 250 : 100;
  const jobs = await fetchJobsServer(limit, JSON.stringify(config.filters ?? {})) as LandingPageJob[];
  return filterLandingPageJobs(config, jobs);
}

// Metadata for pages with showMarketStats: real numbers in the search result, plain text without them.
export async function getJobLandingStatsMetadata(slug: string): Promise<Metadata> {
  const config = jobLandingPages[slug];
  const { addedLast30Days, startingPay } = getLandingPageStats(await fetchMatchingJobs(config));

  return getJobLandingMetadata(slug, {
    title: startingPay ? `${config.title} (${startingPay})` : config.title,
    description: [
      addedLast30Days > 0 && `${addedLast30Days} added in the last 30 days.`,
      startingPay && `US roles that list pay typically start at ${startingPay}.`,
      config.description,
    ].filter(Boolean).join(' '),
  });
}

export function getJobLandingMetadata(
  slug: string,
  overrides: { title?: string; description?: string } = {}
): Metadata {
  const config = { ...jobLandingPages[slug], ...overrides };

  return {
    title: `${config.title} | SportsJobs Online`,
    description: config.description,
    keywords: config.keywords.join(', '),
    alternates: { canonical: `${SITE_URL}/${config.slug}` },
    openGraph: {
      title: config.title,
      description: config.description,
      url: `${SITE_URL}/${config.slug}`,
      siteName: 'SportsJobs Online',
      type: 'website',
      images: [{
        url: `${SITE_URL}/opengraph-img.png`,
        width: 1200,
        height: 630,
        alt: `${config.shortTitle} on SportsJobs Online`,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title: config.title,
      description: config.description,
      images: [`${SITE_URL}/opengraph-img.png`],
    },
  };
}

function buildStructuredData(config: JobLandingPageConfig) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: config.title,
      description: config.description,
      url: `${SITE_URL}/${config.slug}`,
      isPartOf: {
        '@type': 'WebSite',
        name: 'SportsJobs Online',
        url: SITE_URL,
      },
      about: config.keywords,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export default async function JobLandingPage({ slug }: { slug: string }) {
  const config = jobLandingPages[slug];
  const matchingJobs = await fetchMatchingJobs(config);
  const stats = config.showMarketStats ? getLandingPageStats(matchingJobs) : undefined;
  const lastChecked = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
  const structuredData = buildStructuredData(config);

  return (
    <main>
      <JobLandingContent
        config={config}
        jobs={matchingJobs.slice(0, VISIBLE_JOBS)}
        lastChecked={lastChecked}
        stats={stats}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </main>
  );
}
