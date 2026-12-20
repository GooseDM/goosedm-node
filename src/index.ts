/**
 * The official GooseDM SDK for JavaScript and TypeScript. No dependencies: it uses the fetch built into
 * Node 18+, Deno, Bun and Cloudflare Workers. Keep your key on a server: never put it in a web page.
 *
 *   import { GooseDM } from "goosedm";
 *   const goose = new GooseDM({ apiKey: process.env.GOOSEDM_API_KEY });
 *   const { data: accounts } = await goose.listAccounts();
 *
 * The methods between the "generated" markers are written by `node developers/generate.mjs` from src/docs.ts,
 * the same list the API docs, the OpenAPI file and the MCP server come from. Don't edit them by hand.
 */

export interface Stats { comments: number; dms_sent: number; taps: number; link_clicks: number }
export interface Plan { name: string; accounts: number; dms_per_month: number | null; followups: boolean; post_stats: boolean; branding: boolean }
export interface Usage { plan: Plan; dms_this_month: number }
export interface Account { id: string; platform: "instagram"; username: string; status: "active" | "reconnect"; test_mode: boolean; created_at: string }
export interface AutomationInput {
  name: string; opening_text: string; opening_button: string; link_text: string; link_button: string; link_url: string;
  keywords?: string; media_id?: string | null; public_replies?: string; followup_text?: string; followup_minutes?: number; follow_gate?: boolean; enabled?: boolean;
}
export type AutomationChanges = Partial<AutomationInput>;
export interface Automation extends Required<AutomationInput> { id: string; account_id: string; created_at: string; stats?: Stats }
export interface Media { id: string; caption: string; permalink: string; posted_at: string }
export interface Post { media_id: string; caption: string; permalink: string; stats: Stats }
export interface Day { date: string; stats: Stats }
export interface TestRun { id: string; username: string; media_id: string; caption: string; automation: string; created_at: string }
export interface Activity {
  id: string; username: string; media_id: string; caption: string; automation: string;
  state: "queued" | "sent" | "tapped" | "clicked" | "failed" | "skipped"; reason: string | null; can_retry: boolean;
  commented_at: string; sent_at: string | null; tapped_at: string | null; clicked_at: string | null;
}
export interface TestModeInput { test_mode: boolean }
export interface List<T> { data: T[] }

export interface GooseDMOptions {
  /** An API key from goosedm.com/app/keys, starting gdm_. Defaults to the GOOSEDM_API_KEY environment variable. */
  apiKey?: string;
  /** Defaults to https://goosedm.com. */
  baseUrl?: string;
  /** How many times to try again after "too many requests" or a server error. Defaults to 2. */
  maxRetries?: number;
  /** Milliseconds before giving up on one request. Defaults to 30000. */
  timeout?: number;
  /** Your own fetch, for tests or older runtimes. */
  fetch?: typeof fetch;
}

/** Every failed request throws this. `code` is one of the codes in the API docs, such as "invalid" or "slow_down". */
export class GooseDMError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "GooseDMError";
    this.status = status;
    this.code = code;
  }
}

const env = (name: string): string | undefined => (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name];
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const part = (value: string) => encodeURIComponent(value);

export class GooseDM {
  readonly #key: string;
  readonly #base: string;
  readonly #retries: number;
  readonly #timeout: number;
  readonly #fetch: typeof fetch;

  constructor(options: GooseDMOptions = {}) {
    const key = options.apiKey ?? env("GOOSEDM_API_KEY");
    if (!key) throw new GooseDMError(0, "bad_key", "No API key. Make one at https://goosedm.com/app/keys and pass it as apiKey, or set GOOSEDM_API_KEY.");
    this.#key = key;
    this.#base = (options.baseUrl ?? "https://goosedm.com").replace(/\/+$/, "") + "/api/v1";
    this.#retries = options.maxRetries ?? 2;
    this.#timeout = options.timeout ?? 30000;
    this.#fetch = options.fetch ?? ((input, init) => fetch(input, init)); // called bare, as Workers and browsers need
  }

