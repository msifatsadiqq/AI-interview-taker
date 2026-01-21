import { CreateAssistantDTO } from "@vapi-ai/web/dist/api";
import { z } from "zod";
import { SECURE_INTERVIEWER_PROMPT } from "./secure-interviewer-prompt";

// Algorithmic tech stack normalization
// Base canonical names for popular technologies
const CANONICAL_TECHS = {
  react: 'react',
  nextjs: 'nextjs',
  vuejs: 'vuejs',
  angular: 'angular',
  express: 'express',
  nodejs: 'nodejs',
  mongodb: 'mongodb',
  mongoose: 'mongoose',
  mysql: 'mysql',
  postgresql: 'postgresql',
  sqlite: 'sqlite',
  firebase: 'firebase',
  docker: 'docker',
  kubernetes: 'kubernetes',
  aws: 'aws',
  azure: 'azure',
  gcp: 'gcp',
  digitalocean: 'digitalocean',
  heroku: 'heroku',
  photoshop: 'photoshop',
  html5: 'html5',
  css3: 'css3',
  sass: 'sass',
  less: 'less',
  tailwindcss: 'tailwindcss',
  bootstrap: 'bootstrap',
  jquery: 'jquery',
  typescript: 'typescript',
  javascript: 'javascript',
  ember: 'ember',
  backbone: 'backbone',
  nestjs: 'nestjs',
  graphql: 'graphql',
  apollo: 'apollo',
  webpack: 'webpack',
  babel: 'babel',
  rollup: 'rollup',
  parcel: 'parcel',
  npm: 'npm',
  yarn: 'yarn',
  git: 'git',
  github: 'github',
  gitlab: 'gitlab',
  bitbucket: 'bitbucket',
  figma: 'figma',
  prisma: 'prisma',
  redux: 'redux',
  flux: 'flux',
  redis: 'redis',
  selenium: 'selenium',
  cypress: 'cypress',
  jest: 'jest',
  mocha: 'mocha',
  chai: 'chai',
  karma: 'karma',
  vuex: 'vuex',
  nuxt: 'nuxt',
  strapi: 'strapi',
  wordpress: 'wordpress',
  contentful: 'contentful',
  netlify: 'netlify',
  vercel: 'vercel',
  amplify: 'amplify',
};

// Algorithmic normalizer - maps any variation to canonical name
function normalizeTech(input: string): string {
  const normalized = input.toLowerCase()
    .replace(/\.js$/i, '')  // Remove .js suffix
    .replace(/\s+/g, '')    // Remove spaces
    .replace(/-/g, '');     // Remove hyphens

  // Direct match
  if (CANONICAL_TECHS[normalized as keyof typeof CANONICAL_TECHS]) {
    return CANONICAL_TECHS[normalized as keyof typeof CANONICAL_TECHS];
  }

  // Common aliases
  const aliases: Record<string, string> = {
    ts: 'typescript',
    js: 'javascript',
    node: 'nodejs',
    mongo: 'mongodb',
    html: 'html5',
    css: 'css3',
    tailwind: 'tailwindcss',
    adobephotoshop: 'photoshop',
    graphql: 'graphql',
    awsamplify: 'amplify',
  };

  if (aliases[normalized]) {
    return aliases[normalized];
  }

  // Return original if no match
  return input;
}

// Create mappings object using the normalizer
export const mappings: Record<string, string> = new Proxy({}, {
  get(target, prop: string) {
    return normalizeTech(prop);
  }
});

export const interviewer: CreateAssistantDTO = {
  name: "Interviewer",
  firstMessage:
    "Hello! Thank you for taking the time to speak with me today. I'm excited to learn more about you and your experience.",
  transcriber: {
    provider: "deepgram",
    model: "nova-2",
    language: "en",
  },
  voice: {
    provider: "playht",
    voiceId: "jennifer",
  },
  model: {
    provider: "openai",
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: SECURE_INTERVIEWER_PROMPT,
      },
    ],
  },
};

export const feedbackSchema = z.object({
  totalScore: z.number(),
  categoryScores: z.array(
    z.object({
      name: z.string(),
      score: z.number(),
      comment: z.string(),
    })
  ),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
});

export const interviewCovers = [
  "/adobe.png",
  "/amazon.png",
  "/facebook.png",
  "/hostinger.png",
  "/pinterest.png",
  "/quora.png",
  "/reddit.png",
  "/skype.png",
  "/spotify.png",
  "/telegram.png",
  "/tiktok.png",
  "/yahoo.png",
];

export const dummyInterviews: Interview[] = [
  {
    id: "1",
    userId: "user1",
    role: "Frontend Developer",
    type: "Technical",
    techstack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    level: "Junior",
    questions: ["What is React?"],
    finalized: false,
    createdAt: "2024-03-15T10:00:00Z",
  },
  {
    id: "2",
    userId: "user1",
    role: "Full Stack Developer",
    type: "Mixed",
    techstack: ["Node.js", "Express", "MongoDB", "React"],
    level: "Senior",
    questions: ["What is Node.js?"],
    finalized: false,
    createdAt: "2024-03-14T15:30:00Z",
  },
];
