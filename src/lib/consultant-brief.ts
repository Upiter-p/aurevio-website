/** Keep the latest unsent customer message in the reviewed proposal, including after an AI failure.
 *  The customer sees and can edit this text before explicitly giving consent and submitting.
 */
export function buildReviewedBrief(messages: readonly {role: "user" | "assistant"; content: string}[], draft: string, prefix: string): string {
 const entries = messages.filter(message => message.role === "user").map(message => message.content.trim()).filter(Boolean);
 if (draft.trim()) entries.push(draft.trim());
 if (!entries.length) return "";
 const heading = prefix + "\n\n";
 const available = Math.max(0, 1800 - heading.length);
 const body = entries.join("\n\n");
 // A long conversation must not discard the latest customer request.
 return heading + (body.length <= available ? body : "…"+body.slice(-(available-1)));
}
