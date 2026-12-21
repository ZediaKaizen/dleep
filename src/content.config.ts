import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const files = (folder: string) => glob({ pattern: '*.md', base: `./src/content/${folder}` });

/** Only add a story once its author has agreed to publication. */
const stories = defineCollection({
  loader: files('stories'),
  schema: ({ image }) => z.object({ title: z.string(), category: z.string(), order: z.number(), photo: image().optional() }),
});
const projects = defineCollection({
  loader: files('projects'),
  schema: ({ image }) =>
    z.object({ title: z.string(), summary: z.string(), location: z.string(), order: z.number(), photo: image().optional() }),
});
const events = defineCollection({
  loader: files('events'),
  /** Leave the date out until it is confirmed. Past events drop off the page at the next build. */
  schema: z.object({ title: z.string(), date: z.coerce.date().optional() }),
});

export const collections = { stories, projects, events };
