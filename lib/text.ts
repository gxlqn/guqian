export function excerpt(body: string, max = 96) {
  const first = body.split(/\n/).find((line) => line.trim()) ?? "";
  return first.length > max ? `${first.slice(0, max)}…` : first;
}

export function readMinutes(body: string) {
  return Math.max(1, Math.round(body.replace(/\s/g, "").length / 400));
}
