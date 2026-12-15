'use client';

import { useEffect, useRef, useState } from 'react';
import NextLink from 'next/link';
import {
    Box,
    Button,
    Center,
    Flex,
    Heading,
    HStack,
    Link,
    Text,
    VStack
} from '@chakra-ui/react';
import { BRAND_PRIMARY_COLOR_SCHEME } from '@/lib/uiTokens';
import { fetchJobs } from '@/lib/fetchJobs';
import { fetchJobsFeatured } from '@/lib/fetchJobsFeatured';
import JobList from './JobList';
import { useUser } from '@auth0/nextjs-auth0/client';
import NewsletterSignupForm from './NewsletterSignupForm';
import MixedPricingCard from './MixedPriceCard';
import SenjaWallOfLove from './WallOfLove';
import JobListFeatured from './JobListFeatured';
import FAQ from './FAQ';
import PostJobLink from './PostJobLink';

interface Job {
    id: string;
    title: string;
    company: string;
}

interface SportJobs {
    label: string;
    jobs: Job[];
    landingPage: { slug: string; title: string } | null;
}

interface CompanyContentProps {
    companyName: string;
    companyFilter: string;
    initialJobs: Job[];
    initialFeaturedJobs: Job[];
    sportJobs: SportJobs | null;
}

const SIGNED_IN_JOB_LIMIT = 250;

export default function CompanyContent({ companyName, companyFilter, initialJobs, initialFeaturedJobs, sportJobs }: CompanyContentProps) {
    const [jobs, setJobs] = useState<Job[]>(initialJobs);
    const [featuredJobs, setFeaturedJobs] = useState<Job[]>(initialFeaturedJobs);
    const { user } = useUser();

    const pricingSectionRef = useRef<HTMLDivElement>(null);
    const scrollToPricing = () => {
        pricingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    };

    // Anonymous visitors (and crawlers) see the server-rendered lists; members get the longer lists.
    useEffect(() => {
        if (!user) return;
        const fetchMemberLists = async () => {
            try {
                const [memberJobs, memberFeaturedJobs] = await Promise.all([
                    fetchJobs(SIGNED_IN_JOB_LIMIT, JSON.stringify({ company: companyFilter })),
                    fetchJobsFeatured(SIGNED_IN_JOB_LIMIT),
                ]);
                if (Array.isArray(memberJobs)) setJobs(memberJobs);
                if (Array.isArray(memberFeaturedJobs)) setFeaturedJobs(memberFeaturedJobs);
            } catch (error) {
                console.error('Failed to fetch member job lists:', error);
            }
        };
        fetchMemberLists();
    }, [user, companyFilter]);

    return (
        <VStack spacing={10} align="stretch">
            <Flex direction="column" width="100%" mb={-15}>
                <VStack spacing={4} align="center" p={4} mb={1} >
                    <Heading as="h1" size="2xl" textAlign="center">
                        {companyName} Jobs &amp; Careers
                    </Heading>
                    <Text fontSize="md" textAlign="center">
                        {sportJobs
                            ? `${companyName} has ${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'} listed right now. Below ${jobs.length === 1 ? 'it' : 'them'}, see the latest ${sportJobs.label} jobs at other organizations.`
                            : jobs.length > 0
                            ? `Browse ${jobs.length} recent ${companyName} job openings and internships in analytics, data, engineering, operations, and marketing.`
                            : `No ${companyName} openings are listed right now. New sports jobs are added daily, so set up an alert or browse similar roles below.`}
                    </Text>
                    <Text fontSize="md" textAlign="center">
                        Join hundreds of people getting the latest news and content related to working in sports.
                    </Text>
                </VStack>
                <Center >
                    <NewsletterSignupForm />
                </Center>
                <Center>
                    <HStack
                        mb={10}
                        spacing={4}
                        flexWrap="wrap"
                        justify="center"
                    >
                        <Button
                            as="a"
                            href="https://applyall.com/?ref=sportsjobs"
                            target="_blank"
                            colorScheme={BRAND_PRIMARY_COLOR_SCHEME}
                            w={{ base: "70%", md: "auto" }}
                        >
                            <Box display={{ base: 'none', md: 'block' }}>
                                📝 Automate your job applications with AI
                            </Box>
                            <Box display={{ base: 'block', md: 'none' }}>
                                📝 Auto-Apply with AI
                            </Box>
                        </Button>
                    </HStack>
                </Center>
                <Center width="100%">
                    <Box width="100%" px={4} maxW="container.lg">
                        <Box mb={4}>
                            <PostJobLink />
                        </Box>
                        <JobListFeatured jobs={featuredJobs} />
                        <JobList jobs={jobs} user={user} free_job_limit={100} scrollToPricing={scrollToPricing} />
                        {sportJobs && (
                            <Box mt={10}>
                                <Heading as="h2" size="lg" mb={4}>
                                    More {sportJobs.label} jobs
                                </Heading>
                                <JobList jobs={sportJobs.jobs} user={user} free_job_limit={100} scrollToPricing={scrollToPricing} />
                                {sportJobs.landingPage && (
                                    <Text mt={4}>
                                        <Link as={NextLink} href={`/${sportJobs.landingPage.slug}`} fontWeight="semibold">
                                            See all {sportJobs.landingPage.title}
                                        </Link>
                                    </Text>
                                )}
                            </Box>
                        )}
                        <div ref={pricingSectionRef}>
                            <MixedPricingCard />
                        </div>
                        <FAQ />
                        <SenjaWallOfLove />
                    </Box>
                </Center>
            </Flex>
        </VStack>
    );
}
