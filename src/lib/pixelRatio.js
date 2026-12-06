export const currentPixelRatio = () => Math.min(2, window.devicePixelRatio || 1);

// devicePixelRatio can change without any CSS resize (window moved to another
// display, external monitor sleeping), so ResizeObserver alone won't catch it.
export function onPixelRatioChange(callback) {
  let query;
  const handleChange = () => {
    callback();
    listen();
  };
  const listen = () => {
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener("change", handleChange, { once: true });
  };
  listen();
  return () => query.removeEventListener("change", handleChange);
}
