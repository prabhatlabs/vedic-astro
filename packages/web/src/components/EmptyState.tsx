import type { ReactNode } from "react";
import { Heading } from "./Heading.tsx";
import { Text } from "./Text.tsx";

type EmptyStateProps = {
  title?: string;
  message: string;
  action?: ReactNode;
  variant?: "panel" | "inline";
};

export function EmptyState({ title, message, action, variant = "panel" }: EmptyStateProps) {
  if (variant === "inline") {
    return <Text variant="muted">{message}</Text>;
  }

  return (
    <div className="rounded-2xl border border-dashed border-accent-soft bg-surface-bg px-6 py-12 text-center">
      {title ? (
        <Heading as="h2" size="state">
          {title}
        </Heading>
      ) : null}
      <Text variant="muted" className="mx-auto mt-2 max-w-md">
        {message}
      </Text>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
