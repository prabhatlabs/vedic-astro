import { useLocation } from "react-router-dom";
import { Brand } from "./Brand.tsx";
import { ButtonLink } from "./Button.tsx";
import { TextLink } from "./TextLink.tsx";

export function SiteHeader() {
  const location = useLocation();
  const onHome = location.pathname === "/";

  return (
    <header className="sticky top-0 z-30 border-b border-secondary-border/70 bg-page-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Brand />

        <div className="flex items-center gap-4">
          <nav className="hidden items-center gap-4 text-sm text-secondary-fg md:flex">
            <TextLink href={onHome ? "#how-it-works" : "/#how-it-works"}>How it works</TextLink>
            <TextLink href={onHome ? "#included" : "/#included"}>Includes</TextLink>
          </nav>
          <ButtonLink href={onHome ? "#birth-form" : "/"} size="sm">
            {onHome ? "Create Kundli" : "New Kundli"}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
