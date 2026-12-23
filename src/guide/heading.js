/* Says where the page is about to go, the moment it sets off. A section that holds still
   while its content changes can then change at once, instead of when the page arrives. */
const ears = new Set()
export const headFor = (y) => ears.forEach((f) => f(y))
export const onHeading = (f) => {
  ears.add(f)
  return () => ears.delete(f)
}
