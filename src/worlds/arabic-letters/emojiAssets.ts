/** Maps an emoji string to its bundled Twemoji PNG; no runtime network request is needed. */
export function getEmojiAssetPath(emoji: string): string {
  const code = Array.from(emoji)
    .map((character) =>
      character.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')
    )
    .join('-')
    .toLowerCase();
  return `/assets/emoji/${code}.png`;
}
