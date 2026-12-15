import type { Metadata } from 'next';
import CompanyContent from '@/components/CompanyContent';
import { fetchJobsFeaturedServer, fetchJobsServer } from '@/lib/fetchJobsServer';
import { jobLandingPages } from '@/lib/jobLandingPages';

// Without force-static, a [slug] route with no generateStaticParams renders on every request.
export const dynamic = 'force-static';
export const revalidate = 3600;

const SITE_URL = 'https://www.sportsjobs.online';
const ANONYMOUS_JOB_LIMIT = 100;
const FEATURED_JOB_LIMIT = 7;
// Below this many openings the page also lists the company's sport, so searchers for
// "{company} careers" don't land on one stale job.
const THIN_COMPANY_JOB_COUNT = 3;
const SPORT_JOB_LIMIT = 10;

type Props = {
    params: { slug: string };
};

// sport_list values are "Baseball", "Hockey", "Football - NFL", "Football - Soccer", ...
const formatSport = (sport: string) => {
    const name = sport.replace(/^Football - /, '');
    return name === name.toUpperCase() ? name : name.toLowerCase();
};

// Only sport-wide landing pages: ones narrowed by seniority or keywords would mislabel the link.
const findSportLandingPage = (sport: string) =>
    Object.values(jobLandingPages).find((page) =>
        page.filters?.sport === sport && !page.filters.seniority && !page.matchAny);

async function getSportJobs(companyJobs: any[]) {
    const sport: string | undefined = companyJobs[0]?.sport_list;
    if (!sport || companyJobs.length >= THIN_COMPANY_JOB_COUNT) return null;
    const companyJobIds = new Set(companyJobs.map((job) => job.id));
    const jobs = await fetchJobsServer(SPORT_JOB_LIMIT + THIN_COMPANY_JOB_COUNT, JSON.stringify({ sport }));
    const otherJobs = jobs.filter((job: any) => !companyJobIds.has(job.id)).slice(0, SPORT_JOB_LIMIT);
    if (otherJobs.length === 0) return null;
    const landingPage = findSportLandingPage(sport);
    return {
        label: formatSport(sport),
        jobs: otherJobs,
        landingPage: landingPage ? { slug: landingPage.slug, title: landingPage.shortTitle } : null,
    };
}

async function getCompanyPage(slug: string) {
    const companyFilter = slug.replace(/-/g, ' ');
    const jobs = await fetchJobsServer(ANONYMOUS_JOB_LIMIT, JSON.stringify({ company: companyFilter }));
    const titleCasedSlug = companyFilter.replace(/\b\w/g, (char) => char.toUpperCase());
    // Job records carry the real spelling (e.g. "StatsBomb"); the slug is lowercase.
    const companyName: string = jobs[0]?.company || titleCasedSlug;
    const sportJobs = await getSportJobs(jobs);
    return { companyFilter, companyName, jobs, sportJobs };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { companyName, jobs, sportJobs } = await getCompanyPage(params.slug);
    const url = `${SITE_URL}/company/${params.slug.toLowerCase()}`;
    const title = `${companyName} Jobs, Careers & Internships`;
    const description = sportJobs
        ? `${companyName} has ${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'} on SportsJobs Online right now. See ${jobs.length === 1 ? 'it' : 'them'} alongside ${sportJobs.jobs.length} more recent ${sportJobs.label} jobs in analytics, data, operations, and business, updated daily.`
        : jobs.length > 0
            ? `Browse ${jobs.length} recent ${companyName} jobs and internships in analytics, data, engineering, operations, and marketing. Updated daily on SportsJobs Online.`
            : `Find ${companyName} jobs, careers, and internships in sports analytics, data, and technology. Get alerts when new ${companyName} roles open.`;

    return {
        title: `${title} | SportsJobs Online`,
        description,
        alternates: { canonical: url },
        openGraph: {
            title,
            description,
            url,
            siteName: 'SportsJobs Online',
            type: 'website',
            images: [{
                url: `${SITE_URL}/opengraph-img.png`,
                width: 1200,
                height: 630,
                alt: `${companyName} jobs on SportsJobs Online`,
            }],
        },
    };
}

export default async function CompanyPage({ params }: Props) {
    const [{ companyFilter, companyName, jobs, sportJobs }, featuredJobs] = await Promise.all([
        getCompanyPage(params.slug),
        fetchJobsFeaturedServer(FEATURED_JOB_LIMIT),
    ]);

    return (
        <main>
            <CompanyContent
                companyName={companyName}
                companyFilter={companyFilter}
                initialJobs={jobs}
                initialFeaturedJobs={featuredJobs}
                sportJobs={sportJobs}
            />
        </main>
    );
}
