let selectedVoice: SpeechSynthesisVoice | null = null;

function loadFemaleVoice() {
  const voices = speechSynthesis.getVoices();

  selectedVoice =
    voices.find(v => v.name.toLowerCase().includes("female")) ||
    voices.find(v => v.name.toLowerCase().includes("woman")) ||
    voices.find(v => v.lang === "en-US") ||
    voices[0];
}

if (typeof window !== "undefined") {
  speechSynthesis.onvoiceschanged = loadFemaleVoice;
}

export function speak(text: string, muted: boolean) {
  if (muted || !text) return;

  speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);
  utter.voice = selectedVoice;
  utter.rate = 0.95;
  utter.pitch = 1.1;
  utter.volume = 1;

  speechSynthesis.speak(utter);
}
