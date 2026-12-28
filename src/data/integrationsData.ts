import type { Integration, IntegrationCategory, SnippetKind } from './types';
import type { IconName } from '../components/ui/Icon';
import { hash, pickMany, slugify } from '../lib/utils';

type Row = [name: string, kind: SnippetKind, icon: IconName, color: string, summary: string];

const RAW: Record<IntegrationCategory, Row[]> = {
  'Frontend SDK': [
    ['React', 'react', 'code', '#61DAFB', 'Hooks-first SDK with a <VozangoProvider>, useTrack() and automatic route tracking.'],
    ['Next.js', 'next', 'code', '#A3A3A3', 'App Router and Pages Router support with server components and edge middleware.'],
    ['Vite', 'js', 'zap', '#A855F7', 'Zero-config plugin that injects the tracker and maps source files to events.'],
    ['Vue.js', 'vue', 'code', '#42B883', 'Vue 3 plugin with directives for declarative click and view tracking.'],
    ['Nuxt', 'vue', 'code', '#00DC82', 'Nuxt module with SSR-safe initialisation and route tracking.'],
    ['Angular', 'angular', 'code', '#DD0031', 'Injectable service and router integration for Angular 15+.'],
    ['Svelte & SvelteKit', 'svelte', 'code', '#FF3E00', 'Lightweight actions and stores for Svelte and SvelteKit apps.'],
    ['Remix', 'react', 'code', '#94A3B8', 'Loader-aware tracking for nested routes in Remix.'],
    ['Astro', 'js', 'rocket', '#FF5D01', 'Island-friendly integration that tracks across partial hydration.'],
    ['Gatsby', 'react', 'code', '#663399', 'Gatsby plugin with page-view tracking and preloading support.'],
    ['Vanilla JavaScript', 'js', 'braces', '#EAB308', 'A single script tag for any website, CMS or legacy app.'],
    ['SolidJS', 'js', 'code', '#446B9E', 'Fine-grained reactive bindings for Solid and SolidStart.'],
    ['Ember.js', 'js', 'code', '#E04E39', 'Ember addon with service injection and route tracking.'],
  ],
  'Backend SDK': [
    ['Node.js', 'node', 'server', '#5FA04E', 'Batched, typed server SDK that flushes events on graceful shutdown.'],
    ['NestJS', 'node', 'server', '#E0234E', 'Nest module with interceptors that auto-track controller actions.'],
    ['Express', 'node', 'server', '#94A3B8', 'Middleware that tracks requests, users and errors in one line.'],
    ['Python', 'python', 'terminal', '#3776AB', 'Async-ready Python SDK for Django, FastAPI, Flask and workers.'],
    ['Django', 'python', 'terminal', '#44B78B', 'Django app with middleware and signal-based model tracking.'],
    ['FastAPI', 'python', 'zap', '#009688', 'Dependency-injected tracker with background task batching.'],
    ['Java Spring Boot', 'java', 'cpu', '#6DB33F', 'Spring Boot starter with auto-configuration and AOP annotations.'],
    ['Kotlin', 'kotlin', 'cpu', '#7F52FF', 'Coroutine-friendly SDK for Ktor and Spring Kotlin services.'],
    ['Go', 'go', 'terminal', '#00ADD8', 'Zero-allocation Go client with context propagation.'],
    ['Ruby on Rails', 'ruby', 'terminal', '#CC0000', 'Rails engine with ActiveJob delivery and controller concerns.'],
    ['PHP & Laravel', 'php', 'terminal', '#FF2D20', 'Laravel service provider, facade and queued dispatch.'],
    ['.NET / C#', 'dotnet', 'cpu', '#512BD4', 'ASP.NET Core middleware and DI-registered client.'],
    ['Rust', 'rust', 'cpu', '#DEA584', 'Async Rust crate for Axum, Actix and Tokio services.'],
    ['Elixir & Phoenix', 'elixir', 'terminal', '#6E4A7E', 'OTP-supervised client with Phoenix telemetry hooks.'],
    ['Deno', 'node', 'terminal', '#10B981', 'ESM-native client for Deno and Deno Deploy.'],
    ['Bun', 'node', 'zap', '#D4A373', 'Optimised client for the Bun runtime.'],
  ],
  'Mobile SDK': [
    ['Flutter', 'dart', 'smartphone', '#02569B', 'Dart package with navigator observers and widget tracking.'],
    ['React Native', 'rn', 'smartphone', '#61DAFB', 'Native modules for iOS and Android with offline queues.'],
    ['iOS (Swift)', 'swift', 'smartphone', '#F05138', 'Swift Package with SwiftUI modifiers and UIKit swizzling.'],
    ['Android (Kotlin)', 'kotlin', 'smartphone', '#3DDC84', 'Lifecycle-aware SDK with Jetpack Compose support.'],
    ['Ionic & Capacitor', 'js', 'smartphone', '#3880FF', 'Capacitor plugin that connects web and native tracking.'],
    ['Unity', 'dotnet', 'game', '#94A3B8', 'C# SDK for games with session and progression events.'],
  ],
  'Database & Warehouse': [
    ['PostgreSQL', 'sql', 'database', '#4169E1', 'Stream events into Postgres tables with managed schemas.'],
    ['Redis', 'redis', 'dbZap', '#DC382D', 'Use Redis Streams as a buffer or real-time feature store.'],
    ['MySQL', 'sql', 'database', '#4479A1', 'Continuous export to MySQL and Aurora MySQL.'],
    ['MongoDB', 'pipeline', 'database', '#47A248', 'Sync events and computed traits to MongoDB collections.'],
    ['Snowflake', 'sql', 'cloud', '#29B5E8', 'Hourly or streaming export into Snowflake with dbt models.'],
    ['Google BigQuery', 'sql', 'database', '#669DF6', 'Native BigQuery export with partitioned tables.'],
    ['Amazon Redshift', 'sql', 'database', '#8C4FFF', 'Export to Redshift via S3 staging with automatic COPY.'],
    ['Databricks', 'pipeline', 'blocks', '#FF3621', 'Delta Lake export with Unity Catalog registration.'],
    ['ClickHouse', 'sql', 'dbZap', '#EAB308', 'High-throughput export for sub-second analytical queries.'],
    ['Elasticsearch', 'pipeline', 'search', '#00BFB3', 'Index events for full-text and log-style exploration.'],
  ],
  'Cloud & Infra': [
    ['AWS', 'cloud', 'cloud', '#FF9900', 'Deploy collectors on AWS, export to S3, Kinesis and EventBridge.'],
    ['Google Cloud', 'cloud', 'cloud', '#4285F4', 'Pub/Sub, Cloud Storage and Cloud Run integrations.'],
    ['Microsoft Azure', 'cloud', 'cloud', '#0078D4', 'Event Hubs, Blob Storage and Azure Functions support.'],
    ['Cloudflare', 'cloud', 'globe', '#F38020', 'Workers-based edge proxy for first-party collection.'],
    ['Vercel', 'cloud', 'rocket', '#94A3B8', 'One-click integration that recognises preview environments.'],
    ['Kubernetes', 'cloud', 'container', '#326CE5', 'Helm chart for self-hosted collectors and relays.'],
    ['Docker', 'cloud', 'container', '#2496ED', 'Official images for the relay, debugger and local sandbox.'],
    ['Terraform', 'cloud', 'cloudCog', '#844FBA', 'Manage projects, alerts and keys as infrastructure code.'],
  ],
  Collaboration: [
    ['Slack', 'webhook', 'chat', '#E01E5A', 'Send alerts, digests and anomaly explanations to channels.'],
    ['Microsoft Teams', 'webhook', 'chat', '#6264A7', 'Adaptive-card alerts and weekly insights in Teams.'],
    ['Jira', 'webhook', 'bug', '#2684FF', 'Create issues from anomalies with replay links attached.'],
    ['Linear', 'webhook', 'checklist', '#5E6AD2', 'Open Linear issues from funnels, errors and feedback.'],
    ['PagerDuty', 'webhook', 'bell', '#06AC38', 'Route critical behavioural incidents to the on-call team.'],
    ['Notion', 'webhook', 'file', '#94A3B8', 'Embed live charts and auto-update report pages.'],
    ['GitHub', 'webhook', 'branch', '#94A3B8', 'Mark deploys on charts and link each release to its impact.'],
    ['Zapier', 'webhook', 'zap', '#FF4F00', 'Connect behavioural triggers to 6,000+ apps.'],
    ['n8n', 'webhook', 'zap', '#EA4B71', 'Trigger cloud or self-hosted n8n workflows from behavioural events and call our REST API from any n8n node.'],
    ['Make', 'webhook', 'zap', '#6D00CC', 'Send events and alerts into Make scenarios through instant webhooks.'],
  ],
  'Auth & Identity': [
    ['Google OAuth', 'oauth', 'key', '#4285F4', 'Sign in with Google and map Workspace identities to users.'],
    ['Okta', 'oauth', 'userCheck', '#007DC1', 'SAML SSO and SCIM provisioning with Okta.'],
    ['Auth0', 'oauth', 'lock', '#EB5424', 'Add Auth0 user metadata to events automatically.'],
    ['Microsoft Entra ID', 'oauth', 'shield', '#0078D4', 'Azure AD / Entra SSO and group-based roles.'],
    ['Clerk', 'oauth', 'userCheck', '#6C47FF', 'Identify users from Clerk sessions in one line.'],
    ['Firebase Auth', 'oauth', 'fingerprint', '#F59E0B', 'Link Firebase users to analytics profiles.'],
  ],
  'CRM & Marketing': [
    ['Salesforce', 'pipeline', 'cloud', '#00A1E0', 'Sync product usage and health scores to accounts and contacts.'],
    ['HubSpot', 'pipeline', 'megaphone', '#FF7A59', 'Push behavioural traits for lead scoring and workflows.'],
    ['Intercom', 'pipeline', 'chat', '#1F8DED', 'Trigger messages and give support agents usage context.'],
    ['Segment', 'pipeline', 'share', '#52BD94', 'Use Vozango as a Segment destination or source.'],
    ['Stripe', 'webhook', 'card', '#635BFF', 'Join billing events with behaviour for revenue analytics.'],
  ],
  'Data Pipelines': [
    ['Apache Kafka', 'pipeline', 'network', '#94A3B8', 'Produce and consume context-rich events on Kafka topics.'],
    ['Airbyte', 'pipeline', 'blocks', '#615EFF', 'Open-source connector for ELT pipelines.'],
    ['dbt', 'sql', 'layers', '#FF694B', 'Pre-built dbt package with sessionisation and funnel models.'],
    ['Fivetran', 'pipeline', 'share', '#0073FF', 'Managed connector to land Vozango data in your warehouse.'],
  ],
};

