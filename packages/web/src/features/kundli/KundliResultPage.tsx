import { useEffect } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../../components/Button.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Spinner } from "../../components/Spinner.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { formatDate, formatLocalDateTime } from "../../lib/format.ts";
import { BasicPanel } from "./BasicPanel.tsx";
import { ChartsPanel } from "./ChartsPanel.tsx";
import { DashaPanel } from "./DashaPanel.tsx";
import { LifeSectionPanel, type LifeSectionId } from "./LifeSectionPanel.tsx";
import { ReportPanel } from "./ReportPanel.tsx";
import { useKundliSession } from "./session.tsx";

const TABS = [
  { id: "basic", label: "Basic" },
  { id: "charts", label: "Charts" },
  { id: "dasha", label: "Dasha" },
  { id: "career", label: "Career" },
  { id: "marriage", label: "Marriage" },
  { id: "business", label: "Business" },
  { id: "future", label: "Future" },
  { id: "horoscope", label: "Horoscope" },
  { id: "report", label: "Free Report" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const LIFE_SECTIONS = new Set<TabId>(["career", "marriage", "business", "future", "horoscope"]);

function isTabId(value: string | null): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

function isLifeSection(tab: TabId): tab is LifeSectionId {
  return LIFE_SECTIONS.has(tab);
}

export function KundliResultPage() {
  const { form, chart, insight, insightError, insightLoading, loadInsights, reset } = useKundliSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab: TabId = isTabId(tabParam) ? tabParam : "basic";

  useEffect(() => {
    if (chart) void loadInsights();
  }, [chart, loadInsights]);

  if (!chart) {
    return <Navigate to="/" replace />;
  }

  const local = formatLocalDateTime(chart.birth_input.local_datetime);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-4xl text-maroon sm:text-5xl">{form.full_name}&apos;s Kundli</h1>
        <p className="text-sm text-muted">
          {formatDate(local.date)} · {local.time} · {form.place_of_birth}
        </p>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            reset();
            navigate("/");
          }}
        >
          New Kundli
        </Button>
      </div>

      <Tabs
        tabs={[...TABS]}
        value={tab}
        onChange={(next) => {
          setParams({ tab: next });
        }}
      />

      {insightLoading ? <Spinner label="Preparing readings for every section..." /> : null}
      {insightError ? (
        <div className="grid gap-3">
          <ErrorBanner title="The readings could not be prepared" message={insightError} />
          <div className="flex justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                void loadInsights(true);
              }}
            >
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {tab === "basic" ? <BasicPanel form={form} chart={chart} /> : null}
      {tab === "charts" ? <ChartsPanel chart={chart} /> : null}
      {tab === "dasha" ? <DashaPanel chart={chart} /> : null}
      {isLifeSection(tab) ? <LifeSectionPanel chart={chart} section={tab} /> : null}
      {tab === "report" ? (
        <ReportPanel chart={chart} insight={insight} insightLoading={insightLoading} />
      ) : null}
    </div>
  );
}
