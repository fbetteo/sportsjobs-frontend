import JobLandingPage, { getJobLandingStatsMetadata } from '@/components/JobLandingPage';

export const revalidate = 3600;
export const generateMetadata = () => getJobLandingStatsMetadata('sports-data-analyst-jobs');

export default function Page() {
  return <JobLandingPage slug="sports-data-analyst-jobs" />;
}
