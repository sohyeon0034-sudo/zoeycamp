/**
 * Small decorative light source. Real point lights are expensive (every light is evaluated for every pixel and
 * the island has dozens of lamps), so decor lights rely on their glowing (emissive) materials instead and this
 * renders nothing. Only a few key lights — campfire, lit tents, the sauna interior, the festoon string — stay real.
 */
export default function DecorLight(_props: Record<string, unknown>) {
  return null;
}
