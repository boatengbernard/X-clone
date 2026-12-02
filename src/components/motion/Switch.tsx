// Adapted from beui.dev/components/motion/switch.
// Tailwind classes are replaced with plain CSS classes (see "Switch" in
// index.css) so it uses Selah's tokens without adding Tailwind.

import { animate, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useSound } from '../../lib/sound';
import { toggleOffSound, toggleOnSound } from '../../lib/sounds/toggle';

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

// Heavy, deliberate thumb - high mass keeps the travel weighty without wobble.
const THUMB_SPRING = { type: 'spring', stiffness: 800, damping: 80, mass: 4 } as const;

export interface SwitchProps {
  /** Whether the switch is on. */
  checked: boolean;
  /** Called with the new state when the switch is toggled. */
  onCheckedChange: (checked: boolean) => void;
  /** Dims the switch and stops it from toggling. */
  disabled?: boolean;
  /** Visible text beside the switch, also its accessible name. */
  label?: ReactNode;
  /** Accessible name when there is no visible `label`. */
  ariaLabel?: string;
  /** Play a rising blip on, a falling one off. Off by default; a `SoundProvider` can mute it app-wide. */
  sound?: boolean;
  /** Id for the switch button, so a form error can point at it. */
  id?: string;
  /** Classes added to the root element. */
  className?: string;
}

export function Switch({ checked, onCheckedChange, disabled, label, ariaLabel, sound = false, id: idProp, className }: SwitchProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const playOn = useSound(toggleOnSound, { enabled: sound });
  const playOff = useSound(toggleOffSound, { enabled: sound });
  const thumbRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [isPressed, setIsPressed] = useState(false);

  // Disabled shake feedback when pressed.
  useEffect(() => {
    if (!thumbRef.current || reduce) return;
    if (disabled && isPressed) {
      animate(thumbRef.current, { x: [0, -2, 2, -1, 0] }, { delay: 0.2, duration: 0.6 });
    }
  }, [disabled, isPressed, reduce]);

  const squish = !disabled && isPressed && !reduce;

  return (
    <MotionConfig transition={reduce ? { duration: 0 } : THUMB_SPRING}>
      <span className={cn('sw', className)}>
        <motion.button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={ariaLabel}
          disabled={disabled}
          onClick={() => {
            if (disabled) return;
            if (checked) playOff();
            else playOn();
            onCheckedChange(!checked);
          }}
          onPointerDown={() => setIsPressed(true)}
          onPointerUp={() => setIsPressed(false)}
          onPointerLeave={() => setIsPressed(false)}
          initial={false}
          data-state={checked ? 'checked' : 'unchecked'}
          className={cn('sw-track', checked && 'on')}
        >
          <motion.div ref={thumbRef} layout animate={{ scale: squish ? 0.9 : 1 }} className="sw-thumb">
            {/* Stretch toward the destination while active. */}
            <div className={cn('sw-thumb-inner', squish && (checked ? 'squish-left' : 'squish-right'))} />
          </motion.div>
        </motion.button>
        {label ? (
          <label htmlFor={id} className="sw-label">
            {label}
          </label>
        ) : null}
      </span>
    </MotionConfig>
  );
}
