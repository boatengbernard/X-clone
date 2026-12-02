// From beui.dev.
import { useMemo, useRef } from 'react';
import { isHoveringPointer } from '../touch';

interface BoundaryEvent {
  pointerId: number;
  pointerType: string;
  buttons: number;
}

export interface HoverGesture {
  /** True when this enter starts a hover: the pointer arrived resting, not pressing. */
  enter: (event: BoundaryEvent) => boolean;
  /** True when this leave ends a hover that entered as one. */
  leave: (event: BoundaryEvent) => boolean;
}

/**
 * Pairs a surface's enter with its leave, per pointer. The state a hover
 * holds is released by the pointer that took it, whatever the buttons say at
 * the boundary, and a pointer that arrived in contact (a pen tap) never took
 * it in the first place. A leave from a pointer never seen entering still
 * counts, since the alternative is state with no way out.
 */
export function useHoverGesture(): HoverGesture {
  const contact = useRef(new Set<number>());

  return useMemo(
    () => ({
      enter: (event) => {
        if (isHoveringPointer(event)) {
          contact.current.delete(event.pointerId);
          return true;
        }
        contact.current.add(event.pointerId);
        return false;
      },
      leave: (event) => {
        const arrivedInContact = contact.current.delete(event.pointerId);
        return !arrivedInContact && event.pointerType !== 'touch';
      },
    }),
    [],
  );
}
