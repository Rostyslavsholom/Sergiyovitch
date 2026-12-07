export function coverSrcset(data: { coverImage: string; assetCredits: {file: string}[] }) {
  const base = data.coverImage.slice(0, data.coverImage.lastIndexOf('/') + 1);
  if (!data.assetCredits.some(asset => asset.file === 'cover-640.webp')) return undefined;
  return `${base}cover-640.webp 640w, ${base}cover-960.webp 960w, ${data.coverImage} 1600w`;
}
