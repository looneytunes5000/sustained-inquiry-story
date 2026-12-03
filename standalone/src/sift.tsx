/* Standalone entry for the published SIFT simulator (served at <base>sift/).
 *
 * Renders the same full-height wrapper as the training app, which mounts
 * sift.html — copied here from ../app/public by publicDir — in an iframe. The
 * component is imported from the app source, so the two builds cannot drift.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import Sift from "../../app/src/sections/Sift";

/* The landing links straight into a mission as <base>sift/?mission=beach. */
const mission = new URLSearchParams(location.search).get("mission") === "beach" ? "beach" : undefined;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Sift mission={mission} />
  </StrictMode>,
);
