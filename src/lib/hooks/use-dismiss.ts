// From beui.dev.
import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { inLayerAbove, inOtherLayer, type Layer, openLayer, ownsEscape } from '../layers';

/**
 * What the dismissing gesture does to the control it landed on.
 * `"pass-through"` is the platform norm: the tap closes the overlay *and*
 * activates whatever was under it. `"consume"` swallows the activation too.
 */
export type DismissBehavior = 'pass-through' | 'consume';

/** What closed the overlay: Escape, a pointerdown outside it, or focus leaving it. */
export type DismissReason = 'escape' | 'pointer' | 'focus';

export interface DismissOptions {
  /** Default `"pass-through"`. */
  behavior?: DismissBehavior;
  /** Dismiss on Escape as well. Default true. */
  escape?: boolean;
  /** Dismiss when focus moves outside, as a combobox does on Tab. Default false. */
  focusOutside?: boolean;
  /** Dismiss on a pointerdown outside. Default true. */
  outsidePress?: boolean;
  /** Return true for an outside target that should *not* dismiss. */
  ignore?: (target: Element) => boolean;
  /** Element other overlays treat as part of this layer. Default: `ref` and `ignore`. */
  layerRef?: RefObject<HTMLElement | SVGElement | null>;
}

// preventDefault on pointerdown does not suppress the click that follows, so
// consuming a gesture means swallowing that click itself. It releases on that
// click, on the next gesture, or on a keydown, so it can never eat a later one.
function consumeActivation(source: Event) {
  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    release();
  };
  const restart = (event: Event) => {
    if (event !== source) release();
  };
  const release = () => {
    window.removeEventListener('click', swallow, true);
    window.removeEventListener('pointerdown', restart, true);
    window.removeEventListener('pointercancel', restart, true);
    window.removeEventListener('keydown', release, true);
  };
  window.addEventListener('click', swallow, true);
  window.addEventListener('pointerdown', restart, true);
  window.addEventListener('pointercancel', restart, true);
  window.addEventListener('keydown', release, true);
}

/**
 * Close an open overlay on Escape or a pointerdown outside `ref`. Each open
 * dismissal is a layer in `lib/layers.ts`, so only the innermost open overlay
 * answers Escape. The pointerdown listener is capture-phase, so a handler in
 * between that stops propagation can't blind it.
 */
export function useDismiss(
  open: boolean,
  onDismiss: (reason: DismissReason) => void,
  ref: RefObject<HTMLElement | SVGElement | null> | null,
  {
    behavior = 'pass-through',
    escape: dismissOnEscape = true,
    focusOutside = false,
    outsidePress = true,
    ignore,
    layerRef,
  }: DismissOptions = {},
) {
  // Read through refs, so a callback rebuilt each render neither re-binds the
  // listeners nor moves this layer to the top of the stack.
  const dismissRef = useRef(onDismiss);
  const ignoreRef = useRef(ignore);
  useLayoutEffect(() => {
    dismissRef.current = onDismiss;
    ignoreRef.current = ignore;
  });

  useEffect(() => {
    if (!open) return;
    const inside = (target: Node) =>
      Boolean(ref?.current?.contains(target)) || (target instanceof Element && Boolean(ignoreRef.current?.(target)));
    const layer: Layer = {
      contains: layerRef ? (target) => Boolean(layerRef.current?.contains(target)) : inside,
      escape: dismissOnEscape,
    };
    const closeLayer = openLayer(layer);
    const onKey = (event: KeyboardEvent) => {
      if (!dismissOnEscape || event.key !== 'Escape' || !ownsEscape(layer, event)) return;
      event.preventDefault();
      dismissRef.current('escape');
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || inside(target)) return;
      // A press in an overlay opened on top of this one belongs to that overlay.
      if (inLayerAbove(layer, target)) return;
      if (behavior === 'consume' && !inOtherLayer(layer, target, { traps: false })) consumeActivation(event);
      dismissRef.current('pointer');
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Node && !inside(target)) dismissRef.current('focus');
    };
    window.addEventListener('keydown', onKey);
    if (outsidePress) window.addEventListener('pointerdown', onPointer, true);
    if (focusOutside) window.addEventListener('focusin', onFocus);
    return () => {
      closeLayer();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('focusin', onFocus);
    };
  }, [open, ref, behavior, dismissOnEscape, focusOutside, outsidePress, layerRef]);
}
