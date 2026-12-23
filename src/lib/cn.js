/* Joins class names, skipping empty ones. */
export const cn = (...names) => names.filter(Boolean).join(' ')
