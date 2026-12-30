export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mialfombra-chat";

export const OPEN_CHAT_EVENT = "mialfombra-open-chat";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToSimulator() {
  if (typeof window === "undefined") return;
  const el = document.getElementById("simulador");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/simulador-medidas-alfombra/";
  }
}
