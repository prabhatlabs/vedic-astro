import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../../components/Button.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { formatDate, formatLocalDateTime } from "../../lib/format.ts";
import { BasicPanel } from "./BasicPanel.tsx";
import { ChartsPanel } from "./ChartsPanel.tsx";
import { DashaPanel } from "./DashaPanel.tsx";
import { ReportPanel } from "./ReportPanel.tsx";
import { useKundliSession } from "./session.tsx";

const TABS = [
  { id: "basic", label: "Basic" },
  { id: "charts", label: "Charts" },
  { id: "dasha", label: "Dasha" },
  { id: "report", label: "Free Report" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function isTabId(value: string | null): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

export function KundliResultPage() {
  const { form, chart, insight, insightError, insightLoading, loadInsight, reset } = useKundliSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab: TabId = isTabId(tabParam) ? tabParam : "basic";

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

      {tab === "basic" ? <BasicPanel form={form} chart={chart} /> : null}
      {tab === "charts" ? <ChartsPanel chart={chart} /> : null}
      {tab === "dasha" ? <DashaPanel chart={chart} /> : null}
      {tab === "report" ? (
        <ReportPanel
          chart={chart}
          insight={insight}
          insightError={insightError}
          insightLoading={insightLoading}
          onLoad={loadInsight}
        />
      ) : null}
    </div>
  );
}
