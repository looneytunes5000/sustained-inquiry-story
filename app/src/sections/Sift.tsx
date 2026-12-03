/* /sift — the SIFT simulator, as its own destination alongside /story and /qft.
 *
 * sift.html is a self-contained static page with its own styles and script, and
 * it owns the viewport: the coach column is position:sticky, go() calls
 * window.scrollTo, and the guided tour plus the mobile mission layout are run
 * by body classes. Mounting it as a full-height iframe with its own scroll
 * keeps all of that intact. Its only outbound link is "./", so "All activities"
 * returns to whichever build served it.
 */
import { assetUrl } from "../data/asset";

export default function Sift({ mission }: { mission?: "beach" }) {
  return (
    <main className="h-dvh w-full">
      <iframe
        src={assetUrl(mission ? `/sift.html?mission=${mission}` : "/sift.html")}
        title="SIFT Search Simulator"
        className="block size-full border-0"
      />
    </main>
  );
}
