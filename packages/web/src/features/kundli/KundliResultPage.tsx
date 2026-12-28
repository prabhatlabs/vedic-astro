import { useEffect } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  LuBriefcase,
  LuCalendar,
  LuClock,
  LuHeart,
  LuHourglass,
  LuMapPin,
  LuOrbit,
  LuPlus,
  LuScrollText,
  LuSparkles,
  LuStore,
  LuSun,
} from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { Chip } from "../../components/Chip.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Ornament } from "../../components/Ornament.tsx";
import { Spinner } from "../../components/Spinner.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { formatDate, formatLocalDateTime } from "../../lib/format.ts";
import { BasicPanel } from "./BasicPanel.tsx";
import { ChartsPanel } from "./ChartsPanel.tsx";
import { DashaPanel } from "./DashaPanel.tsx";
import { LifeSectionPanel, type LifeSectionId } from "./LifeSectionPanel.tsx";
import { ReportPanel } from "./ReportPanel.tsx";
import { SummaryPanel } from "./SummaryPanel.tsx";
import { isLifeTabId, moreDetailsTarget, resolveKundliTab, type KundliTabId } from "./navigation.ts";
import { useKundliSession } from "./session.tsx";
import { Badge } from "../../components/Badge.tsx";

const TABS = [
  { id: "summary", label: "Summary", icon: <LuSparkles /> },
  { id: "basic", label: "Birth basics", icon: <LuScrollText /> },
  { id: "charts", label: "Charts", icon: <LuSun /> },
  { id: "dasha", label: "Life phases", icon: <LuHourglass /> },
  { id: "career", label: "Career", icon: <LuBriefcase /> },
  { id: "marriage", label: "Marriage", icon: <LuHeart /> },
  { id: "business", label: "Business", icon: <LuStore /> },
  { id: "future", label: "Future", icon: <LuSparkles /> },
  { id: "horoscope", label: "Horoscope", icon: <LuOrbit /> },
  { id: "report", label: "More Details", icon: <LuScrollText /> },
] as const;

type TabId = KundliTabId;

function isLifeSection(tab: TabId): tab is LifeSectionId {
  return isLifeTabId(tab);
}

export function KundliResultPage() {
  const { form, chart, insight, insightError, insightLoading, loadInsights, reset } = useKundliSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab: TabId = resolveKundliTab(tabParam);
  const goToTab = (next: TabId) => {
    setParams({ tab: next });
  };

  useEffect(() => {
    if (chart) void loadInsights();
  }, [chart, loadInsights]);

  if (!chart) {
    return <Navigate to="/" replace />;
  }

  const local = formatLocalDateTime(chart.birth_input.local_datetime);

  return (
    <div className="grid min-w-0 gap-6 pb-4">
      <div className="animate-fade-up flex flex-col items-center gap-5 text-center">
        <Ornament />
        <Eyebrow>Janam Kundli</Eyebrow>
        <Heading as="h1" size="page" className="max-w-full break-words">
          {form.full_name}&apos;s Kundli
        </Heading>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-secondary-fg">
          <Chip icon={<LuCalendar className="text-accent-text" />}>{formatDate(local.date)}</Chip>
          <Chip icon={<LuClock className="text-accent-text" />}>{local.time}</Chip>
          <Chip icon={<LuMapPin className="shrink-0 text-accent-text" />} className="max-w-full">
            <span className="truncate">{form.place_of_birth}</span>
          </Chip>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              reset();
              navigate("/");
            }}
          >
            <LuPlus />
            New Kundli
          </Button>
          {tab !== "report" ? (
            <Button type="button" variant="secondary" onClick={() => goToTab(moreDetailsTarget())}>
              <LuScrollText />
              More details
            </Button>
          ) : null}
        </div>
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

      {tab === "summary" ? (
        <SummaryPanel timeZone={chart.birth_input.timezone} onNavigate={goToTab} />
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
