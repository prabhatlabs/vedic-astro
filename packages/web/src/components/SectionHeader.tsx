import { Eyebrow } from "./Eyebrow.tsx";
import { Heading } from "./Heading.tsx";
import { Text } from "./Text.tsx";

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  className = "",
}: SectionHeaderProps) {
  const classes = [align === "center" ? "mx-auto max-w-2xl text-center" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={classes}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Heading as="h2" size="section" className="mt-2">
        {title}
      </Heading>
      {description ? (
        <Text variant="description" className="mt-3">
          {description}
        </Text>
      ) : null}
    </div>
  );
}
