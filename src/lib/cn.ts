/** Joins class names, skipping falsy ones. Stands in for clsx + tailwind-merge, since Selah has no Tailwind. */
export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');
