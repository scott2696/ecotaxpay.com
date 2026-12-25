// Rooms inside a property (hotel, hostel, B&B). They are unlimited and don't count towards the plan;
// they always use their property's location, tax rate and licence number. No imports: safe in client components.

type Unit = { id: string; roomOf?: string };

/** The property a room belongs to, or null for a property of its own (also when its property is gone). */
export function parentOf<T extends Unit>(unit: Unit, all: T[]): T | null {
  return (unit.roomOf && all.find((p) => p.id === unit.roomOf && p.id !== unit.id && !p.roomOf)) || null;
}

/** Properties without the rooms inside them: what a plan's limit counts. */
export const ownProperties = <T extends Unit>(all: T[]): T[] => all.filter((p) => !parentOf(p, all));

/** Each property followed by the rooms inside it. */
export const inOrder = <T extends Unit>(all: T[]): T[] => ownProperties(all).flatMap((p) => [p, ...roomsIn(p.id, all)]);

/** What "this property" covers: itself and its rooms. */
export const withRooms = <T extends Unit>(id: string, all: T[]): T[] => all.filter((p) => p.id === id || p.roomOf === id);

export const roomsIn = <T extends Unit>(id: string, all: T[]): T[] => all.filter((p) => p.roomOf === id);
