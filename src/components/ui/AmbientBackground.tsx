/**
 * The site-wide backdrop: the theme colour, one soft warm glow at the top and
 * a faint dot grid. Pure CSS (see `.ambient` in globals.css), fixed behind
 * every page, and it follows the dark / light theme.
 */
export default function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden>
      <div className="ambient__dots" />
    </div>
  );
}
