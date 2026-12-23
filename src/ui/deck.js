/* A deck never runs out: `at` counts on past the last card, or below zero. */
export const wrap = (i, count) => ((i % count) + count) % count
/* which cards show, top first: the one being read and up to two waiting under it */
export const showing = (at, count) => Array.from({ length: Math.min(3, count) }, (_, d) => at + d)
