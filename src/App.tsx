import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./theme";
import { ContentProvider } from "./context/ContentContext";
import { PublicShell } from "./components/PublicShell";
import { HomePage } from "./pages/Home";
import { TeamPage } from "./pages/Team";
import { RobotPage } from "./pages/Robot";
import { CodingPage } from "./pages/Coding";
import { SeasonsPage } from "./pages/Seasons";
import { SchedulePage } from "./pages/Schedule";
import { RecordPage } from "./pages/Record";
import { BuildLogPage } from "./pages/BuildLog";
import { JournalPage } from "./pages/Journal";
import { JournalPostPage } from "./pages/JournalPost";
import { AwardsPage } from "./pages/Awards";
import { GalleryPage } from "./pages/Gallery";
import { AlumniPage } from "./pages/Alumni";
import { AllianceBoardPage } from "./pages/AllianceBoard";
import { NotFoundPage } from "./pages/NotFound";
import { HqAuthProvider } from "./hq/HqAuthContext";
import { HqLoginPage } from "./hq/HqLogin";
import { HqLayout } from "./hq/HqLayout";
import { DashboardPage } from "./hq/pages/Dashboard";
import { MeetingsEditPage, ResultsEditPage, ScheduleEditPage, TasksEditPage } from "./hq/pages/Planning";
import { HomeEditPage, ProgramsEditPage, RobotEditPage, TeamEditPage } from "./hq/pages/TeamPages";
import {
  AllianceEditPage,
  AlumniEditPage,
  AwardsEditPage,
  BuildLogEditPage,
  ExecPage,
  GalleryEditPage,
  JournalEditPage,
  JudgeQaEditPage,
  OutreachEditPage,
  ScoutingEditPage,
} from "./hq/pages/ContentPages";
import { BudgetEditPage, PartsEditPage, SplatPage, TelemetryPage } from "./hq/pages/Tools";
import { StaticHqNotice } from "./hq/StaticHqNotice";
import { BASE_PATH, HAS_API } from "./lib/config";

const basename = BASE_PATH.replace(/\/$/, "") || "/";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename={basename}>
        <ContentProvider>
          <Routes>
            <Route element={<PublicShell />}>
              <Route index element={<HomePage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/robot" element={<RobotPage />} />
              <Route path="/coding" element={<CodingPage />} />
              <Route path="/seasons" element={<SeasonsPage />} />
              <Route path="/awards" element={<AwardsPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/journal/:slug" element={<JournalPostPage />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/build-log" element={<BuildLogPage />} />
              <Route path="/record" element={<RecordPage />} />
              <Route path="/alliance/:code" element={<AllianceBoardPage />} />
            </Route>

            {HAS_API ? (
              <>
                <Route
                  path="/hq/login"
                  element={
                    <HqAuthProvider>
                      <HqLoginPage />
                    </HqAuthProvider>
                  }
                />

                <Route path="/hq" element={<HqLayout />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="tasks" element={<TasksEditPage />} />
                  <Route path="meetings" element={<MeetingsEditPage />} />
                  <Route path="schedule" element={<ScheduleEditPage />} />
                  <Route path="results" element={<ResultsEditPage />} />
                  <Route path="build-log" element={<BuildLogEditPage />} />
                  <Route path="programs" element={<ProgramsEditPage />} />
                  <Route path="team" element={<TeamEditPage />} />
                  <Route path="robot" element={<RobotEditPage />} />
                  <Route path="home" element={<HomeEditPage />} />
                  <Route path="exec" element={<ExecPage />} />
                  <Route path="splat" element={<SplatPage />} />
                  <Route path="awards" element={<AwardsEditPage />} />
                  <Route path="gallery" element={<GalleryEditPage />} />
                  <Route path="alliance" element={<AllianceEditPage />} />
                  <Route path="scouting" element={<ScoutingEditPage />} />
                  <Route path="telemetry" element={<TelemetryPage />} />
                  <Route path="outreach" element={<OutreachEditPage />} />
                  <Route path="journal" element={<JournalEditPage />} />
                  <Route path="judge-qa" element={<JudgeQaEditPage />} />
                  <Route path="alumni" element={<AlumniEditPage />} />
                  <Route path="parts" element={<PartsEditPage />} />
                  <Route path="budget" element={<BudgetEditPage />} />
                  <Route path="*" element={<Navigate to="/hq" replace />} />
                </Route>
              </>
            ) : (
              <Route element={<PublicShell />}>
                <Route path="/hq/*" element={<StaticHqNotice />} />
              </Route>
            )}

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ContentProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