export const INTEGRATION_CATEGORIES = Object.keys(RAW) as IntegrationCategory[];

export const integrationsData: Integration[] = INTEGRATION_CATEGORIES.flatMap((category) =>
  RAW[category].map(([name, kind, icon, color, summary]) => ({ slug: slugify(name), name, category, kind, icon, color, summary })),
);

export const getIntegration = (slug: string) => integrationsData.find((i) => i.slug === slug);

export interface Snippet { label: string; language: string; code: string }
export interface SnippetSet { install: string; snippets: Snippet[] }

const SDK_SNIPPETS: Partial<Record<SnippetKind, (i: Integration) => SnippetSet>> = {
  react: (i) => ({
    install: 'npm install @vozango/analytics-sdk @vozango/react',
    snippets: [{ label: 'App.tsx', language: 'tsx', code: `import { VozangoProvider, useTrack } from '@vozango/react';

export default function App() {
  return (
    <VozangoProvider apiKey={import.meta.env.VITE_VOZANGO_KEY} autoTrack>
      <SaveButton />
    </VozangoProvider>
  );
}

function SaveButton() {
  const track = useTrack();
  return (
    <button onClick={() => track({ action: 'SAVE_EMPLOYEE', properties: { source: '${i.name}' } })}>
      Save
    </button>
  );
}` }],
  }),
  next: () => ({
    install: 'npm install @vozango/analytics-sdk @vozango/next',
    snippets: [
      { label: 'app/layout.tsx', language: 'tsx', code: `import { VozangoProvider } from '@vozango/next';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <VozangoProvider apiKey={process.env.NEXT_PUBLIC_VOZANGO_KEY!} autoTrack>
          {children}
        </VozangoProvider>
      </body>
    </html>
  );
}` },
      { label: 'app/actions.ts', language: 'ts', code: `'use server';
import { vozango } from '@vozango/next/server';

export async function saveEmployee(form: FormData) {
  await vozango.track({ action: 'SAVE_EMPLOYEE', userId: String(form.get('id')) });
}` },
    ],
  }),
  vue: () => ({
    install: 'npm install @vozango/analytics-sdk @vozango/vue',
    snippets: [{ label: 'main.ts', language: 'ts', code: `import { createApp } from 'vue';
import { VozangoPlugin } from '@vozango/vue';
import App from './App.vue';

createApp(App)
  .use(VozangoPlugin, { apiKey: import.meta.env.VITE_VOZANGO_KEY, autoTrack: true })
  .mount('#app');

// In templates: <button v-track="'SAVE_EMPLOYEE'">Save</button>` }],
  }),
  angular: () => ({
    install: 'npm install @vozango/analytics-sdk @vozango/angular',
    snippets: [{ label: 'app.config.ts', language: 'ts', code: `import { ApplicationConfig } from '@angular/core';
import { provideVozango } from '@vozango/angular';

export const appConfig: ApplicationConfig = {
  providers: [provideVozango({ apiKey: environment.vozangoKey, autoTrack: true })],
};

// employee.component.ts
constructor(private vozango: VozangoService) {}
save() { this.vozango.track({ action: 'SAVE_EMPLOYEE' }); }` }],
  }),
  svelte: () => ({
    install: 'npm install @vozango/analytics-sdk @vozango/svelte',
    snippets: [{ label: '+layout.svelte', language: 'svelte', code: `<script lang="ts">
  import { initVozango, track } from '@vozango/svelte';
  initVozango({ apiKey: import.meta.env.VITE_VOZANGO_KEY, autoTrack: true });
</script>

<button use:track={{ action: 'SAVE_EMPLOYEE' }}>Save</button>
<slot />` }],
  }),
  js: (i) => ({
    install: 'npm install @vozango/analytics-sdk',
    snippets: [
      { label: 'tracker.ts', language: 'ts', code: `import { Vozango } from '@vozango/analytics-sdk';

export const tracker = Vozango.init({
  apiKey: 'vt_live_xxxxxxxxxxxx',
  autoTrack: { clicks: true, routes: true, forms: true },
  offlineBuffer: true,
  maskPII: true,
});

tracker.track({ action: 'SAVE_EMPLOYEE', properties: { integration: '${i.name}' } });` },
      { label: 'Script tag', language: 'html', code: `<script async src="https://cdn.vetra.oxo1.com/v3/vozango.min.js"
  data-api-key="vt_live_xxxxxxxxxxxx"
  data-auto-track="true"></script>` },
    ],
  }),
  node: (i) => ({
    install: i.name === 'Deno' ? 'deno add npm:@vozango/node' : i.name === 'Bun' ? 'bun add @vozango/node' : 'npm install @vozango/node',
    snippets: [i.name === 'NestJS'
      ? { label: 'app.module.ts', language: 'ts', code: `import { Module } from '@nestjs/common';
import { VozangoModule } from '@vozango/node/nestjs';

@Module({
  imports: [VozangoModule.forRoot({ apiKey: process.env.VOZANGO_KEY!, autoTrackControllers: true })],
})
export class AppModule {}

// employees.controller.ts
@Post()
@Track('SAVE_EMPLOYEE')
create(@Body() dto: CreateEmployeeDto) { return this.service.create(dto); }` }
      : { label: 'server.ts', language: 'ts', code: `import { VozangoClient } from '@vozango/node';

const vozango = new VozangoClient({ apiKey: process.env.VOZANGO_KEY!, flushAt: 50, flushInterval: 2000 });

app.post('/employees', async (req, res) => {
  const employee = await db.employees.create(req.body);
  vozango.track({ userId: req.user.id, action: 'SAVE_EMPLOYEE', properties: { id: employee.id } });
  res.status(201).json(employee);
});

process.on('SIGTERM', () => vozango.shutdown());` }],
  }),
  python: (i) => ({
    install: 'pip install vozango-analytics',
    snippets: [{ label: 'main.py', language: 'python', code: `import os
from vozango import Vozango

vozango = Vozango(api_key=os.environ["VOZANGO_KEY"], flush_at=50)

${i.name === 'Django' ? `# settings.py → MIDDLEWARE += ["vozango.django.VozangoMiddleware"]
def save_employee(request):` : i.name === 'FastAPI' ? `@app.post("/employees")
async def save_employee(payload: Employee, request: Request):` : `def save_employee(request):`}
    vozango.track(
        user_id=request.user.id,
        action="SAVE_EMPLOYEE",
        properties={"department": "finance"},
    )` }],
  }),
  java: () => ({
    install: `<dependency>
  <groupId>com.vozango</groupId>
  <artifactId>vozango-spring-boot-starter</artifactId>
  <version>3.4.0</version>
</dependency>`,
    snippets: [{ label: 'EmployeeController.java', language: 'java', code: `@RestController
@RequestMapping("/employees")
public class EmployeeController {

    private final VozangoClient vozango;

    public EmployeeController(VozangoClient vozango) { this.vozango = vozango; }

    @PostMapping
    @TrackEvent("SAVE_EMPLOYEE")
    public Employee save(@RequestBody Employee e, Principal user) {
        vozango.track(Event.of(user.getName(), "SAVE_EMPLOYEE").with("dept", e.getDept()));
        return repository.save(e);
    }
}` }],
  }),
  kotlin: (i) => ({
    install: 'implementation("com.vozango:vozango-kotlin:3.4.0")',
    snippets: [i.category === 'Mobile SDK'
      ? { label: 'App.kt', language: 'kotlin', code: `class App : Application() {
    override fun onCreate() {
        super.onCreate()
        Vozango.init(this, apiKey = BuildConfig.VOZANGO_KEY) {
            autoTrackScreens = true
            offlineBuffer = true
        }
    }
}

Button(onClick = { Vozango.track("SAVE_EMPLOYEE") }) { Text("Save") }` }
      : { label: 'Application.kt', language: 'kotlin', code: `val vozango = VozangoClient(apiKey = System.getenv("VOZANGO_KEY"))

routing {
    post("/employees") {
        val employee = call.receive<Employee>()
        vozango.track(userId = call.principal<UserIdPrincipal>()!!.name, action = "SAVE_EMPLOYEE")
        call.respond(HttpStatusCode.Created, employee)
    }
}` }],
  }),
  go: () => ({
    install: 'go get github.com/vetra/vetra-go/v3',
    snippets: [{ label: 'main.go', language: 'go', code: `client := vozango.New(os.Getenv("VOZANGO_KEY"), vozango.WithBatchSize(100))
defer client.Close()

http.HandleFunc("/employees", func(w http.ResponseWriter, r *http.Request) {
    client.Track(r.Context(), vozango.Event{
        UserID:     userFrom(r),
        Action:     "SAVE_EMPLOYEE",
        Properties: vozango.Props{"dept": "finance"},
    })
    w.WriteHeader(http.StatusCreated)
})` }],
  }),
  ruby: () => ({
    install: 'bundle add vozango-rails',
    snippets: [{ label: 'employees_controller.rb', language: 'ruby', code: `class EmployeesController < ApplicationController
  include Vozango::Trackable

  def create
    @employee = Employee.create!(employee_params)
    vozango_track "SAVE_EMPLOYEE", department: @employee.department
    redirect_to @employee
  end
end` }],
  }),
  php: () => ({
    install: 'composer require vozango/vozango-laravel',
    snippets: [{ label: 'EmployeeController.php', language: 'php', code: `use Vozango\\Facades\\Vozango;

public function store(Request $request)
{
    $employee = Employee::create($request->validated());
    Vozango::track('SAVE_EMPLOYEE', ['department' => $employee->department]);
    return redirect()->route('employees.show', $employee);
}` }],
  }),
  dotnet: (i) => ({
    install: i.name === 'Unity' ? 'openupm add com.vozango.unity' : 'dotnet add package Vozango.AspNetCore',
    snippets: [i.name === 'Unity'
      ? { label: 'GameManager.cs', language: 'csharp', code: `void Start() {
    Vozango.Init("vt_live_xxxxxxxxxxxx");
}

public void OnLevelComplete(int level) {
    Vozango.Track("LEVEL_COMPLETE", new { level, durationSec = Time.timeSinceLevelLoad });
}` }
      : { label: 'Program.cs', language: 'csharp', code: `builder.Services.AddVozango(o => o.ApiKey = builder.Configuration["Vozango:Key"]);
var app = builder.Build();
app.UseVozangoTracking();

app.MapPost("/employees", async (Employee e, IVozangoClient vozango) => {
    await vozango.TrackAsync("SAVE_EMPLOYEE", new { e.Department });
    return Results.Created($"/employees/{e.Id}", e);
});` }],
  }),
  rust: () => ({
    install: 'cargo add vozango',
    snippets: [{ label: 'main.rs', language: 'rust', code: `let vozango = vozango::Client::new(std::env::var("VOZANGO_KEY")?);

async fn save_employee(State(vozango): State<vozango::Client>, Json(e): Json<Employee>) -> StatusCode {
    vozango.track(Event::new("SAVE_EMPLOYEE").user(&e.created_by).prop("dept", &e.dept)).await;
    StatusCode::CREATED
}` }],
  }),
  elixir: () => ({
    install: '{:vozango, "~> 3.4"}  # mix.exs deps',
    snippets: [{ label: 'employee_controller.ex', language: 'elixir', code: `def create(conn, %{"employee" => params}) do
  {:ok, employee} = Staff.create_employee(params)
  Vozango.track(conn.assigns.current_user.id, "SAVE_EMPLOYEE", %{dept: employee.dept})
  redirect(conn, to: ~p"/employees/#{employee}")
end` }],
  }),
  dart: () => ({
    install: 'flutter pub add vozango_flutter',
    snippets: [{ label: 'main.dart', language: 'dart', code: `void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Vozango.init(apiKey: 'vt_live_xxxxxxxxxxxx', offlineBuffer: true);
  runApp(MaterialApp(
    navigatorObservers: [VozangoNavigatorObserver()],
    home: const HomeScreen(),
  ));
}

ElevatedButton(
  onPressed: () => Vozango.track('SAVE_EMPLOYEE', {'source': 'mobile'}),
  child: const Text('Save'),
);` }],
  }),
  swift: () => ({
    install: '.package(url: "https://github.com/vetra/vetra-swift", from: "3.4.0")',
    snippets: [{ label: 'App.swift', language: 'swift', code: `@main
struct HRApp: App {
    init() { Vozango.configure(apiKey: "vt_live_xxxxxxxxxxxx", autoTrackScreens: true) }

    var body: some Scene {
        WindowGroup {
            ContentView().vozangoScreen("Employees")
        }
    }
}

Button("Save") { Vozango.track("SAVE_EMPLOYEE", properties: ["dept": "finance"]) }` }],
  }),
  rn: () => ({
    install: 'npm install @vozango/react-native && npx pod-install',
    snippets: [{ label: 'App.tsx', language: 'tsx', code: `import { VozangoProvider, useTrack } from '@vozango/react-native';

export default function App() {
  return (
    <VozangoProvider apiKey="vt_live_xxxxxxxxxxxx" offlineBuffer>
      <Navigation />
    </VozangoProvider>
  );
}

const track = useTrack();
<Button title="Save" onPress={() => track({ action: 'SAVE_EMPLOYEE' })} />` }],
  }),
};

