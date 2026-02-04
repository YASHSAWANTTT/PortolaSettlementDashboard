export async function clearFunds(transactionId: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  if (Math.random() < 0.1) {
    throw new Error("Simulated failure");
  }
}
