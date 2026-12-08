'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Box, Button, Center, Flex, HStack, VStack } from '@chakra-ui/react';
import { ChevronDownIcon } from '@chakra-ui/icons';
import { BRAND_PRIMARY_COLOR_SCHEME, BRAND_PRIMARY_SURFACE, BRAND_SECONDARY_SURFACE, BRAND_PRIMARY_LIGHT } from '@/lib/uiTokens';
import { parse } from 'date-fns';
import dynamic from 'next/dynamic';
import { fetchJobs } from '../lib/fetchJobs';
import { fetchJobsFeatured } from '@/lib/fetchJobsFeatured';
import JobList from "./JobList";
import JobFilter from './JobFilter';
import { useUser } from '@auth0/nextjs-auth0/client';
import Introduction from './Introduction';
import UserFormPopup from "./AlertsPopupForm";
import PostJobLink from './PostJobLink';
import JobListFeatured from './JobListFeatured';
import FeaturedCompanies from './FeaturedCompanies';
import PopularSearches from './PopularSearches';
import MixedPricingCard from './MixedPriceCard';
import JourneyLink from './JourneyLink';
import FeedbackButton from './FeedbackButton';


// Lazy load non-critical components
const FAQ = dynamic(() => import('./FAQ'), {
    loading: () => <Box minH="200px" />,
    ssr: false
});

const SenjaWallOfLove = dynamic(() => import('./WallOfLove'), {
    loading: () => (
        <Box
            minH={{ base: "1000px", md: "800px" }}
            width="100%"
            bg="gray.800"
            borderRadius="xl"
        />
    ),
    ssr: false
});

const TESTIMONIALS_VARIANT: 'paged' | 'wall' = 'paged';

const TestimonialsPagedWallFromDB = dynamic(() => import('./TestimonialsPagedWallFromDB'), {
    loading: () => (
        <Box
            minH={{ base: "320px", md: "380px" }}
            width="100%"
            bg={BRAND_SECONDARY_SURFACE}
            borderRadius="md"
        />
    ),
    ssr: false
});

const TestimonialsWallFromDB = dynamic(() => import('./TestimonialsWallFromDB'), {
    loading: () => (
        <Box
            minH={{ base: "320px", md: "380px" }}
            width="100%"
            bg={BRAND_SECONDARY_SURFACE}
            borderRadius="md"
        />
    ),
    ssr: false
});

// Pricing card is now directly imported

interface CachedData {
    data: any;
    timestamp: number;
}

interface Job {
    id: string;
    title: string;
    company: string;
    salary?: string;
    location?: string;
    logo_permanent_url?: string;
    description?: string; // Optional for list view
    seniority?: string;
    days_ago_text?: string;
    remote_string?: string;
    // ...add other job properties you need
}

// Signed-in users load jobs in pages of this size via "Load more".
const JOB_PAGE_SIZE = 100;

interface HomeContentProps {
    initialJobs?: Job[];
    initialFeaturedJobs?: Job[];
}

