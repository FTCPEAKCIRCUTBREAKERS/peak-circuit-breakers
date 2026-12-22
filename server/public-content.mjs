/**
 * Public content rules shared by the Express server and scripts/export-public.mjs.
 */

/** Public-safe rows from the full database. Private-only tables are not included. */
function publicTables(db) {
  return {
    events: (db.events || []).filter((e) => e.is_public === true),
    match_results: db.match_results || [],
    build_log: (db.build_log || []).filter((b) => b.is_public === true),
    programs: (db.programs || [])
      .filter((p) => p.is_public === true)
      .map(({ full_code: _fullCode, ...p }) => p),
    members: (db.members || []).filter((m) => m.is_active !== false),
    seasons: db.seasons || [],
    robot_specs: (db.robot_specs || []).filter((r) => r.is_public !== false),
    subsystems: (db.subsystems || []).filter((r) => r.is_public !== false),
    awards: db.awards || [],
    tags: db.tags || [],
    site_settings: db.site_settings || [],
    journal_posts: (db.journal_posts || []).filter((j) => j.is_published !== false),
    media_items: (db.media_items || []).filter((m) => m.is_public !== false),
    outreach_events: (db.outreach_events || []).filter((o) => o.is_public === true),
    alumni: db.alumni || [],
  };
}

/** Starter database with public rows only. Private tables stay empty. */
export function buildPublicSeed(db) {
  const rows = publicTables(db);
  return {
    tasks: [],
    meetings: [],
    attendance: [],
    events: rows.events,
    match_results: rows.match_results,
    build_log: rows.build_log,
    programs: rows.programs,
    members: rows.members,
    seasons: rows.seasons,
    robot_specs: rows.robot_specs,
    subsystems: rows.subsystems,
    awards: rows.awards,
    tags: rows.tags,
    site_settings: rows.site_settings,
    journal_posts: rows.journal_posts,
    judge_qa: [],
    media_items: rows.media_items,
    outreach_events: rows.outreach_events,
    alumni: rows.alumni,
    parts_inventory: [],
    scouting_teams: [],
    budget_entries: [],
    alliance_codes: [],
    alliance_submissions: [],
    sessions: [],
  };
}

/** Build the public content payload from a full database object. */
export function buildPublicContent(db) {
  const rows = publicTables(db);
  const settings = Object.fromEntries(rows.site_settings.map((row) => [row.id, row.value]));
  return {
    seasons: rows.seasons,
    members: [...rows.members].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
    robot_specs: rows.robot_specs,
    subsystems: rows.subsystems,
    programs: [...rows.programs].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
    tags: rows.tags,
    site: rows.site_settings,
    awards: rows.awards,
    sponsors: Array.isArray(settings.sponsors?.items) ? settings.sponsors.items : [],
    gallery: [...rows.media_items]
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
      .map((m) => ({
        id: m.id,
        season_id: m.season_id ?? null,
        title: m.title,
        caption: m.caption ?? "",
        url: m.url,
        thumb_url: m.thumb_url || m.url,
        kind: m.kind || "image",
        tag_ids: m.tag_ids || [],
        display_order: m.display_order ?? 0,
        created_at: m.created_at,
      })),
    outreach: rows.outreach_events,
    journal: [...rows.journal_posts].sort((a, b) =>
      String(b.published_at || "").localeCompare(String(a.published_at || "")),
    ),
    match_results: rows.match_results,
    build_log: [...rows.build_log].sort((a, b) => {
      if (!a.milestone_date && !b.milestone_date) return 0;
      if (!a.milestone_date) return -1;
      if (!b.milestone_date) return 1;
      return b.milestone_date.localeCompare(a.milestone_date);
    }),
    alumni: rows.alumni,
    events: [...rows.events].sort((a, b) => String(a.event_date).localeCompare(String(b.event_date))),
  };
}
