import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@mantine/core/styles.css";
// The date pickers' own styles (DatePickerInput, DateInput, Calendar…), after
// core's, as Mantine's docs say. @mantine/dates is a dependency already.
import "@mantine/dates/styles.css";
import "../recursica_variables_scoped.css";
import "./recursica_fonts.css";
import "@recursica/adapter-mantine-v8/style.css";
import { MantineProvider } from "@mantine/core";
import { RecursicaThemeProvider } from "@recursica/adapter-mantine-v8";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
// The Forge export's manifest: components it configures (Pagination, for its
// Button variants) read it from RecursicaThemeProvider and throw without it.
import manifest from "../recursica_manifest.json";

// There is no real backend for these static prototypes — /api/* requests
// are always intercepted by MSW, in dev and in production builds alike.
async function enableMocking() {
  const { worker } = await import("./api/worker");
  return worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <MantineProvider>
        <RecursicaThemeProvider theme="light" manifest={manifest}>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
          </BrowserRouter>
        </RecursicaThemeProvider>
      </MantineProvider>
    </StrictMode>,
  );
});
