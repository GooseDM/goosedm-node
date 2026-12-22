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
export interface Usage { plan: Plan; dms_this_month: number; /** The email you sign in with, or null if you only sign in with Facebook. */ email: string | null; email_alerts: boolean }
export interface EmailAlertsInput { email_alerts: boolean }
export interface EmailAlerts { email_alerts: boolean }
export interface Account { id: string; platform: "instagram" | "facebook"; username: string; status: "active" | "reconnect"; test_mode: boolean; created_at: string }
export type Trigger = "comment" | "live" | "dm_keyword" | "story_reply" | "share" | "starter" | "welcome";
export interface AutomationInput {
  trigger?: Trigger; post_target?: "any" | "specific" | "next";
  opening_text: string; opening_button: string; link_text: string; link_button: string; link_url: string;
  /** Only you see it. Left out, it's named from its words and post. */
  name?: string; keywords?: string; exclude_keywords?: string; media_id?: string | null; public_replies?: string; followup_text?: string; followup_minutes?: number; follow_gate?: boolean; enabled?: boolean;
  greeting?: string; opening_variants?: string[]; link_variants?: string[]; typing?: boolean; ask_email?: boolean; email_text?: string;
}
export type AutomationChanges = Partial<AutomationInput>;
export interface Automation extends Required<AutomationInput> { id: string; account_id: string; created_at: string; stats?: Stats; /** On lists: what started it each of the last 14 days, oldest first. */ days?: number[] }
export interface Media { id: string; caption: string; permalink: string | null; posted_at: string; /** The picture, straight from Instagram or Facebook; it stops working after a few days. */ image: string | null; kind: "post" | "reel" }
export interface Setup { automations: number; tested: boolean; starters: number; dm_sent: boolean; first_dm_at: string | null }
export interface Post { media_id: string; caption: string; permalink: string | null; stats: Stats }
export interface Day { date: string; stats: Stats }
export interface TestRun { id: string; username: string; media_id: string; caption: string; automation: string; created_at: string }
export interface Activity {
  id: string; trigger: Trigger; username: string; media_id: string; caption: string; automation: string;
  /** "test" only appears when you ask for test mode's catches, with only or include_test. */
  state: "queued" | "sent" | "tapped" | "clicked" | "failed" | "skipped" | "test"; reason: string | null; can_retry: boolean;
  commented_at: string; sent_at: string | null; tapped_at: string | null; clicked_at: string | null;
}
export interface Change { value: number; previous: number; change: number | null }
export interface Steps { comments: number; dms_sent: number; taps: number; link_clicks: number }
export interface Analytics {
  scope: { account_id: string | null };
  range: { days: number; tz: string; from: string; to: string; previous_from: string; previous_to: string };
  totals: Record<"comments" | "dms_sent" | "taps" | "link_clicks" | "tap_rate" | "click_rate" | "not_sent" | "people_reached" | "repeat_fans", Change>;
  not_sent_reasons: { reason: string; count: number }[];
  daily: (Steps & { date: string; new_posts: number })[];
  weekly: (Steps & { week_start: string })[];
  average: Steps;
  markers: { date: string; media_id: string; caption: string; permalink: string | null }[];
  funnel: { step: keyof Steps; label: string; count: number; of_previous: number | null; of_comments: number | null }[];
  heatmap: number[][];
  best_windows: { day: string; from_hour: number; to_hour: number; label: string; comments: number; share: number }[];
  calendar: { from: string; to: string; dms_sent: number[]; current_streak: number; longest_streak: number; active_days: number };
  posts: { locked: boolean; data: (Steps & { account_id: string; media_id: string; caption: string; permalink: string | null; not_sent: number; tap_rate: number | null; click_rate: number | null; first_comment_at: string; last_activity_at: string;
    instagram: { reach: number | null; views: number | null; saved: number | null; shares: number | null } | null })[] };
  automations: (Steps & { id: string; account_id: string; name: string; enabled: boolean; deleted: boolean; trigger: Trigger; tap_rate: number | null; click_rate: number | null; clicks_after_reminder: number })[];
  top_fans: { username: string; comments: number }[];
  badges: { id: string; name: string; description: string; earned: boolean; current: number; target: number; progress: number }[];
  insights: { tone: "good" | "bad" | "tip"; text: string }[];
  next_move: string;
  /** What next_move asks for: new_automation, fix, rewrite, reminder, timing or keep_going, and the automation it's about, if any. */
  next_action: { kind: "new_automation" | "fix" | "rewrite" | "reminder" | "timing" | "keep_going"; automation_id: string | null };
  instagram: Instagram;
}
type Slice = { key: string; value: number };
/** Instagram's own numbers for the account. `available` is false, with a plain `reason`, when Instagram hasn't allowed GooseDM to read them, and for a Facebook Page (status "facebook"). */
export interface Instagram {
  status: "ok" | "waiting" | "not_granted" | "reconnect" | "failed" | "facebook"; available: boolean; reason: string | null;
  refreshed_at: string | null; can_refresh_at: string | null; days_with_data: number;
  tiles: Record<"reach" | "views" | "accounts_engaged" | "total_interactions" | "profile_views" | "new_followers" | "followers", Change>;
  daily: { date: string; reach: number | null; views: number | null; accounts_engaged: number | null; total_interactions: number | null; profile_views: number | null; followers: number | null; new_followers: number | null }[];
  posts: { locked: boolean; data: { account_id: string; media_id: string; caption: string; permalink: string | null; kind: "post" | "reel"; posted_at: string;
    reach: number | null; views: number | null; saved: number | null; shares: number | null; likes: number | null; comments: number | null; total_interactions: number | null; refreshed_at: string }[] };
  audience: { available: boolean; reason: string | null; followers: number | null; timeframe: "this_month"; recent_vs_previous: { recent: number; previous: number; change: number | null } | null;
    online: number[][] | null; age: Slice[]; gender: Slice[]; countries: Slice[]; cities: Slice[]; refreshed_at: string | null };
}
export interface InsightsRefresh { status: "ok" | "not_granted" | "reconnect" | "failed"; reason: string | null; refreshed_at: string | null; can_refresh_at: string }
/** Sending in the last hour: first DMs and Inbox replies sent, how many wait, and the hourly limit. */
export interface Queue { sent_this_hour: number; waiting: number; hourly_limit: number; held: boolean; all_sent_by: string | null; too_late: number }
export interface Rewind { available: boolean; reason: string | null; people?: number; comments_read?: number; capped?: boolean; oldest_comment_at?: string | null; within_days?: number; dms_left?: number | null; test_mode?: boolean }
export interface RewindStarted { started: number; test_mode: boolean }
/** Your referral link and its numbers. Counts and dates only, never who signed up. */
export interface Referral {
  code: string; link: string; visits: number; sign_ups: number; paying: number; rewards_earned: number; rewards: string;
  daily: { date: string; visits: number; sign_ups: number }[];
}
export interface Email { id: string; username: string; email: string; automation: string; collected_at: string }
export interface TestModeInput { test_mode: boolean }
export type Tag = "hot_lead" | "got_link" | "archived";
export interface Message { id: string; from: "them" | "you"; text: string; note: string | null; state: "sent" | "queued" | "failed"; reason: string | null; sent_at: string }
export interface Conversation {
  id: string; account_id: string; person_id: string; username: string; tag: Tag | null; unread: number; automations: string[];
  last_message: Pick<Message, "from" | "text" | "note"> | null; last_message_at: string; can_reply: boolean; reply_until: string | null;
  /** Only when reading one conversation. */
  messages?: Message[];
  /** Only when reading one conversation: what they commented and how far each automation got, and any email they gave. */
  person?: Person;
}
export interface Person {
  runs: { id: string; automation_id: string; automation: string; automation_deleted: boolean; trigger: Trigger; caption: string; state: string; reason: string | null;
    commented_at: string; sent_at: string | null; tapped_at: string | null; clicked_at: string | null; reminder_minutes: number | null }[];
  emails: { email: string; collected_at: string }[];
}
export interface InboxCounts { all: number; unread: number; hot_lead: number; got_link: number; archived: number }
export interface TagInput { tag?: Tag | null; read?: boolean }
/** `id` is a UUID you make up: the same reply sent again with it is still one message. */
export interface ReplyInput { text: string; id?: string }
export interface Starter { question: string; automation_id: string }
export interface StartersInput { starters: Starter[] }
export interface List<T> { data: T[] }
/** What goes after the ? of a GET, like { days: 7, tz: "Europe/London" }. */
export type Query = Record<string, string | number | boolean | undefined>;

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
    const base = (options.baseUrl ?? "https://goosedm.com").replace(/\/+$/, "");
    // The key goes in every request, so it's only ever sent encrypted, or to this computer for testing.
    if (!/^https:\/\//.test(base) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) throw new GooseDMError(0, "bad_base_url", "baseUrl has to start with https://, so your API key is never sent unencrypted.");
    this.#key = key;
    this.#base = base + "/api/v1";
    this.#retries = options.maxRetries ?? 2;
    this.#timeout = options.timeout ?? 30000;
    this.#fetch = options.fetch ?? ((input, init) => fetch(input, init)); // called bare, as Workers and browsers need
  }

  /** Calls any route of the API. The named methods below are the easier way. */
  async request<T>(method: string, path: string, body?: object, query?: Query): Promise<T> {
    const asked = Object.entries(query ?? {}).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)]);
    if (asked.length) path += "?" + new URLSearchParams(asked);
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
  /** Your plan and usage. Your plan, what it allows, how many first DMs went out this calendar month (UTC), the email you sign in with (null if you only sign in with Facebook), and whether email alerts are on. */
  getUsage(query?: Query): Promise<Usage> {
    return this.request("GET", `/me`, undefined, query);
  }

  /** Turn email alerts on or off. Email alerts tell you when DMs stop going out: an account signed out or removed, DMs failing, or the month's DMs used up. They go to the email you sign in with. email_alerts is the only field this takes. */
  setEmailAlerts(body: EmailAlertsInput): Promise<EmailAlerts> {
    return this.request("PATCH", `/me`, body);
  }

  /** List connected accounts. The Instagram accounts and Facebook Pages connected to GooseDM; platform says which each one is. For a Page, username is the Page's name. Connect more at goosedm.com. */
  listAccounts(query?: Query): Promise<List<Account>> {
    return this.request("GET", `/accounts`, undefined, query);
  }

  /** Get an account. One connected account. Status is "reconnect" when Instagram or Facebook has signed it out and nothing is sending. */
  getAccount(accountId: string, query?: Query): Promise<Account> {
    return this.request("GET", `/accounts/${part(accountId)}`, undefined, query);
  }

  /** Turn test mode on or off. In test mode, comments are matched and recorded but nothing is sent to anyone. Messages already waiting are held until it's turned off. test_mode is the only field this takes. */
  setTestMode(accountId: string, body: TestModeInput): Promise<Account> {
    return this.request("PATCH", `/accounts/${part(accountId)}`, body);
  }

  /** Who test mode would have messaged. The 50 newest comments caught in test mode, and which automation would have answered each. */
  listTestRuns(accountId: string, query?: Query): Promise<List<TestRun>> {
    return this.request("GET", `/accounts/${part(accountId)}/test-runs`, undefined, query);
  }

  /** Disconnect an account. Stops all messages and deletes the account's automations and records from GooseDM. It can't be undone. */
  disconnectAccount(accountId: string): Promise<void> {
    return this.request("DELETE", `/accounts/${part(accountId)}`);
  }

  /** List automations. An account's automations, newest first, with their numbers, and under days the comments (or DMs, for DM triggers) that started each one on each of the last 14 days, oldest first. Days are in UTC unless you add ?tz=Europe/London. */
  listAutomations(accountId: string, query?: Query): Promise<List<Automation>> {
    return this.request("GET", `/accounts/${part(accountId)}/automations`, undefined, query);
  }

  /** Create an automation. Starts replying to matching comments straight away, unless enabled is false. Comments made before it existed aren't messaged, except with rewind_automation. Text longer than a field allows is refused with 400, not cut. Its numbers (stats and days) only come with list_automations. */
  createAutomation(accountId: string, body: AutomationInput): Promise<Automation> {
    return this.request("POST", `/accounts/${part(accountId)}/automations`, body);
  }

  /** Get starter questions. The starter questions (Instagram calls them Ice Breakers) people see when they open a new chat with the account, and the automation each one starts. */
  getStarterQuestions(accountId: string, query?: Query): Promise<List<Starter>> {
    return this.request("GET", `/accounts/${part(accountId)}/starters`, undefined, query);
  }

  /** Set starter questions. Replaces the starter questions: up to 4, each starting one of the account's automations with trigger starter when tapped. Instagram is updated straight away; if it refuses, nothing changes and the error is instagram_refused. Send an empty list to remove them. */
  setStarterQuestions(accountId: string, body: StartersInput): Promise<List<Starter>> {
    return this.request("PUT", `/accounts/${part(accountId)}/starters`, body);
  }

  /** List recent posts. The account's 25 newest posts, to pick a media_id for an automation. image is the post's picture (a video's cover), straight from Instagram or Facebook, which stops working after a few days; kind is post or reel. The list is empty when Instagram or Facebook doesn't answer, so an empty list doesn't prove there are no posts. */
  listRecentPosts(accountId: string, query?: Query): Promise<List<Media>> {
    return this.request("GET", `/accounts/${part(accountId)}/media`, undefined, query);
  }

  /** Stats for each post. Comments, DMs sent, button taps and link clicks for each post, for the 30 posts with the newest comments, newest first. Every plan. */
  getPostStats(accountId: string, query?: Query): Promise<List<Post>> {
    return this.request("GET", `/accounts/${part(accountId)}/posts`, undefined, query);
  }

  /** Numbers for each day. Comments, DMs sent, button taps and link clicks for each of the last 90 days, oldest first, across all the account's posts. Each step counts on the day it happened, in UTC unless you add ?tz=Europe/London. Every plan. */
  getDailyStats(accountId: string, query?: Query): Promise<List<Day>> {
    return this.request("GET", `/accounts/${part(accountId)}/daily`, undefined, query);
  }

  /** Analytics for an account. Comments matched, DMs sent, taps and link clicks for a range of days, each with the change on the range before; a daily and weekly series; the funnel from comment to click; when comments come in (day by hour, in your time zone) and your best windows, once there are 30 comments over 5 different days (best_windows is empty until then); a year of DMs sent with your streaks; posts and automations ranked; your keenest fans; badges; and plain-English notes on what's working. From GooseDM's own records, test mode left out. Under instagram, Instagram's own numbers for your account: reach, views, accounts engaged, interactions, profile visits and followers with the change on the range before, each day (UTC), each recent post and reel's reach, views, saves and shares, and your audience: followers online by hour, age, gender, top countries and cities (from 100 followers). These are fetched every 6 hours and kept, so they go back further than Instagram's own 30 days; instagram.available is false, with the reason, when Instagram hasn't allowed it. A Facebook Page has no Instagram numbers: its instagram.status is "facebook" and its own comments, DMs, taps and clicks are all counted. Posts are listed on every plan (posts.locked is true only if your plan doesn't include them). Add ?days=7 and ?tz=Europe/London. */
  getAnalytics(accountId: string, query?: Query): Promise<Analytics> {
    return this.request("GET", `/accounts/${part(accountId)}/analytics`, undefined, query);
  }

  /** Analytics for all your accounts. The same as get_analytics, for all your connected accounts together. */
  getAllAnalytics(query?: Query): Promise<Analytics> {
    return this.request("GET", `/analytics`, undefined, query);
  }

  /** Refresh Instagram numbers. Fetches the account's Instagram numbers (reach, views, followers, posts and audience) now, instead of waiting for the next refresh, which happens every 6 hours. Once every 30 minutes at most: sooner answers 409 too_soon. Instagram only: a Facebook Page answers 400, because Pages have no such numbers in GooseDM. status is ok, not_granted (Instagram hasn't allowed GooseDM to read insights: connect again and allow it), reconnect or failed, with the reason in plain words. Read the numbers with get_analytics. */
  refreshInstagramInsights(accountId: string): Promise<InsightsRefresh> {
    return this.request("POST", `/accounts/${part(accountId)}/insights/refresh`);
  }

  /** What happened to each comment. The 100 newest comments that matched an automation, and what happened to each: state is queued, sent, tapped, clicked, failed or skipped (or test, for comments test mode caught, when asked for). Failed and skipped ones carry the reason in plain words. Add ?only=problems for just those (or sent, queued, test), ?q= to search, or ?limit=10 for fewer. For the next page, add ?before= with the last one's id. To watch one automation, add ?automation=, ?since= and ?include_test=true. */
  listActivity(accountId: string, query?: Query): Promise<List<Activity>> {
    return this.request("GET", `/accounts/${part(accountId)}/activity`, undefined, query);
  }

  /** Sending this hour. How many first DMs and Inbox replies went out in the last hour, how many are waiting, and the hourly limit Instagram allows. Anything over the limit waits in the queue and goes out by itself as soon as Instagram allows: nobody is skipped. all_sent_by is roughly when the last waiting one will go (null when none wait, or while held is true: in test mode or when the account needs connecting again). too_late is how many of them would by then be past Instagram's 7 days and won't send. */
  getQueue(accountId: string, query?: Query): Promise<Queue> {
    return this.request("GET", `/accounts/${part(accountId)}/queue`, undefined, query);
  }

  /** How far setup has got. For a new account's checklist: how many automations it has, whether one has been tried in test mode, how many starter questions it has, and whether its first DM has gone (and when). */
  getSetup(accountId: string, query?: Query): Promise<Setup> {
    return this.request("GET", `/accounts/${part(accountId)}/setup`, undefined, query);
  }

  /** Emails people sent you. Emails people replied with when an automation asked for one (ask_email), newest first, up to 1,000. Only you can see them. Disconnecting the account deletes them. */
  listEmails(accountId: string, query?: Query): Promise<List<Email>> {
    return this.request("GET", `/accounts/${part(accountId)}/emails`, undefined, query);
  }

  /** Delete an email. Deletes one collected email for good, for example when someone asks you to forget them. Uses the id from list_emails. */
  deleteEmail(emailId: string): Promise<void> {
    return this.request("DELETE", `/emails/${part(emailId)}`);
  }

  /** Try a failed DM again. Queues a first DM that didn't send, using the id from list_activity. Only works while can_retry is true: within 6 days of the comment, or 23 hours of the DM that started it, because Instagram and Facebook allow no later reply, and only while its automation still exists. */
  retryDm(runId: string): Promise<void> {
    return this.request("POST", `/runs/${part(runId)}/retry`);
  }

  /** List DM conversations. The account's 100 newest DM conversations in the Inbox, with who, the last message, unread count, tag and the automations they came through. Archived ones are left out unless asked for. Add ?filter=unread, hot_lead, got_link or archived, and ?q= to search usernames and messages. */
  listConversations(accountId: string, query?: Query): Promise<List<Conversation>> {
    return this.request("GET", `/accounts/${part(accountId)}/conversations`, undefined, query);
  }

  /** How many chats each Inbox filter holds. Conversations in the Inbox (archived ones left out), unread ones, and those tagged hot_lead, got_link and archived. */
  getInboxCounts(accountId: string, query?: Query): Promise<InboxCounts> {
    return this.request("GET", `/accounts/${part(accountId)}/inbox-counts`, undefined, query);
  }

  /** Read a conversation. One conversation with its 200 newest messages, oldest first, under messages. Reading it marks it read. A message's note says what it was when it isn't text, such as "Sent a photo". Under person, a Person object: what they commented and how far each automation got with them over the last 90 days (test mode left out), and any email they gave. */
  getConversation(conversationId: string, query?: Query): Promise<Conversation> {
    return this.request("GET", `/conversations/${part(conversationId)}`, undefined, query);
  }

  /** Tag a conversation or mark it read. Marks a conversation as a hot lead, as having got the link, or archived, and or marks it read or unread. Send tag, read or both. */
  tagConversation(conversationId: string, body: TagInput): Promise<Conversation> {
    return this.request("PATCH", `/conversations/${part(conversationId)}`, body);
  }

  /** Reply in a conversation. Queues a DM reply. Instagram only allows one within 24 hours of the person's last message (see can_reply and reply_until), and it's refused in test mode. Replies count towards the hourly limit, so a busy account may send it a little later. Returns the message with state queued. Add id, a UUID you make up, and the same reply sent again with it (after a timeout, say) is still one message. */
  replyToConversation(conversationId: string, body: ReplyInput): Promise<Message> {
    return this.request("POST", `/conversations/${part(conversationId)}/replies`, body);
  }

  /** Get an automation. One automation. Its numbers (stats and days) only come with list_automations. */
  getAutomation(automationId: string, query?: Query): Promise<Automation> {
    return this.request("GET", `/automations/${part(automationId)}`, undefined, query);
  }

  /** Change an automation. Send only the fields to change; the rest stay as they are. Set enabled to false to pause it. Its numbers (stats and days) only come with list_automations. */
  updateAutomation(automationId: string, body: AutomationChanges): Promise<Automation> {
    return this.request("PATCH", `/automations/${part(automationId)}`, body);
  }

  /** Duplicate an automation. Makes a copy on the same account called "<name> (copy)", switched off, so it never answers comments by surprise. Change its post or words with update_automation, then set enabled to true. A copy of a next-post automation waits for your next post again. Its numbers (stats and days) only come with list_automations. */
  duplicateAutomation(automationId: string): Promise<Automation> {
    return this.request("POST", `/automations/${part(automationId)}/duplicate`);
  }

  /** Who already commented. For a comment automation on one post: how many people commented a matching word on that post in the last 6 days and haven't had a DM from it, so could be messaged now with rewind_automation. Sends nothing. Instagram and Facebook allow a reply up to 7 days after a comment, and a day is left for the queue. Reads up to the post's 200 newest comments (capped is true when there were more). available is false, with the reason, for other automations or one that's off. */
  previewRewind(automationId: string, query?: Query): Promise<Rewind> {
    return this.request("GET", `/automations/${part(automationId)}/rewind`, undefined, query);
  }

  /** Message people who already commented. Sends the automation's DM to the people preview_rewind counts, exactly as if they'd just commented: one reply per person per post, the hourly limit's queue, your plan's DMs and test mode all apply. Doing it again messages nobody twice. Check the count with preview_rewind first. */
  rewindAutomation(automationId: string): Promise<RewindStarted> {
    return this.request("POST", `/automations/${part(automationId)}/rewind`);
  }

  /** Delete an automation. It stops replying straight away. Its numbers stay in your analytics, and links already sent keep working. */
  deleteAutomation(automationId: string): Promise<void> {
    return this.request("DELETE", `/automations/${part(automationId)}`);
  }

  /** Your referral link and its numbers. Your own link to share GooseDM, and how it's doing: browsers that opened it, sign-ups through it, how many of them pay, and each of the last 30 days (UTC). Counts and dates only, never who signed up. Nobody pays yet, so paying is 0, and rewards are to be confirmed. */
  getReferral(query?: Query): Promise<Referral> {
    return this.request("GET", `/referral`, undefined, query);
  }

  /** Get a new referral link. Swaps your referral code for a new one. The old link stops working straight away. Your numbers so far stay. */
  newReferralCode(): Promise<Referral> {
    return this.request("POST", `/referral/code`);
  }
  // </generated>
}

export default GooseDM;
