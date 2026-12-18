import { Box, Button, Flex, Grid, Heading, Image, Link, Text } from '@chakra-ui/react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { PodcastShow, featuredPodcasts, morePodcasts } from '@/lib/podcasts';
import {
    BRAND_PRIMARY_LIGHT,
    BRAND_SECONDARY_COLOR_SCHEME,
    BRAND_SECONDARY_LIGHT,
    BRAND_SECONDARY_SURFACE,
    BRAND_SECONDARY_SURFACE_HOVER,
} from '@/lib/uiTokens';

const PodcastCard = ({ show, coverSize }: { show: PodcastShow; coverSize: string }) => (
    <Flex direction="column" bg={BRAND_SECONDARY_SURFACE} borderRadius="xl" p={{ base: 4, md: 6 }}>
        <Flex gap={4} align="center">
            <Image
                src={show.cover}
                alt=""
                loading="lazy"
                boxSize={{ base: '80px', md: coverSize }}
                borderRadius="lg"
                boxShadow="lg"
                flexShrink={0}
            />
            <Box minW={0}>
                <Heading as="h3" size="md" color="white">{show.name}</Heading>
                <Text color="gray.300" fontSize="sm" mt={1}>{show.host}</Text>
            </Box>
        </Flex>

        <Text color="white" mt={4}>{show.summary}</Text>

        <Text color={BRAND_PRIMARY_LIGHT} fontSize="sm" fontWeight="semibold" mt={5}>
            {show.recommended.length > 1 ? 'Good episodes to start with' : 'A good episode to start with'}
        </Text>
        <Box as="ul" listStyleType="none" mb={5}>
            {show.recommended.map((episode) => (
                <Box as="li" key={episode.url} mt={3}>
                    <Link href={episode.url} isExternal color="white" fontWeight="semibold" textDecoration="underline" textUnderlineOffset="3px" _hover={{ color: BRAND_PRIMARY_LIGHT }}>
                        {episode.title}
                    </Link>
                    <Text color="gray.300" fontSize="sm">with {episode.guest}</Text>
                    <Text color="gray.300" fontSize="sm">{episode.note}</Text>
                </Box>
            ))}
        </Box>

        <Flex wrap="wrap" gap={2} mt="auto">
            {show.links.map((link) => (
                <Button
                    key={link.url}
                    as={Link}
                    href={link.url}
                    isExternal
                    aria-label={`${show.name} on ${link.label}`}
                    size="sm"
                    variant="outline"
                    colorScheme={BRAND_SECONDARY_COLOR_SCHEME}
                    color={BRAND_SECONDARY_LIGHT}
                    rightIcon={<FaExternalLinkAlt size="10px" />}
                    _hover={{ textDecoration: 'none', bg: BRAND_SECONDARY_SURFACE_HOVER }}
                >
                    {link.label}
                </Button>
            ))}
        </Flex>
    </Flex>
);

export default function PodcastSection() {
    return (
        <Box w="full" id="podcasts" scrollMarginTop="96px">
            <Heading size="lg" mb={2} color="white">🎙️ Podcasts</Heading>
            <Text color="gray.300" mb={6}>
                Shows where people in sports and analytics explain how they work and how they got there.
            </Text>
            <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={6}>
                {featuredPodcasts.map((show) => <PodcastCard key={show.name} show={show} coverSize="128px" />)}
            </Grid>
            <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
                {morePodcasts.map((show) => <PodcastCard key={show.name} show={show} coverSize="88px" />)}
            </Grid>
        </Box>
    );
}
