import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { PageShell } from "./components/PageShell.tsx";
import { KundliFormPage } from "./features/kundli/KundliFormPage.tsx";
import { KundliResultPage } from "./features/kundli/KundliResultPage.tsx";
import { KundliSessionProvider } from "./features/kundli/session.tsx";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <KundliSessionProvider>
      <BrowserRouter>
        <ScrollToTop />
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
