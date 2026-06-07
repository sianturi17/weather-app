export function formatDate(dateString: string) {
  const date = new Date(dateString);

  const options = {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  } as const;

  return date.toLocaleDateString("en-US", options);
}
