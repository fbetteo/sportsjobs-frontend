import JobLandingPage, { getJobLandingStatsMetadata } from '@/components/JobLandingPage';

export const revalidate = 3600;
export const generateMetadata = () => getJobLandingStatsMetadata('remote-sports-jobs');

export default function Page() {
  return <JobLandingPage slug="remote-sports-jobs" />;
}
