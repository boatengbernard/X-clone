// From beui.dev. Shared touch primitives. iOS and iPadOS run their own
// gestures on top of the page - the long-press selection callout and the
// selection it drags in with it - and they win: once the platform claims a
// touch it cancels ours mid-gesture, so a press-and-hold or a drag simply
// dies. Surfaces that own their gesture have to opt out.
//
// The class names below are defined in index.css ("Touch gestures"):
// - `-webkit-touch-callout: none` stops iOS's long-press callout.
// - `user-select: none` stops the long-press selection on every engine and
//   stops a drag from painting a selection under the cursor.
// Neither covers Chrome for Android's long-press menu on a link or image
// (needs `onContextMenu` + `preventDefault()`), nor the native drag of an
// `<img>` or `<a>` descendant (needs `draggable={false}` on the child).

/**
 * Class for a surface that *is* the control: a thumb, a drum, a handle.
 * Selection is suppressed on every input. Compose with `touch-action: none`
 * when the surface also owns the scroll axis.
 */
export const TOUCH_GESTURE_CLASS = 'touch-gesture';

/**
 * The same opt-out for a gesture surface that wraps content the consumer owns:
 * selection is suppressed only on a coarse (touch) primary pointer, so a mouse
 * user can still select and copy that content.
 */
export const TOUCH_GESTURE_CONTENT_CLASS = 'touch-gesture-content';

/**
 * Suppress selection on `element` for as long as a gesture is running on it,
 * whatever the primary pointer of the machine happens to be. Returns the
 * release.
 */
export function holdSelection(element: HTMLElement) {
  element.style.setProperty('user-select', 'none');
  element.style.setProperty('-webkit-user-select', 'none');
  return () => {
    element.style.removeProperty('user-select');
    element.style.removeProperty('-webkit-user-select');
  };
}

/**
 * Pointer capture, best effort. WebKit throws `NotFoundError` when the pointer
 * is already gone by the time the handler runs - routine on iOS - and an
 * uncaught throw takes the rest of the handler down with it. Touch pointers
 * carry implicit capture anyway, so losing it is never fatal.
 */
export function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Pointer is no longer active - implicit capture still applies on touch.
  }
}

/** Release a capture taken with `capturePointer`, ignoring a stale pointer. */
export function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
    // Capture was already dropped by the browser.
  }
}

/**
 * Whether this event came from a pointer that is *hovering*: not a touch, and
 * not currently pressed. A pen resting on the glass is making contact, not
 * hovering: `buttons` is the tell.
 */
export const isHoveringPointer = (event: { pointerType: string; buttons: number }) =>
  event.pointerType !== 'touch' && event.buttons === 0;