export default function HomeContent({ initialJobs = [], initialFeaturedJobs = [] }: HomeContentProps) {
    const [filters, setFilters] = useState<{ country?: string; remote?: string; seniority?: string; industry?: string; sport?: string; job_area?: string }>({});
    const [jobs, setJobs] = useState<Job[]>(initialJobs);  // Use server-rendered initial data
    const [featuredJobs, setFeaturedJobs] = useState<Job[]>(initialFeaturedJobs); // Use server-rendered initial data
    const [hasMoreJobs, setHasMoreJobs] = useState(true);
    const [isLoadingMoreJobs, setIsLoadingMoreJobs] = useState(false);
    // Bumped on every new job list request so a late "Load more" response for old filters is dropped.
    const jobsRequestIdRef = useRef(0);
    const [totalJobCount, setTotalJobCount] = useState<number>(0); // Total jobs in database
    const [newJobsToday, setNewJobsToday] = useState<number | undefined>(0); // Jobs added today
    const { user, isLoading: userLoading } = useUser();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [dropdownOptions, setDropwdownOptions] = useState<{ countries: string[]; seniorities: string[]; remotes: string[]; hours: string[]; sport_list: string[]; skills: string[]; industries: string[]; job_area: string[] }>({ countries: [], seniorities: [], remotes: [], hours: [], sport_list: [], skills: [], industries: [], job_area: [] } as { countries: string[]; seniorities: string[]; remotes: string[]; hours: string[]; sport_list: string[]; skills: string[]; industries: string[]; job_area: string[] });

    // Track previous user to prevent unnecessary refetches
    const prevUserRef = useRef<typeof user>(undefined);
    const userChanged = user?.sub !== prevUserRef.current?.sub;

    // Debounce timeout refs
    const featuredJobsTimeoutRef = useRef<NodeJS.Timeout>();
    const regularJobsTimeoutRef = useRef<NodeJS.Timeout>();

    const pricingSectionRef = useRef<HTMLDivElement>(null);
    const scrollToPricing = () => {
        if (pricingSectionRef.current) {
            pricingSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
    };

    const handleFilterChange = (newFilters: { country?: string; remote?: string; seniority?: string; industry?: string; sport?: string; job_area?: string }) => {
        setFilters(newFilters);
    };

    interface DropdownData {
        countries: string[];
        seniorities: string[];
        remotes: string[];
        hours: string[];
        skills: string[];
        sport_list: string[];
        job_area: string[];
        industries: string[];
    }

    const [scrollPosition, setScrollPosition] = useState(0);

    const CACHE_DURATION = 3 * 60 * 60 * 1000; // 3 hours in milliseconds

    const isDataStale = (timestamp: number) => {
        return Date.now() - timestamp > CACHE_DURATION;
    };

    useEffect(() => {
        // Load saved jobs from sessionStorage first with timestamp check
        try {
            const savedJobsData = sessionStorage.getItem('jobsList');
            const savedFeaturedJobsData = sessionStorage.getItem('featuredJobsList');

            if (savedJobsData && savedFeaturedJobsData) {
                const jobsCache: CachedData = JSON.parse(savedJobsData);
                const featuredJobsCache: CachedData = JSON.parse(savedFeaturedJobsData);

                if (!isDataStale(jobsCache.timestamp) && Array.isArray(jobsCache.data)) {
                    setJobs(jobsCache.data);
                } else {
                    sessionStorage.removeItem('jobsList');
                }

                if (!isDataStale(featuredJobsCache.timestamp) && Array.isArray(featuredJobsCache.data)) {
                    setFeaturedJobs(featuredJobsCache.data);
                } else {
                    sessionStorage.removeItem('featuredJobsList');
                }
            }

            // Restore scroll position after jobs are loaded, unless the link targets an
            // anchor (e.g. /#current-openings from landing pages): that wins over the saved spot.
            const savedPosition = sessionStorage.getItem('scrollPosition');
            sessionStorage.removeItem('scrollPosition');
            if (savedPosition && !window.location.hash) {
                setTimeout(() => {
                    window.scrollTo(0, parseInt(savedPosition));
                }, 100);
            }
        } catch (error) {
            console.error('Error loading cached jobs:', error);
            sessionStorage.removeItem('jobsList');
            sessionStorage.removeItem('featuredJobsList');
        }
    }, []);

    useEffect(() => {
        // Clear existing timeout
        if (featuredJobsTimeoutRef.current) {
            clearTimeout(featuredJobsTimeoutRef.current);
        }

        const getOptions = async () => {
            const localOptions = localStorage.getItem('dropdownOptions');
            if (localOptions) {
                setDropwdownOptions(JSON.parse(localOptions));
            } else {
                const res = await fetch('/api/dropdown-options');
                const fetchedOptions: DropdownData = await res.json();
                const sortedOptions = Object.keys(fetchedOptions).reduce((acc, key) => {
                    acc[key as keyof DropdownData] = fetchedOptions[key as keyof DropdownData].sort((a: string, b: string) => a.localeCompare(b));
                    return acc;
                }, {} as DropdownData);
                setDropwdownOptions(sortedOptions);
                localStorage.setItem('dropdownOptions', JSON.stringify(sortedOptions));
            }
        };

        const fetchFeaturedData = async () => {
            try {
                const jobLimit = user ? 300 : 7;
                const fetchedJobsFeatured = await fetchJobsFeatured(jobLimit);
                if (Array.isArray(fetchedJobsFeatured)) {
                    setFeaturedJobs(fetchedJobsFeatured);
                    sessionStorage.setItem('featuredJobsList', JSON.stringify({
                        data: fetchedJobsFeatured,
                        timestamp: Date.now()
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch featured jobs:", error);
                setFeaturedJobs([]); // Set empty array on error
            }
        };

        // Only fetch client-side when user logs in (needs 300 jobs instead of initial 7)
        // Non-auth users use server-rendered initial data (no client fetch needed)
        if (user && (userChanged || !prevUserRef.current)) {
            // Debounce the API calls by 300ms
            featuredJobsTimeoutRef.current = setTimeout(() => {
                getOptions();
                fetchFeaturedData();
                prevUserRef.current = user; // Update the ref
            }, 300);
        } else if (!prevUserRef.current) {
            // First render, no user - just load options, keep server-rendered jobs
            getOptions();
            prevUserRef.current = user;
        }

        // Cleanup timeout on unmount
        return () => {
            if (featuredJobsTimeoutRef.current) {
                clearTimeout(featuredJobsTimeoutRef.current);
            }
        };
    }, [user, userChanged]);

    // Set static job stats (eliminates expensive 500-job fetch on every page load)
    // Calculate "new today" from already-loaded jobs for authenticated users
    useEffect(() => {
        setTotalJobCount(3000); // Static value - update periodically

        // Only calculate "new today" for authenticated users who fetch enough jobs (a full page)
        // For non-auth users (8 jobs), the sample is too small to be meaningful
        if (user && jobs.length >= 100) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const newToday = jobs.filter((job: any) => {
                if (job.start_date) {
                    const jobDate = new Date(job.start_date);
                    jobDate.setHours(0, 0, 0, 0);
                    return jobDate.getTime() === today.getTime();
                }
                return false;
            }).length;
            setNewJobsToday(newToday);
        } else {
            // For non-auth users, don't show "new today" (Introduction component handles undefined gracefully)
            setNewJobsToday(undefined);
        }
    }, [jobs, user]); // Recalculate when jobs are loaded or user changes

    useEffect(() => {
        // Clear existing timeout
        if (regularJobsTimeoutRef.current) {
            clearTimeout(regularJobsTimeoutRef.current);
        }

        const fetchData = async () => {
            const requestId = ++jobsRequestIdRef.current;
            try {
                const jobLimit = user ? JOB_PAGE_SIZE : 8;
                const fetchedJobs = await fetchJobs(jobLimit, JSON.stringify(filters));
                if (requestId !== jobsRequestIdRef.current) return;
                if (Array.isArray(fetchedJobs)) {
                    setJobs(fetchedJobs);
                    setHasMoreJobs(fetchedJobs.length === jobLimit);
                    sessionStorage.setItem('jobsList', JSON.stringify({
                        data: fetchedJobs,
                        timestamp: Date.now()
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch jobs:", error);
                setJobs([]); // Set empty array on error
            }
        };

        // Debounce regular jobs fetch
        regularJobsTimeoutRef.current = setTimeout(() => {
            const hasFilters = Object.values(filters).some(v => v);
            const shouldFetch = userChanged || hasFilters || user; // Only fetch if user logged in OR filters applied

            if (shouldFetch) {
                fetchData();
            }

            if (!prevUserRef.current) {
                prevUserRef.current = user; // Update the ref on first mount
            }
        }, 300);

        // Cleanup timeout on unmount
        return () => {
            if (regularJobsTimeoutRef.current) {
                clearTimeout(regularJobsTimeoutRef.current);
            }
        };
    }, [user, filters, userChanged]);

    const loadMoreJobs = async () => {
        const requestId = ++jobsRequestIdRef.current;
        setIsLoadingMoreJobs(true);
        try {
            const nextJobs = await fetchJobs(JOB_PAGE_SIZE, JSON.stringify(filters), false, jobs.length);
            if (requestId !== jobsRequestIdRef.current) return;
            // A job inserted since the last page shifts offsets by one; skip the repeat.
            const seenIds = new Set(jobs.map((job) => job.id));
            const allJobs = [...jobs, ...nextJobs.filter((job: Job) => !seenIds.has(job.id))];
            setJobs(allJobs);
            setHasMoreJobs(nextJobs.length === JOB_PAGE_SIZE);
            sessionStorage.setItem('jobsList', JSON.stringify({
                data: allJobs,
                timestamp: Date.now()
            }));
        } finally {
            setIsLoadingMoreJobs(false);
        }
    };

    // Save scroll position before navigation
    useEffect(() => {
        const handleBeforeUnload = () => {
            sessionStorage.setItem('scrollPosition', window.scrollY.toString());
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    const handleOpenForm = () => {
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
    };

    return (
        <VStack spacing={10} align="stretch" minHeight="100vh">
            <Flex direction="column" width="100%" mb={-15}>
                <Introduction totalJobs={totalJobCount} newJobsToday={newJobsToday} />
                <Center minHeight="80px"> {/* Reserve space for buttons */}
                    <HStack
                        mb={10}
                        spacing={4}
                        justify="center"
                        minHeight="40px"
                    >
                        {!user && (
                            <Button
                                as="a"
                                href="/signup"
                                colorScheme={BRAND_PRIMARY_COLOR_SCHEME}
                                size="lg"
                                w={{ base: "90%", md: "auto" }}
                                px={8}
                                py={6}
                                fontSize={{ base: "sm", md: "md" }}
                                fontWeight="bold"
                                _hover={{ transform: 'translateY(-2px)', boxShadow: 'lg' }}
                                transition="all 0.2s"
                            >
                                🚀 Get Full Access {totalJobCount > 0 ? `to ${totalJobCount}+ Jobs` : ''}
                            </Button>
                        )}
                        {/* <Button
                            onClick={handleOpenForm}
                            variant="outline"
                            colorScheme={BRAND_PRIMARY_COLOR_SCHEME}
                            w={{ base: "90%", md: "auto" }}
                            px={6}
                            py={6}
                            fontSize={{ base: "sm", md: "md" }}
                            _hover={{ bg: BRAND_PRIMARY_SURFACE }}
                        >
                            🔔 Free Job Alerts
                        </Button> */}
                        {/* <Button
                            as="a"
                            href="https://applyall.com/?ref=sportsjobs"
                            target="_blank"
                            colorScheme={BRAND_PRIMARY_COLOR_SCHEME}
                            w={{ base: "70%", md: "auto" }} // Full width on mobile, auto on larger screens
                        >
                            <Box display={{ base: 'none', md: 'block' }}>
                                📝 Automate your job applications with AI
                            </Box>
                            <Box display={{ base: 'block', md: 'none' }}>
                                📝 Auto-Apply with AI
                            </Box>
                        </Button> */}
                    </HStack>
                    <UserFormPopup isOpen={isFormOpen} onClose={handleCloseForm} options={dropdownOptions} />
                </Center>
                <Center width="100%">
                    <Box
                        id="current-openings"
                        width="100%"
                        px={4}
                        maxW="container.lg"
                        minHeight={{ base: "500px", md: "600px" }} /* Reserve space for job listings */
                    >                        <JobFilter onFilterChange={handleFilterChange} user={user} />
                        <Box mb={4}>
                            <PostJobLink />
                        </Box>
                        <FeaturedCompanies />
                        <PopularSearches />
                        <JobListFeatured jobs={featuredJobs} />                        <JobList jobs={jobs} user={user} scrollToPricing={scrollToPricing} totalJobCount={totalJobCount} />
                        {user && hasMoreJobs && jobs.length > 0 && (
                            <Center mt={6}>
                                <Button
                                    onClick={loadMoreJobs}
                                    isLoading={isLoadingMoreJobs}
                                    loadingText="Loading"
                                    colorScheme={BRAND_PRIMARY_COLOR_SCHEME}
                                    variant="outline"
                                >
                                    Load more jobs
                                </Button>
                            </Center>
                        )}
                        <Flex justify="center" mb={4}>
                            <ChevronDownIcon w={50} h={50} color={BRAND_PRIMARY_LIGHT} />
                        </Flex>
                        {/* <Suspense fallback={
                            <Box
                                minH={{ base: "1000px", md: "800px" }}
                                width="100%"
                                bg="gray.800"
                                borderRadius="xl"
                            />
                        }>
                            <SenjaWallOfLove />
                        </Suspense> */}
                        <Box mt={{ base: 25, md: 50 }} mb={{ base: 6, md: 10 }}>
                            <Suspense fallback={
                                <Box
                                    minH={{ base: "320px", md: "380px" }}
                                    width="100%"
                                    bg={BRAND_SECONDARY_SURFACE}
                                    borderRadius="md"
                                />
                            }>
                                {TESTIMONIALS_VARIANT === 'paged' ? (
                                    <TestimonialsPagedWallFromDB />
                                ) : (
                                    <TestimonialsWallFromDB />
                                )}
                            </Suspense>
                        </Box>

                        <Box
                            ref={pricingSectionRef}
                            width="100%"
                        >
                            {/* MixedPricingCard already handles user authentication internally */}
                            <Suspense fallback={
                                <Box
                                    minH={{ base: "1000px", md: "800px" }}
                                    width="100%"
                                    bg="gray.800"
                                    borderRadius="xl"
                                />
                            }>
                                <MixedPricingCard />
                            </Suspense>
                        </Box>


                        <Suspense fallback={<Box minH="200px" />}>
                            <FAQ />
                        </Suspense>

                        {/* Feedback Section */}
                        <Center py={8}>
                            <VStack spacing={3}>
                                <FeedbackButton
                                    size="lg"
                                    variant="solid"
                                    colorScheme={BRAND_PRIMARY_COLOR_SCHEME}
                                />
                            </VStack>
                        </Center>

                        <Box mb={8}>
                            <JourneyLink />
                        </Box>

                    </Box>

                </Center>
            </Flex>
        </VStack>
    );
}
