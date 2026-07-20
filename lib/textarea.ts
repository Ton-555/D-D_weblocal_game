export function getTextareaHeight(
  scrollHeight: number,
  minHeight: number,
  maxHeight: number,
) {
  return Math.min(Math.max(scrollHeight, minHeight), maxHeight);
}
