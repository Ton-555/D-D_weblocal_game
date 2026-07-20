export function shouldSubmitOnEnter(event: {
  key: string;
  shiftKey: boolean;
}) {
  return event.key === "Enter" && !event.shiftKey;
}
