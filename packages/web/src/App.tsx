import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PageShell } from "./components/PageShell.tsx";
import { KundliFormPage } from "./features/kundli/KundliFormPage.tsx";
import { KundliResultPage } from "./features/kundli/KundliResultPage.tsx";
import { KundliSessionProvider } from "./features/kundli/session.tsx";

export function App() {
  return (
    <KundliSessionProvider>
      <BrowserRouter>
        <PageShell>
          <Routes>
            <Route path="/" element={<KundliFormPage />} />
            <Route path="/kundli" element={<KundliResultPage />} />
          </Routes>
        </PageShell>
      </BrowserRouter>
    </KundliSessionProvider>
  );
}