  /** Calls any route of the API. The named methods below are the easier way. */
  async request<T>(method: string, path: string, body?: object, query?: Record<string, string>): Promise<T> {
    if (query && Object.keys(query).length) path += "?" + new URLSearchParams(query);
    for (let attempt = 0; ; attempt++) {
      let res: Response;
      try {
        res = await this.#fetch(this.#base + path, {
          method,
          headers: { authorization: `Bearer ${this.#key}`, accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
          body: body ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(this.#timeout),
        });
      } catch (e) {
        // Only reads are tried again after a network failure, so a create is never sent twice.
        if (method === "GET" && attempt < this.#retries) { await sleep(500 * 2 ** attempt); continue; }
        throw new GooseDMError(0, "network", `Couldn't reach GooseDM: ${(e as Error).message}`);
      }
      // The limit is per minute, so "too many requests" waits long enough for room to free up.
      if (res.status === 429 && attempt < this.#retries) { await sleep(Number(res.headers.get("retry-after")) * 1000 || 10000 * 3 ** attempt); continue; }
      if (res.status >= 500 && method === "GET" && attempt < this.#retries) { await sleep(1000 * 2 ** attempt); continue; }
      if (res.status === 204) return undefined as T;
      const json = await res.json().catch(() => null) as { error?: { code: string; message: string } } | null;
      if (!res.ok) throw new GooseDMError(res.status, json?.error?.code ?? "error", json?.error?.message ?? `GooseDM answered ${res.status}.`);
      return json as T;
    }
  }

  // <generated>
  /** Your plan and usage. Your plan, what it allows, and how many first DMs went out this calendar month (UTC). */
  getUsage(query?: Record<string, string>): Promise<Usage> {
    return this.request("GET", `/me`, undefined, query);
  }

  /** List connected accounts. The Instagram accounts connected to GooseDM. Connect more at goosedm.com. */
  listAccounts(query?: Record<string, string>): Promise<List<Account>> {
    return this.request("GET", `/accounts`, undefined, query);
  }

  /** Get an account. One connected account. Status is "reconnect" when Instagram has signed it out and nothing is sending. */
  getAccount(accountId: string, query?: Record<string, string>): Promise<Account> {
    return this.request("GET", `/accounts/${part(accountId)}`, undefined, query);
  }

  /** Turn test mode on or off. In test mode, comments are matched and recorded but nothing is sent to Instagram. Messages already waiting are held until it's turned off. test_mode is the only field this takes. */
  setTestMode(accountId: string, body: TestModeInput): Promise<Account> {
    return this.request("PATCH", `/accounts/${part(accountId)}`, body);
  }

  /** Who test mode would have messaged. The 50 newest comments caught in test mode, and which automation would have answered each. */
  listTestRuns(accountId: string, query?: Record<string, string>): Promise<List<TestRun>> {
    return this.request("GET", `/accounts/${part(accountId)}/test-runs`, undefined, query);
  }

  /** Disconnect an account. Stops all messages and deletes the account's automations and records from GooseDM. It can't be undone. */
  disconnectAccount(accountId: string): Promise<void> {
    return this.request("DELETE", `/accounts/${part(accountId)}`);
  }

  /** List automations. An account's automations, newest first, with their numbers. */
  listAutomations(accountId: string, query?: Record<string, string>): Promise<List<Automation>> {
    return this.request("GET", `/accounts/${part(accountId)}/automations`, undefined, query);
  }

  /** Create an automation. Starts replying to matching comments straight away, unless enabled is false. Comments made before it existed are never messaged. */
  createAutomation(accountId: string, body: AutomationInput): Promise<Automation> {
    return this.request("POST", `/accounts/${part(accountId)}/automations`, body);
  }

  /** List recent posts. The account's 25 newest Instagram posts, to pick a media_id for an automation. */
  listRecentPosts(accountId: string, query?: Record<string, string>): Promise<List<Media>> {
    return this.request("GET", `/accounts/${part(accountId)}/media`, undefined, query);
  }

  /** Stats for each post. Comments, DMs sent, button taps and link clicks for each post, newest first. Creator plan and up. */
  getPostStats(accountId: string, query?: Record<string, string>): Promise<List<Post>> {
    return this.request("GET", `/accounts/${part(accountId)}/posts`, undefined, query);
  }

  /** Numbers for each day. Comments, DMs sent, button taps and link clicks for each of the last 90 days (UTC), oldest first, across all the account's posts. Each step counts on the day it happened. Every plan. */
  getDailyStats(accountId: string, query?: Record<string, string>): Promise<List<Day>> {
    return this.request("GET", `/accounts/${part(accountId)}/daily`, undefined, query);
  }

  /** What happened to each comment. The 100 newest comments that matched an automation, and what happened to each: state is queued, sent, tapped, clicked, failed or skipped. Failed and skipped ones carry the reason in plain words. Add ?only=problems for just those. */
  listActivity(accountId: string, query?: Record<string, string>): Promise<List<Activity>> {
    return this.request("GET", `/accounts/${part(accountId)}/activity`, undefined, query);
  }

  /** Try a failed DM again. Queues a first DM that didn't send, using the id from list_activity. Only works while can_retry is true: within 6 days of the comment, because Instagram allows no later reply. */
  retryDm(runId: string): Promise<void> {
    return this.request("POST", `/runs/${part(runId)}/retry`);
  }

  /** Get an automation. One automation. */
  getAutomation(automationId: string, query?: Record<string, string>): Promise<Automation> {
    return this.request("GET", `/automations/${part(automationId)}`, undefined, query);
  }

  /** Change an automation. Send only the fields to change. Set enabled to false to pause it. */
  updateAutomation(automationId: string, body: AutomationChanges): Promise<Automation> {
    return this.request("PATCH", `/automations/${part(automationId)}`, body);
  }

  /** Delete an automation. It stops replying straight away. Its numbers stay in your analytics, and links already sent keep working. */
  deleteAutomation(automationId: string): Promise<void> {
    return this.request("DELETE", `/automations/${part(automationId)}`);
  }
  // </generated>
}

export default GooseDM;
