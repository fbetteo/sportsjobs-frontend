import { parseSalary } from '@/lib/jobSalary';
import type { LandingPageJob } from '@/lib/jobLandingPages';

export interface LandingPageStats {
  addedLast30Days: number;
  // Middle half of advertised US starting pay, e.g. "$75K to $140K". Null with too few salaries.
  startingPay: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_SALARIES = 15;
const US_COUNTRIES = ['united states', 'united states of america'];

function ageInDays(job: LandingPageJob, now: Date) {
  return (now.getTime() - new Date(job.start_date ?? '').getTime()) / DAY_MS;
}

// Job records keep one salary figure, the first in the posting, which is normally the bottom of
// the range. US jobs only: a bare "$" on a Canadian or Australian job would be read as USD.
function usStartingSalary(job: LandingPageJob) {
  if (!US_COUNTRIES.includes((job.country ?? '').toLowerCase())) return null;
  const salary = parseSalary(job.salary);
  return salary?.currency === 'USD' && salary.unitText === 'YEAR' ? salary.minValue : null;
}

function formatThousands(amount: number) {
  return `$${Math.round(amount / 5000) * 5}K`;
}

export function getLandingPageStats(jobs: LandingPageJob[], now = new Date()): LandingPageStats {
  const salaries = jobs
    .filter((job) => ageInDays(job, now) <= 60)
    .map(usStartingSalary)
    .filter((salary): salary is number => salary !== null)
    .sort((a, b) => a - b);

  const low = formatThousands(salaries[Math.floor(salaries.length * 0.25)]);
  const high = formatThousands(salaries[Math.floor(salaries.length * 0.75)]);

  return {
    addedLast30Days: jobs.filter((job) => ageInDays(job, now) <= 30).length,
    startingPay: salaries.length >= MIN_SALARIES && low !== high ? `${low} to ${high}` : null,
  };
}
