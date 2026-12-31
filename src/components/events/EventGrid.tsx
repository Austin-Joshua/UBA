import EventCard from './EventCard';
import type { UbaDirectoryEvent } from '../../data/eventsCatalog';

interface EventGridProps {
  events: UbaDirectoryEvent[];
}

/**
 * Scalable Event Directory Grid.
 * Uses a prominent full-width editorial card when 1 confirmed event exists
 * to avoid excessive empty space; automatically switches to multi-column grid for 2+ events.
 */
export default function EventGrid({ events }: EventGridProps) {
  if (events.length === 1) {
    return <EventCard event={events[0]} index={0} featured />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
      {events.map((event, idx) => (
        <EventCard key={event.slug} event={event} index={idx} />
      ))}
    </div>
  );
}
