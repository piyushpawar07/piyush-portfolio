import type { ProjectSlug } from './projects'

type Study = {
  problem: string
  nodes: [string, string][]
  decisions: [string, string][]
}

export const studies = {
  techcrm: {
    problem: 'A sales team has to decide which leads need attention, record what happened in a meeting and move qualified opportunities through the pipeline. Each handoff can mean entering the same details again.',
    nodes: [
      ['React', 'Sales teams use the TypeScript interface to manage leads, accounts and opportunities.'],
      ['Spring Boot', 'The Java REST API coordinates CRM updates and exposes records to workflow integrations.'],
      ['PostgreSQL', 'The backend persists customer and sales records through JPA. Flyway manages schema changes.'],
      ['SAP automation', 'SAP Build Process Automation connects to CRM REST endpoints for validation, scheduling and proposal tasks.'],
      ['AI services', 'The team uses language model adapters for lead scoring and meeting analysis, with a separate XGBoost model for deal scoring.'],
    ],
    decisions: [
      ['Validate before scheduling', 'The simulator illustrates a workflow boundary. A missing email sends the example lead for review before scheduling. A qualified opportunity can proceed to a proposal draft.'],
      ['Keep meeting notes available', 'The team’s backend saves a meeting write-up even when analysis is unavailable. My GenAI contribution was limited to integration support.'],
    ],
  },
  'yadav-health-diagnostics': {
    problem: 'Patients need to compare tests and packages, choose a collection location and retrieve reports. The lab needs to keep the schedule within capacity even when patients book the same test twice.',
    nodes: [
      ['React + TypeScript', 'Patients browse tests, select packages and choose a lab visit or home collection.'],
      ['Express API', 'Node.js routes handle booking requests, pricing and report management.'],
      ['MongoDB', 'The application stores account, test and booking data for the patient and administrator workflows.'],
      ['JWT access', 'Middleware verifies the token and reads the current account role before granting administrator access.'],
      ['Leaflet + GPS', 'The home collection flow lets patients select a location on a map. Telegram alerts notify staff about home visits.'],
    ],
    decisions: [
      ['Price on the server', 'The API resolves test identifiers against the catalog and calculates the total. Package pricing comes from the server, so an edited browser value cannot set the booking price.'],
      ['Protect the schedule', 'Before accepting a booking, the API checks for overlapping tests on the same date and applies the configured booking limits. Administrators manage digital reports for patients to access later.'],
    ],
  },
  moodify: {
    problem: 'Choosing a track can start with a simple cue. Moodify uses a visible expression to suggest music. An expression alone cannot establish someone’s emotional state or medical condition.',
    nodes: [
      ['React Context', 'React Context shares authentication and song state between the interface and its controls.'],
      ['Express API', 'The Node.js backend accepts a mood label and queries the catalog for matching songs.'],
      ['MongoDB', 'Song documents associate tracks with mood labels. ImageKit handles uploads for tracks and artwork.'],
      ['MediaPipe', 'In the original app, facial expression analysis supplies a recommendation cue. This silent demo uses manual selections.'],
      ['JWT + Redis', 'Logout adds the token to a Redis blocklist. Authentication middleware checks it before accepting a session.'],
    ],
    decisions: [
      ['Separate analysis from retrieval', 'The song endpoint filters by a mood label. This keeps the catalog query independent of the expression analysis that produced the label.'],
      ['Package the API', 'The backend Dockerfile uses a Node Alpine base image to package the server. Redis handles temporary token revocation separately from persistent MongoDB records.'],
    ],
  },
} satisfies Record<ProjectSlug, Study>
