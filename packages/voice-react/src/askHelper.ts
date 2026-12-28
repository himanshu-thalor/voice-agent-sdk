// Asks our helper, which keeps the keys and passes the question on. Throws an error in plain words when it fails.
export async function askHelper(address: string, question: object = {}) {
  const response = await fetch(`/voice-api/${address}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(question),
  });
  const answer = await response.json().catch(() => ({ problem: "The voice helper is not running." }));
  if (answer.problem) throw new Error(answer.problem);
  return answer;
}
