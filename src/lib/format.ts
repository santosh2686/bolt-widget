// The follow-up chip that ends a conversation (shown as an outlined chip, answered with the end state).
export const END_CHAT = "That's all, thanks";

export const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// "407-555-0100" -> "tel:4075550100"
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
