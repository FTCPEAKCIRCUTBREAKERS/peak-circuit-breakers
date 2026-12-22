import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  Code2,
  ExternalLink,
  ListChecks,
  Play,
  Users,
} from "lucide-react";
import { useHqAuth } from "../HqAuthContext";
import { useHqData } from "../HqDataContext";
import { HqButton, HqCard } from "../ui";
import { formatDate, todayInput } from "../../lib/utils";

const publicPages = [
  { label: "Home", to: "/" },
  { label: "Team", to: "/team" },
  { label: "Robot", to: "/robot" },
  { label: "Coding", to: "/coding" },
  { label: "Past Seasons", to: "/seasons" },
  { label: "Awards", to: "/awards" },
  { label: "Gallery", to: "/gallery" },
  { label: "Schedule", to: "/schedule" },
  { label: "Journal", to: "/journal" },
  { label: "Build Log", to: "/build-log" },
  { label: "Match Record", to: "/record" },
  { label: "Alumni", to: "/alumni" },
];

export function DashboardPage() {
  const { session } = useHqAuth();
  const { data, createRow } = useHqData();
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  if (!data) return null;

  const openTasks = data.tasks.filter((task) => task.status !== "done");
  const upcoming = data.events
    .filter((event) => new Date(event.event_date).getTime() >= Date.now() - 12 * 36e5)
    .sort((a, b) => +new Date(a.event_date) - +new Date(b.event_date));
  const recentMeetings = [...data.meetings]
    .sort(
      (a, b) =>
        String(b.created_at || "").localeCompare(String(a.created_at || "")) ||
        String(b.meeting_date || "").localeCompare(String(a.meeting_date || "")),
    )
    .slice(0, 3);
  const team = [...data.members].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  const now = new Date();

  const stats = [
    { label: "Open Tasks", value: openTasks.length, icon: ListChecks, to: "/hq/tasks" },
    { label: "Upcoming", value: upcoming.length, icon: CalendarDays, to: "/hq/schedule" },
    { label: "Meetings Logged", value: data.meetings.length, icon: BookOpen, to: "/hq/meetings" },
    { label: "Programs", value: data.programs.length, icon: Code2, to: "/hq/programs" },
  ];

  async function startMeeting() {
    setStarting(true);
    try {
      const date = todayInput();
      const [y, m, d] = date.split("-").map(Number);
      const title = `Meeting ${m}/${d}/${y}`;
      const row = await createRow("meetings", {
        meeting_date: date,
        title,
        notes: "",
        tag_ids: [],
        created_by: session?.member_name || "Team HQ",
      });
      navigate(`/hq/meetings?open=${row.id}`);
    } catch {
      // Toast already shown.
    } finally {
      setStarting(false);
    }
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
          Welcome back, <span className="text-gradient">{session?.member_name}</span>
        </h1>
        <p className="mt-1.5 text-base text-muted-foreground">
          {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <HqButton className="mt-4" onClick={() => void startMeeting()} disabled={starting}>
          <Play size={15} aria-hidden="true" /> {starting ? "Starting..." : "Start Meeting"}
        </HqButton>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.to}>
              <HqCard className="h-full p-5 transition hover:border-primary/50">
                <Icon className="mb-3 text-primary" size={20} aria-hidden="true" />
                <div className="font-display text-4xl font-bold text-foreground">{stat.value}</div>
                <div className="mt-1 font-display text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                  {stat.label}
                </div>
              </HqCard>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <HqCard className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <ListChecks size={18} className="text-primary" aria-hidden="true" /> Open Tasks
            </h2>
            <Link to="/hq/tasks" className="font-display text-[11px] uppercase tracking-wider text-primary hover:underline">
              View all →
            </Link>
          </div>
          {openTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">All caught up. No open tasks.</p>
          ) : (
            <div className="space-y-2">
              {openTasks.slice(0, 6).map((task) => (
                <Link
                  key={task.id}
                  to="/hq/tasks"
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/40 bg-background/40 px-4 py-3 transition hover:border-primary/40"
                >
                  <span className="truncate text-sm text-foreground">{task.title}</span>
                  <span className="shrink-0 rounded-md bg-primary/15 px-2 py-0.5 font-display text-[9px] uppercase tracking-wider text-primary">
                    {task.status === "doing" ? "Doing" : task.status === "todo" ? "To do" : task.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </HqCard>

        <HqCard className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <CalendarDays size={18} className="text-primary" aria-hidden="true" /> Upcoming
            </h2>
            <Link to="/hq/schedule" className="font-display text-[11px] uppercase tracking-wider text-primary hover:underline">
              View all →
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming events.</p>
          ) : (
            <div className="space-y-2">
              {upcoming.slice(0, 4).map((event) => {
                const days = Math.ceil((new Date(event.event_date).getTime() - Date.now()) / 864e5);
                return (
                  <Link
                    key={event.id}
                    to="/hq/schedule"
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/40 bg-background/40 px-4 py-3 transition hover:border-primary/40"
                  >
                    <span>
                      <span className="block text-sm text-foreground">{event.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(event.event_date)} · {event.event_type || "other"}
                      </span>
                    </span>
                    <span className="shrink-0 font-display text-sm text-primary">
                      {days <= 0 ? "Today" : `${days}d`}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </HqCard>

        <HqCard className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <BookOpen size={18} className="text-primary" aria-hidden="true" /> Recent Meetings
            </h2>
            <Link to="/hq/meetings" className="font-display text-[11px] uppercase tracking-wider text-primary hover:underline">
              View all →
            </Link>
          </div>
          {recentMeetings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No meetings logged yet.</p>
          ) : (
            <div className="space-y-2">
              {recentMeetings.map((meeting) => (
                <Link
                  key={meeting.id}
                  to={`/hq/meetings?open=${meeting.id}`}
                  className="block rounded-xl border border-border/40 bg-background/40 px-4 py-3 transition hover:border-primary/40"
                >
                  <span className="block text-sm text-foreground">{meeting.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(meeting.created_at || meeting.meeting_date)}
                    {meeting.created_by ? ` · by ${meeting.created_by}` : ""}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </HqCard>

        <HqCard className="p-5">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold">
            <Users size={18} className="text-primary" aria-hidden="true" /> Team ({team.length})
          </h2>
          <div className="space-y-2.5">
            {team.map((member) => (
              <div key={member.id} className="flex items-start justify-between gap-4 text-sm">
                <span className="min-w-0 flex-1 break-words text-foreground">
                  {member.name}
                  {member.is_active === false && <span className="ml-2 text-[10px] uppercase text-muted-foreground">inactive</span>}
                </span>
                <span className="min-w-0 flex-1 text-right text-xs text-muted-foreground">{member.role}</span>
              </div>
            ))}
          </div>
        </HqCard>

        <HqCard className="p-5 xl:col-span-2">
          <h2 className="mb-1 flex items-center gap-2 font-display text-xl font-bold">
            <ExternalLink size={18} className="text-primary" aria-hidden="true" /> All Public Pages
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Every page on the public site, including ones not in the main menu.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {publicPages.map((page) => (
              <Link
                key={page.to}
                to={page.to}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/40 bg-background/40 px-3.5 py-2.5 text-sm text-foreground transition hover:border-primary/50 hover:text-primary"
              >
                {page.label}
                <ExternalLink size={12} className="text-muted-foreground" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Alliance strategy boards live at /alliance/CODE — generate and share codes in{" "}
            <Link to="/hq/alliance" className="text-primary hover:underline">
              Alliance Board
            </Link>
            .
          </p>
        </HqCard>
      </div>
    </>
  );
}
