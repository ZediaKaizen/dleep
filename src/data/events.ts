import { getCollection } from 'astro:content';

const when = (date?: Date) => date?.getTime() ?? Infinity;
const format = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'UTC' });

/** Events that have not passed, soonest first, with undated ones last. */
export async function upcomingEvents() {
  const today = new Date(new Date().toDateString());
  return (await getCollection('events', ({ data }) => !data.date || data.date >= today))
    .sort((a, b) => (when(a.data.date) === when(b.data.date) ? 0 : when(a.data.date) - when(b.data.date)));
}
export const eventDate = (date?: Date) => (date ? format.format(date) : 'Date to be confirmed');
