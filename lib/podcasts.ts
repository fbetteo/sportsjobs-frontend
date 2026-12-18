export interface PodcastShow {
    name: string;
    host: string;
    summary: string;
    cover: string;
    links: { label: string; url: string }[];
    // Hand-picked, not the latest: choose episodes that stay useful so this list needs no syncing.
    recommended: { title: string; guest: string; note: string; url: string }[];
}

export const featuredPodcasts: PodcastShow[] = [
    {
        name: 'Learning Bayesian Statistics',
        host: 'Hosted by Alexandre Andorra',
        summary: 'A statistics show that keeps coming back to sports. Analysts from baseball, soccer, and the NFL explain how they build models and get coaches to use them.',
        cover: '/podcasts/learning-bayesian-statistics.jpg',
        links: [
            { label: 'Spotify', url: 'https://open.spotify.com/show/7HYN0pLjob4d8RiwKTvLUa' },
            { label: 'YouTube', url: 'https://www.youtube.com/@learningbayesianstatistics' },
            { label: 'Apple', url: 'https://podcasts.apple.com/us/podcast/learning-bayesian-statistics/id1483485062' },
        ],
        recommended: [
            {
                title: 'NFL Analytics & Teaching Bayesian Stats',
                guest: 'Ron Yurko',
                note: "Carnegie Mellon's Sports Analytics Center director on NFL WAR, tracking data, and building a portfolio.",
                url: 'https://www.youtube.com/watch?v=8uqiwYL0zz0',
            },
            {
                title: 'Mastering Soccer Analytics',
                guest: 'Ravi Ramineni',
                note: 'Building an analytics department at the Seattle Sounders.',
                url: 'https://www.youtube.com/watch?v=74HHGHtkEGg',
            },
            {
                title: 'The Present & Future of Baseball Analytics',
                guest: 'Ehsan Bokhari',
                note: 'What the job looks like inside the Astros and Dodgers front offices.',
                url: 'https://www.youtube.com/watch?v=K8CJ7v4SxUU',
            },
        ],
    },
    {
        name: 'The Executive Locker Room',
        host: 'By Sport Business Alliance',
        summary: 'People building careers in sports explain how they got in, setbacks included. A good listen if you are trying to enter the industry from outside.',
        cover: '/podcasts/executive-locker-room.jpg',
        links: [
            { label: 'Spotify', url: 'https://open.spotify.com/show/4BTr5Oc3trNEcFrNBIEnxK' },
            { label: 'YouTube', url: 'https://www.youtube.com/@TheExecutive_LockerRoom' },
        ],
        recommended: [
            {
                title: 'Breaking into Sports Management',
                guest: 'Juan del Bruner & Axel Helisten',
                note: 'Starting an agency in Helsinki and landing clients when nobody knew them.',
                url: 'https://www.youtube.com/watch?v=BWSC36hRgSI',
            },
            {
                title: 'The Hardest Way Into Sports',
                guest: 'Bill Guertin',
                note: '25 years in media sales, then a call from the Chicago Bulls.',
                url: 'https://www.youtube.com/watch?v=ecPq3Qijqk4',
            },
            {
                title: 'Breaking into Sports',
                guest: 'Joseph Morin',
                note: 'From selling cars to selling tickets at New Mexico United.',
                url: 'https://www.youtube.com/watch?v=gugW-k7BVr0',
            },
        ],
    },
];

export const morePodcasts: PodcastShow[] = [
    {
        name: 'Wharton Moneyball',
        host: 'Hosted by Wharton professors',
        summary: 'Four professors talk through the numbers behind the sports news, with guests from teams and media.',
        cover: '/podcasts/wharton-moneyball.jpg',
        links: [
            { label: 'Apple', url: 'https://podcasts.apple.com/us/podcast/wharton-moneyball/id1159695411' },
        ],
        recommended: [
            {
                title: "What Baseball Data Still Can't See",
                guest: 'Dan Szymborski & Eric Babitz',
                note: 'FanGraphs and the Milwaukee Brewers on where models stop and judgment starts.',
                url: 'https://www.youtube.com/watch?v=VE_LazcVhvI',
            },
        ],
    },
    {
        name: 'Bet The Process',
        host: 'Hosted by Jeff Ma & Rufus Peabody',
        summary: 'Sports betting discussed as a modeling problem, for anyone curious about the analytics jobs on that side.',
        cover: '/podcasts/bet-the-process.jpg',
        links: [
            { label: 'Apple', url: 'https://podcasts.apple.com/us/podcast/bet-the-process/id1291010585' },
            { label: 'YouTube', url: 'https://www.youtube.com/@bettheprocess' },
        ],
        recommended: [
            {
                title: 'Teaching a College Course on Sports Betting',
                guest: 'Ron Yurko',
                note: 'His students bet on a fake sportsbook using statistical models.',
                url: 'https://www.youtube.com/watch?v=NC-OxOyz4gk',
            },
        ],
    },
    {
        name: 'MIT Sloan Sports Analytics Conference',
        host: 'By 42 Analytics',
        summary: 'Panels from the best-known conference in the field, with people from teams, leagues, and research.',
        cover: '/podcasts/mit-sloan-ssac.jpg',
        links: [
            { label: 'Apple', url: 'https://podcasts.apple.com/us/podcast/ssac/id1477247777' },
            { label: 'YouTube', url: 'https://www.youtube.com/@42analytics' },
        ],
        recommended: [
            {
                title: 'Career Playbooks: The Reality of Working in Sports',
                guest: 'several speakers',
                note: 'People from leagues and teams on how they got in, with audience questions.',
                url: 'https://www.youtube.com/watch?v=2iDHxF4ajQc',
            },
        ],
    },
];
