/* Standalone entry for the published QFT page (served at <base>qft/).
 *
 * Renders the exact same QFT page as the training app. The page is stateless —
 * no sign-in, no saved progress — so there is no shell to build: the component
 * is imported from the app source, so the two builds cannot drift.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import QFT from "../../app/src/sections/QFT";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QFT />
  </StrictMode>,
);