function destinationSnippets(i: Integration): SnippetSet {
  switch (i.kind) {
    case 'sql':
      return {
        install: `vozango destinations add ${i.slug}`,
        snippets: [
          { label: 'destination.yaml', language: 'yaml', code: `destination:
  type: ${i.slug}
  schedule: hourly
  tables: [events, sessions, users, active_time]
  credentials:
    secret_ref: vault://analytics/${i.slug}` },
          { label: 'query.sql', language: 'sql', code: `-- Daily active vs idle minutes by role
SELECT
  date_trunc('day', occurred_at) AS day,
  user_role,
  SUM(active_ms) / 60000 AS active_minutes,
  SUM(idle_ms)   / 60000 AS idle_minutes
FROM vozango.active_time
WHERE occurred_at > now() - interval '30 days'
GROUP BY 1, 2
ORDER BY 1 DESC;` },
        ],
      };
    case 'redis':
      return {
        install: 'vozango destinations add redis',
        snippets: [{ label: 'consumer.ts', language: 'ts', code: `import { createClient } from 'redis';

const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();

// Vozango publishes enriched events to the "vozango:events" stream
while (true) {
  const res = await redis.xRead({ key: 'vozango:events', id: '$' }, { BLOCK: 5000 });
  for (const msg of res?.[0]?.messages ?? []) {
    await featureStore.update(msg.message.userId, msg.message.action);
  }
}` }],
      };
    case 'webhook':
      return {
        install: `vozango integrations connect ${i.slug}`,
        snippets: [{ label: 'alert-rule.json', language: 'json', code: `{
  "name": "Checkout error spike",
  "condition": { "metric": "events.CHECKOUT_ERROR", "anomaly": "high", "window": "5m" },
  "actions": [
    { "type": "${i.slug}", "target": "${i.slug === 'slack' ? '#growth-alerts' : 'default'}", "includeReplay": true }
  ],
  "cooldown": "30m"
}` }],
      };
    case 'cloud': {
      if (i.name === 'Terraform') {
        return {
          install: 'terraform init   # provider "vozango/vozango"',
          snippets: [{ label: 'main.tf', language: 'hcl', code: `resource "vozango_project" "hr_portal" {
  name   = "HR Portal"
  region = "eu-central"
}

resource "vozango_alert" "idle_spike" {
  project_id = vozango_project.hr_portal.id
  metric     = "active_time.idle_ratio"
  threshold  = 0.6
  notify     = ["slack:#ops"]
}` }],
        };
      }
      return {
        install: i.name === 'Kubernetes' ? 'helm repo add vozango https://charts.vetra.oxo1.com && helm install relay vozango/relay'
          : i.name === 'Docker' ? 'docker run -p 8080:8080 vozango/relay:latest' : `vozango integrations connect ${i.slug}`,
        snippets: [{ label: 'vozango-relay.yaml', language: 'yaml', code: `relay:
  provider: ${i.slug}
  region: auto
  replicas: 3
  export:
    format: parquet
    compression: zstd
    destination: ${i.slug}://vozango-events/raw/` }],
      };
    }
    case 'oauth':
      return {
        install: `vozango auth providers add ${i.slug}`,
        snippets: [{ label: 'identify.ts', language: 'ts', code: `import { tracker } from './tracker';

// After a successful ${i.name} sign-in
onSignIn(async (session) => {
  tracker.identify(session.user.id, {
    email: session.user.email,
    role: session.user.role,
    provider: '${i.slug}',
  });
});` }],
      };
    default:
      return {
        install: `vozango integrations connect ${i.slug}`,
        snippets: [{ label: 'sync.yaml', language: 'yaml', code: `sync:
  source: vozango.traits
  destination: ${i.slug}
  schedule: "*/15 * * * *"
  mappings:
    health_score: vozango_health_score
    last_active_at: vozango_last_active
    churn_risk: vozango_churn_risk` }],
      };
  }
}

