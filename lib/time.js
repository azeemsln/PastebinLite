export function nowMs(headers) {
  if (
    process.env.TEST_MODE === "1" &&
    headers.get("x-test-now-ms")
  ) {
    return Number(headers.get("x-test-now-ms"));
  }
  return Date.now();
}
