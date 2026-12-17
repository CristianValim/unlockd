/** CSS object-position for a thumbnail's focal point (percent; centre by default). */
export function focusPos(x?: number | null, y?: number | null): string {
  return `${x ?? 50}% ${y ?? 50}%`;
}
