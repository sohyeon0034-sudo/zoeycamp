/** Tailwind is built into the bundle (no CDN), so the iOS app works offline. Same defaults the CDN used. */
module.exports = {
  content: ['./index.html', './*.tsx', './components/**/*.tsx', './services/**/*.ts'],
  theme: { extend: {} },
  plugins: [],
};
