/**
 * A chat tells the chat list that the signed-in person just sent a message, so the list can
 * show "You: …" and move that chat to the top without reloading. A window event keeps the
 * thread (page, mini window or sample chat) independent of whichever list is on screen.
 */
export type ChatSent = { conversationId: string; body: string; createdAt: string };

const EVENT = "unlockd:chat-sent";

export function announceSent(detail: ChatSent) {
  window.dispatchEvent(new CustomEvent<ChatSent>(EVENT, { detail }));
}

export function onSent(handler: (detail: ChatSent) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<ChatSent>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
