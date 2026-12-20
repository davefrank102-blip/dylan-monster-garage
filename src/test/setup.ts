import '@testing-library/jest-dom/vitest'

if (!window.speechSynthesis) {
  Object.defineProperty(window, 'speechSynthesis', {
    value: {
      speak: () => undefined,
      cancel: () => undefined,
      getVoices: () => [],
    },
  })
}
