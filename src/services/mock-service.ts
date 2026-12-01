export const mockDelay = (milliseconds = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));
