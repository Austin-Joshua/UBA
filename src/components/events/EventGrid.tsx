import EventCard from './EventCard';
import type { UbaDirectoryEvent } from '../../data/eventsCatalog';

interface EventGridProps {
  events: UbaDirectoryEvent[];
}

/**
 * Scalable Event Directory Grid.
 * Supports 1 to many events seamlessly (up to 4 cols on desktop, 2 on tablet/mobile where readable).
 */
export default function EventGrid({ events }: EventGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
      {events.map((event, idx) => (
        <EventCard key={event.slug} event={event} index={idx} />
      ))}
    </div>
  );
}