export function getIntegrationSnippets(i: Integration): SnippetSet {
  const sdk = SDK_SNIPPETS[i.kind];
  return sdk ? sdk(i) : destinationSnippets(i);
}

export function getIntegrationDetail(i: Integration) {
  const seed = hash(i.slug);
  const related = pickMany(integrationsData.filter((x) => x.slug !== i.slug && x.category === i.category), 4, seed);
  const capabilities = i.category.includes('SDK')
    ? ['Automatic page/screen and route tracking', 'Typed track() and identify() APIs', 'Offline buffering with ordered replay', 'PII masking before transmission', 'Batched, compressed delivery', 'Debug mode with live console']
    : i.category === 'Database & Warehouse' || i.category === 'Data Pipelines'
      ? ['Managed schema evolution', 'Incremental, idempotent loads', 'Partitioned by event date', 'Backfills on demand', 'Column-level PII hashing', 'dbt models included']
      : ['Connect in under a minute', 'Two-way sync where supported', 'Detailed event and field mapping', 'Retries with exponential backoff', 'Full delivery logs', 'Role-scoped access'];
  const setup = i.category.includes('SDK')
    ? ['Install the package', 'Initialise with your project API key', 'Identify users after sign-in', 'Verify events in the Live Debugger']
    : ['Open Settings → Integrations', `Authorise ${i.name}`, 'Map events and fields', 'Send a test payload, then turn it on'];
  return { related, capabilities, setup };
}
