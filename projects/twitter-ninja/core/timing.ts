/** Keep most waits near the midpoint, with occasional shorter and longer waits. */
export function randomMs(min: number, max: number): number {
   const fraction = (Math.random() + Math.random()) / 2;
   return min + Math.round(fraction * (max - min));
}
