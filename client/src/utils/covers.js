export const DEFAULT_COVER = `${process.env.PUBLIC_URL}/no-cover.svg`;

export const useFallbackCover = (event) => {
  event.target.onerror = null;
  event.target.src = DEFAULT_COVER;
};
