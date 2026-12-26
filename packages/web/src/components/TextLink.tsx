import type { AnchorHTMLAttributes, ReactNode } from "react";

type TextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
};

export function TextLink({ className = "", children, ...props }: TextLinkProps) {
  return (
    <a className={`transition hover:text-primary-text ${className}`} {...props}>
      {children}
    </a>
  );
}
