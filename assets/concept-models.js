(function () {
  "use strict";
  const models = {};
  function add(topic, names, title, explanation, inputs, checkpoint, reference = []) {
    const scenarios = inputs.map(([name, stages, outcome]) => ({ name, stages, outcome }));
    const [question, answer] = checkpoint;
    const [label, url] = reference;
    (models[topic] ||= []).push({ names, title, explanation, scenarios, question, answer, reference: label, url });
  }

  add("web-fundamentals", ["URL anatomy"], "Trace a URL from the address bar to the server", [
    "A URL separates the resource identifier into fields. The scheme selects the rules for interpreting the rest. For an HTTPS URL, the host and port determine the network destination. The path and query are data the origin receives and can use to select a representation. A fragment identifies a location or state handled on the client after the resource is selected.",
    "Changing a query parameter and changing a fragment can both change what a person sees. They cross different boundaries. For example, server-side product search can read a query parameter, while an in-page anchor is interpreted locally. Use the URL API to edit fields, since it handles encoding and separates components that look alike in a raw string."
  ], [
    ["Change the query", [["Input", "/products?color=red#reviews"], ["Wire request", "Origin receives /products?color=red"], ["Browser", "Applies #reviews to the returned document"]], "The origin can choose which products to return for color=red."],
    ["Change only the fragment", [["Input", "/products?color=red#specs"], ["Same fetch target", "The path and query remain /products?color=red"], ["Browser", "Changes the indicated location to #specs"]], "A same-document fragment navigation normally updates client-side state without fetching a new document."]
  ], ["Where would you put a filter the backend has to apply?", "Put it in the query or a documented request field the backend receives. A fragment by itself never reaches the origin."],
  ["MDN URL API", "https://developer.mozilla.org/en-US/docs/Web/API/URL"]);

  add("web-fundamentals", ["box-sizing", "box-sizing strategy"], "Compute an element’s final width", [
    "The content box encloses the area where text and children lay out. Padding occupies space between that content and the border. The margin sits outside the border and affects layout relative to neighbors. The box-sizing value determines which of those rectangles receives the declared width.",
    "This example assumes a normal block with width 240 px, 16 px padding on each side, 2 px borders and 12 px margins. It excludes scrollbar width, min/max widths and special layouts such as tables."
  ], [
    ["content-box", [["Width applies to", "Content = 240 px"], ["Add paddings and borders", "240 + 32 + 4 = 276 px"], ["Horizontal margin box", "276 + 24 = 300 px"]], "The visible border box is 276 px wide."],
    ["border-box", [["Width applies to", "Border box = 240 px"], ["Subtract paddings and borders", "240 − 32 − 4 = 204 px"], ["Horizontal margin box", "240 + 24 = 264 px"]], "The content gets 204 px of space and the visible box stays 240 px wide."]
  ], ["Does border-box include margin?", "No. box-sizing only changes the meaning of a declared sizing property. The margins remain outside the border box."],
  ["MDN introduction to the CSS box model", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Introduction"]);

  add("javascript-typescript", ["Microtask and macrotask queues", "queueMicrotask"], "Follow the browser’s task and microtask queues", [
    "Synchronous JavaScript runs on the current call stack. Scheduling a timer makes its callback eligible as a future task. Scheduling a promise reaction or calling queueMicrotask places a callback in the microtask queue. At a checkpoint after the current task, the browser drains queued microtasks before it starts another task.",
    "Microtasks can enqueue more microtasks and keep that checkpoint busy. A browser can render between tasks, depending on its rendering schedule. A long chain of microtasks therefore does not guarantee that a spinner or input response gets painted."
  ], [
    ["Promise callback", [["Current task", "Log A, schedule a zero-delay timer T, then schedule a promise reaction P"], ["Microtask checkpoint", "Run P after A finishes"], ["Later task", "Run T when its timer task is selected"]], "Observable order in this example is A → P → T."],
    ["Nested microtask", [["Current task", "Log A, schedule timer T, queue microtask P"], ["Microtask checkpoint", "P queues Q. The checkpoint also drains Q"], ["Later task", "T can run only after the checkpoint finishes"]], "Observable order is A → P → Q → T. Repeating that nested scheduling would delay other work."]
  ], ["Will a zero-delay timer interrupt a running JavaScript function?", "No. The current call stack finishes first. The timer only makes a later task eligible."],
  ["The Modern JavaScript Tutorial on the event loop", "https://javascript.info/event-loop"]);

  add("react-nextjs", ["Batching"], "Reduce React’s queued state updates", [
    "Each render captures a snapshot of state. Event handlers created by that render see the same snapshot for the duration of the handler. Calling a setter queues work for React. Its eventual result depends on whether each queue entry is a replacement value or a function that receives the state computed by previous entries.",
    "Batching lets React process multiple updates together. It does not make a variable from the current render mutate. Use functional updaters whenever the next value depends on the queued value."
  ], [
    ["Queue replacement values", [["Render snapshot", "count is 0"], ["Three setter calls", "Queue replacement 1, replacement 1, replacement 1"], ["Next render", "React processes 0 → 1 → 1 → 1"]], "Final count = 1."],
    ["Queue updater functions", [["Render snapshot", "count is 0"], ["Three setter calls", "Queue c → c + 1 three times"], ["Next render", "React processes 0 → 1 → 2 → 3"]], "Final count = 3."]
  ], ["Starting at 0, what do replace with 5, increment, and replace with 0 produce?", "0. The middle function computes 6 after the first replacement. The final replacement discards that intermediate value."],
  ["React state update queues", "https://react.dev/learn/queueing-a-series-of-state-updates"]);

  add("testing-tooling", ["Locators"], "Observe readiness instead of guessing timing", [
    "A Playwright locator describes how to find an element at the time an action runs. For a click, the framework checks whether the target is in a suitable state, including visibility, stability, and whether it receives events. That helps when a framework replaces nodes while rendering.",
    "An actionable button only establishes a UI condition. Business completion, such as a successful order submission, still needs an assertion on an outcome the user can observe. Prefer a locator tied to user-visible semantics and a specific assertion about the result."
  ], [
    ["Use a fixed wait", [["Start", "Open checkout, then sleep 500 ms"], ["Delayed render", "The button appears at 800 ms"], ["Attempt", "The test's timing assumption fails before useful evidence exists"]], "The result depends on machine and network speed."],
    ["Use locators and assertions", [["Start", "Find the checkout button by role and name"], ["Actionability", "Click waits for an actionable match within the timeout"], ["Outcome", "Assert the confirmation associated with the test order"]], "The test is synchronized with observable behavior, with a bounded timeout."]
  ], ["Why should a successful click and an order confirmation be separate checks?", "The click proves the control could be used. The confirmation proves a later business outcome. The request could still fail after the click."]);

  add("performance-security", ["Critical rendering path"], "Find the dependency that delays visible content", [
    "The browser parses HTML into a DOM and builds style information from CSS. It calculates style and layout before painting. A stylesheet needed to determine the initial styles can delay first render. A synchronous parser-blocking script can also interrupt HTML parsing, potentially while that script waits on relevant CSS.",
    "A request duration alone does not reveal whether optimizing that file will improve the first visible result. The useful evidence is dependency order: identify which wait prevents the first paint. The illustrative timings below are simplified and assume the named resources are on the critical path."
  ], [
    ["Styles are the bottleneck", [["HTML", "DOM preparation finishes at 130 ms"], ["Stylesheet", "CSS required for initial render finishes at 300 ms"], ["Render", "Style and layout can proceed around 300 ms"]], "Making a nonblocking analytics image smaller cannot remove the CSS wait."],
    ["Styles arrive early", [["HTML", "DOM preparation still finishes at 130 ms"], ["Stylesheet", "Required CSS finishes at 110 ms"], ["Render", "The HTML path now limits initial render"]], "Further CSS speedups would only help if they change another dependency."]
  ], ["What would you measure to validate a suspected bottleneck?", "Use a trace showing request dependencies, style and layout work, and paint. Repeat a controlled change under similar cold-cache and network conditions."]);

  add("frontend-architecture", ["Design tokens"], "Trace a color decision through token layers", [
    "A design token represents a named decision, such as a base color or an accessible foreground role. Foundation values describe the palette. Semantic tokens describe what a value means in context. Components can bind to semantic roles so several themes share the same design contract.",
    "Changing a foundation value can affect every semantic token that depends on it. To change one theme or component family safely, inspect the dependency direction and verify contrast and interaction states. A token name is a contract developers and design tools can both consume."
  ], [
    ["Component uses raw color", [["Button text", "Style uses a hard-coded palette value"], ["Dark theme", "The background changes but the text stays fixed"], ["Validation", "Contrast must be repaired at each use site"]], "Theme changes require finding every consumer of the literal."],
    ["Component uses semantic token", [["Button text", "Style uses fg.action.primary"], ["Theme switch", "The theme supplies the corresponding foreground and surface values"], ["Validation", "Test the role against the correct background in both themes"]], "The same component uses the right theme contract with fewer local overrides."]
  ], ["Why should success messages avoid a token named green-500?", "A semantic success token captures the intent. Themes and accessibility requirements can use a different value while preserving that role."]);

  add("java-core", ["Virtual threads"], "Separate task concurrency from database capacity", [
    "Virtual threads are managed by the JVM and run on carrier threads. Many blocking operations can park a virtual thread while the task waits, freeing a carrier for other work. This can make a thread-per-task model practical for large I/O-bound workloads.",
    "That scheduling benefit changes the cost of waiting. It does not increase CPU, connection-pool capacity, or remote-service quotas. When concurrency is cheap, explicitly limit access to scarce resources and examine pool wait time, timeouts, and active requests."
  ], [
    ["Admit all requests", [["Burst", "1,000 tasks attempt database work"], ["Pool", "20 connections are active and other tasks wait"], ["Pressure", "Queue latency grows even if parked threads are inexpensive"]], "With 100 ms per query, the idealized pool capacity is roughly 200 queries per second."],
    ["Bound database-facing work", [["Burst", "Requests pass through a bounded admission policy"], ["Pool", "20 connections remain the capacity constraint"], ["Pressure", "Deadlines or rejection keep the waiting population bounded"]], "Peak theoretical throughput is still roughly 200 per second. Tail behavior is better controlled."]
  ], ["Would changing to virtual threads fix a slow query that holds each connection for seconds?", "No. Investigate the database operation and its plan first. Virtual threads can change waiting overhead but cannot shorten the time a connection is occupied."]);

  add("data-structures-algorithms", ["Dijkstra's algorithm"], "Watch distance estimates converge", [
    "Dijkstra’s algorithm maintains tentative best distances from a source and repeatedly settles the smallest known distance. Relaxing an edge compares the current destination estimate with the path through the current vertex. Nonnegative edge weights guarantee that a path through an unsettled vertex cannot later improve a settled shortest distance.",
    "A priority queue is an implementation tool for choosing the next lowest tentative distance. If it can hold stale entries, discard an entry when its distance differs from the current best value. The algorithm tracks total edge weight rather than the number of hops."
  ], [
    ["Direct path costs more", [["Start", "A → B costs 8, A → C costs 2, C → B costs 3"], ["Settle C", "2 is smaller than B’s tentative 8"], ["Relax B", "2 + 3 improves B from 8 to 5"]], "Shortest distance A → B is 5 through C."],
    ["Direct path costs less", [["Start", "A → B costs 4, A → C costs 2, C → B costs 3"], ["Settle C", "B has tentative distance 4"], ["Relax B", "2 + 3 = 5 cannot improve 4"]], "Shortest distance A → B is 4 using the direct edge."]
  ], ["Why would a negative edge invalidate the settling argument?", "A later vertex could lead through a negative edge and improve the distance of a vertex already settled. A different algorithm is required for general graphs with negative edges."]);

  add("spring-ecosystem", ["@Transactional"], "Trace where a Spring transaction actually begins", [
    "In Spring’s usual proxy mode, the transaction interceptor is attached before a method on a managed bean. At the proxy boundary, the interceptor interprets transaction metadata, joins or opens a transaction according to propagation, invokes business code, and finishes according to its rollback rules.",
    "A direct self-invocation does not take that path. An annotated inner method called through this can still run while the outer transaction is active, but its own propagation request is not separately intercepted. Distinguish actual transaction boundaries from annotations in the source."
  ], [
    ["Call an injected service proxy", [["Outer work", "Transaction A starts and writes record A"], ["Proxy invocation", "Inner method requests REQUIRES_NEW and writes record B in transaction B"], ["Completion", "B commits. Outer transaction A rolls back."]], "B survives and A is rolled back, assuming B’s work did not depend on A’s uncommitted state."],
    ["Call an inner method on this", [["Outer work", "Transaction A starts and writes record A"], ["Direct method call", "No inner proxy advice. Record B is written using A’s transaction."], ["Completion", "Outer transaction rolls back."]], "Both records roll back because there was no independent transaction for B."]
  ], ["How can an integration test prove which boundary ran?", "Force the outer operation to roll back, then query both records in a separate transaction. Check the surviving record against the intended propagation and make sure the test itself does not wrap both observations in one rollback-only transaction."],
  ["Spring declarative transaction annotations", "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html"]);

  add("api-design", ["Idempotency keys"], "Distinguish a retry from a new intent", [
    "An idempotency key is a client-generated identifier for one intended operation. The server records the key, who owns it, and enough information to validate and replay the outcome. Persist the record and the relevant local side effect in a shared atomic boundary, or explicitly coordinate them when they span systems.",
    "A timeout proves the client did not receive the answer. It does not prove that the server failed to commit. The key lets the server distinguish a repeated attempt from a new operation. A different payload under an existing key is a contract error, even if the route is unchanged."
  ], [
    ["Response is lost after commit", [["First attempt", "Scoped key k7 and order addition are committed"], ["Retry", "Same caller sends the same request with k7"], ["Lookup", "Stored outcome is returned"]], "One order is created."],
    ["Payload changes", [["First attempt", "k7 was committed for a total of 30"], ["Retry", "Request with k7 now submits a total of 60"], ["Lookup", "Stored fingerprint differs"]], "Reject the mismatched reuse according to the API contract."]
  ], ["When is a record of the key insufficient on its own?", "When the side effect and the key can commit independently. A failure between them can either duplicate an effect or record completion without performing it."]);

  add("databases", ["Isolation levels"], "Compare snapshot consistency and serializable outcomes", [
    "MVCC lets a database present row versions according to a transaction’s visibility rules. Snapshot consistency makes a transaction’s reads coherent relative to its snapshot. It can still be possible for two snapshots to justify changes that affect different rows and together violate a business invariant.",
    "In PostgreSQL, Serializable isolation can abort a transaction that participates in a conflict pattern inconsistent with serial execution. The application must rerun the full transaction, including the query that led to the decision. This example assumes the invariant is checked in application SQL and there is no additional locking or constraint."
  ], [
    ["Repeatable Read", [["Start", "Ada and Lin both read two enabled operators"], ["Write", "Each disables a different operator"], ["Concurrent commit", "Neither overwrites the row the other changed"]], "Both writes can commit and leave zero operators enabled."],
    ["Serializable", [["Start", "Each reads the same two enabled operators"], ["Conflict", "Both decisions depend on data the other transaction changes"], ["Recheck", "On serialization failure, retry the complete failed transaction"]], "The retried transaction sees one operator remaining and declines its update."]
  ], ["Why must the entire transaction be retried instead of only the UPDATE?", "The original decision came from an older snapshot. A retry that skips the reads can repeat a decision that is no longer valid."],
  ["PostgreSQL transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html"]);

  add("messaging-streaming", ["Offset", "At-least-once"], "Recover a Kafka consumer safely after interruption", [
    "An offset identifies the position of a record within one partition. A committed consumer offset tracks where an assigned consumer should resume. Offset management and business effects at an external destination are independent unless the system explicitly coordinates them.",
    "If a database write finishes before the offset is committed, a replacement consumer can see the same event again. If the offset is committed first, a crash can skip an uneffected record. Persist a stable event identifier with the business update or use another replay-safe destination operation."
  ], [
    ["Write succeeds before a crash", [["Read", "Partition offset 41, event ID E"], ["Effect", "Inventory update and E recorded together"], ["Recover", "Resume from prior committed position and see E again"]], "The event is read again, but the inventory change is applied once."],
    ["Offset committed too soon", [["Read", "Partition offset 41, event ID E"], ["Offset commit", "Next position is recorded as 42"], ["Crash", "The inventory write never starts"]], "A replacement consumer resumes at 42 and does not apply event E."]
  ], ["Where must deduplication state be recorded for this design?", "In the same atomic database boundary as the inventory update. If they can commit separately, the same partial failure can still lose or duplicate work."],
  ["Apache Kafka documentation", "https://kafka.apache.org/documentation/"]);

  add("python-go-scripting", ["Goroutines"], "Give every goroutine an exit condition", [
    "A goroutine is a concurrent execution of a Go function scheduled by the runtime. It can pause while waiting on a channel, I/O or synchronization. A channel send requires buffer space or a corresponding receiver. If the receiver stops early, a producer can remain blocked indefinitely.",
    "Cancellation is cooperation. Pass a context, then select between a send and the cancellation signal. The producer that owns the output channel can close it when it finishes. Consumers should not close a channel that other goroutines might still send to."
  ], [
    ["Consumer stops early", [["Producer", "Sends first result"], ["Consumer", "Reads first result and returns"], ["Producer", "Blocks on second send with nobody receiving"]], "The goroutine can outlive the request."],
    ["Consumer cancels its context", [["Producer", "select waits for channel send or context cancellation"], ["Consumer", "Reads first result and cancels"], ["Producer", "Receives cancellation and exits"]], "The request has a bounded task lifetime."]
  ], ["Does changing to a buffer guarantee the leak is gone?", "No. A faster producer can fill any fixed-size buffer. It also still needs an owner and an exit condition."]);

  add("distributed-systems", ["Retry budgets"], "Follow retries across service layers", [
    "A retry budget bounds extra attempts from a logical request or from a population of requests. It prevents each calling layer from independently amplifying load against the same dependency. Retries consume time and capacity even when their callers already expect an answer.",
    "If three stacked layers each try three times and every failed attempt reaches the bottom, the worst-case multiplication is 3 × 3 × 3. Sharing a deadline and using one explicit retry owner can bound the deepest fanout. The right owner is the layer that can reason about replay safety and remaining time."
  ], [
    ["Independent retry loops", [["Gateway", "3 attempts"], ["Application", "3 attempts per gateway try"], ["Data client", "3 attempts per app try"]], "A worst-case upper bound of 27 dependency calls for one request."],
    ["One retry owner", [["Gateway", "Propagates a deadline"], ["Application", "Retries at most twice after verifying idempotency"], ["Data client", "One call per application attempt"]], "At most 3 dependency calls, and fewer if the deadline has expired."]
  ], ["When does adding a fourth retry make reliability worse?", "During saturation it can add load without improving recovery. Inspect dependency errors, saturation, retries per success, and remaining deadlines before increasing retries."]);

  add("software-architecture", ["Bounded context"], "Map different meanings of the same business word", [
    "A bounded context makes a domain model internally coherent. Its boundaries define where a term, its rules, and who owns decisions have a consistent meaning. The same word can represent different work and data elsewhere in the business.",
    "A context boundary should expose deliberate messages or APIs and map concepts that differ across contexts. It can exist inside a modular monolith as well as across services. Independence comes from ownership and contractual behavior, not process count alone."
  ], [
    ["Shared model everywhere", [["Checkout", "Order means intent to buy"], ["Billing", "Interprets the same field as legally invoiced"], ["Change", "A payment requirement changes an unrelated checkout state"]], "One overloaded model couples teams across unlike business rules."],
    ["Translate a billing outcome", [["Checkout", "Owns submitted purchase intent"], ["Billing", "Owns invoice-issued decision"], ["Integration", "InvoiceIssued maps into checkout’s own status model"]], "The systems agree on an event contract without sharing every internal rule."]
  ], ["Which context should own the order identifier and which should own settlement?", "Establish the issuer of each identity explicitly. The payment or billing context owns its settlement decision, and other contexts consume the documented outcome using stable references."]);

  add("backend-security", ["Enforcing tenant data security", "RBAC (role-based)"], "Verify tenant scope separately from role permission", [
    "A role answers whether an identity may attempt a class of operation, such as reading invoices. Tenant authorization determines whether the specific invoice belongs to the tenant or membership that the identity is allowed to access. Both checks are needed to keep the boundary consistent.",
    "Derive scope from trusted identity and membership, enforce it at the service or data boundary, and apply the same policy to detail reads, lists and background jobs. Tests should cover allowed requests as well as denied requests with synthetic tenant records."
  ], [
    ["Authorized document", [["Identity", "Analyst belongs to tenant A"], ["Policy", "Analyst may read invoices in authorized tenant scope"], ["Data scope", "Requested invoice belongs to A"]], "The service may return the invoice."],
    ["Same role, different tenant", [["Identity", "Same analyst from tenant A"], ["Policy", "Role still permits invoice reads"], ["Data scope", "Requested invoice belongs to tenant B"]], "The resource-scoped authorization denies the request."]
  ], ["What needs testing in an invoice list endpoint besides the rows themselves?", "Counts, pagination metadata, cache scope and aggregate fields can reveal data outside the authorized tenant. Verify all outputs honor the same boundary."],
  ["OWASP Authorization Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"]);

  add("ai-engineering", ["Retrieval recall and precision"], "Work out whether retrieval or generation failed", [
    "Retrieval precision asks what fraction of returned passages were relevant. Recall asks what fraction of all relevant passages in the benchmark were returned. A generator then uses retrieved context to produce an answer, so retrieval and answer correctness need separate evidence.",
    "In this example the evaluator knows that exactly two passages contain required evidence. In a real corpus, relevance labels are incomplete and query-dependent. Preserve access boundaries before supplying retrieved passages to the model, then evaluate grounding and abstention separately."
  ], [
    ["Top four include both passages", [["Relevant corpus", "2 labeled passages"], ["Retrieved", "2 relevant and 2 irrelevant"], ["Measure", "Precision = 2/4. Recall = 2/2."]], "If answer evidence is still missing, inspect generation or evidence use."],
    ["Retriever misses one passage", [["Relevant corpus", "2 labeled passages"], ["Retrieved", "1 relevant and 3 irrelevant"], ["Measure", "Precision = 1/4. Recall = 1/2."]], "One required passage never reached the generator. Repair retrieval or abstain."]
  ], ["Why can precision improve while recall falls?", "Returning fewer results can remove irrelevant passages, improving the fraction that are relevant, while also dropping required evidence and reducing recall."]);

  add("linux-networking", ["DNS resolution"], "Find which DNS answer a client can see", [
    "A client normally asks a recursive resolver rather than querying the DNS hierarchy itself. A resolver can return a cached resource record while its TTL permits reuse. On a miss it follows delegations to an authoritative server and caches the answer subject to record semantics and resolver policy.",
    "An authoritative answer can change while some recursive caches continue serving a previously valid record. That is a normal consequence of distributed caching. When investigating a planned change, compare the answer, its TTL, and the resolver the affected application actually uses."
  ], [
    ["Cached result remains valid", [["Client", "Asks its configured resolver"], ["Resolver", "Existing address A has 80 seconds of TTL left"], ["Resolve", "Returns A without following delegations"]], "A recently changed authoritative record may still look old at this resolver."],
    ["Cache expired", [["Client", "Asks the same configured resolver"], ["Resolver", "Follows delegations after the cache miss"], ["Resolve", "Authoritative server returns address B"]], "The resolver can now answer using B."]
  ], ["Will changing the authoritative TTL now shorten a TTL already cached elsewhere?", "No. Existing caches have metadata from their earlier response. Plan changes by adjusting TTL sufficiently ahead of the migration."]);

  add("aws", ["Subnets and route tables"], "Follow private workload traffic to two destinations", [
    "A subnet uses a route table to decide the next hop for an IP destination. More specific routes override less specific fallback routes where applicable. Route selection and security authorization answer separate questions. A successful route tells you where traffic goes. Security groups and other policy layers determine whether it can pass.",
    "An application subnet can use an S3 gateway endpoint route for regional S3 traffic while sending external API traffic through a configured NAT path. Draw the request and return path and record the zone dependencies. An outbound dependency can fail even when the application's load balancer and database are both healthy."
  ], [
    ["Reach Amazon S3", [["Destination", "Traffic matches the S3 prefix-list route"], ["Next hop", "Gateway endpoint"], ["Authorization", "Endpoint and service permissions still apply"]], "This destination can bypass the NAT path in the example design."],
    ["Reach an internet API", [["Destination", "Traffic uses the 0.0.0.0/0 fallback route"], ["Next hop", "Configured NAT egress"], ["Authorization", "Security rules and the remote endpoint must allow the flow"]], "This dependency still relies on the egress path."]
  ], ["Why can S3 reads succeed when calls to an external API time out?", "The two requests can use different routes and failure domains. Verify DNS, selected route, policy and egress health for the actual destination."]);

  add("serverless-event-driven", ["Cold starts", "Latency and cold starts"], "Break down first-request and reused-environment latency", [
    "A cold start happens when the platform prepares a new execution environment before the function handler can serve an invocation. Initialization includes platform work and application setup, which can include loading libraries or creating clients. A reused environment can skip some of that work, but applications cannot assume reuse.",
    "Cold-start time and handler execution time respond to different changes. Compare the two timing components under burst traffic. Provisioned capacity can reduce cold starts for the portion of traffic it covers at an added operating cost."
  ], [
    ["New environment", [["Initialize", "Prepare the runtime and run setup, 260 ms"], ["Handle", "Execute the same request, 40 ms"], ["Measure", "Illustrative total = 300 ms"]], "With this mix, a cold request is dominated by initialization."],
    ["Environment already ready", [["Initialize", "Application setup already completed"], ["Handle", "Execute the same request, 40 ms"], ["Measure", "Illustrative total = 40 ms"]], "Changing initialization may do little for this particular invocation."]
  ], ["Why can average latency look normal while p99 regresses?", "Cold starts can affect only a small fraction of invocations. Segmentation by environment initialization and burst pattern makes their tail effect visible."]);

  add("azure-gcp", ["VNet peering"], "Check what peering gives a multi-network design", [
    "Azure VNet peering provides private connectivity between paired virtual networks. It links their address spaces under the configured peering settings. A peering connection is not automatically a general-purpose router for traffic between every network connected to either peer.",
    "In a hub-and-spoke design, explicitly inspect routes, security rules, any gateway-transit settings and the actual forwarding device. Review onward and return paths. A network security group can still deny correctly addressed traffic."
  ], [
    ["Spoke A reaches the hub", [["Routing", "A and hub have a configured peering"], ["Forwarding", "Use the peering path for the hub prefix"], ["Policy", "Check destination and source rules"]], "A hub resource can be reached if policy and addressing allow it."],
    ["Spoke A reaches spoke B through hub", [["Routing", "A peers with hub and B peers with hub"], ["Forwarding", "The two peerings do not themselves provide transit"], ["Design", "Add explicit transit or direct connectivity where appropriate"]], "A successful hub test does not prove spoke-to-spoke reachability."]
  ], ["What should be demonstrated before calling this topology redundant?", "Verify both directions, the forwarding dependencies under failover, and the permitted traffic. A diagram or an active peering status alone does not demonstrate end-to-end behavior."]);

  add("devops-cicd", ["Caching and artifacts", "Artifact and package repositories"], "See why a cache cannot identify a release", [
    "A cache is an optimization whose content may be missing or invalidated at any time. A build artifact is an intentional output tied to inputs, verification evidence and a retention policy. Deployment should reference a particular immutable artifact so each environment runs the intended bits.",
    "If staging and production build independently from a branch or mutable dependency snapshot, they can produce different outputs even with the same public version label. Promote the recorded digest and retain enough metadata to identify how it was built."
  ], [
    ["Rebuild for production", [["Stage", "Test artifact A"], ["Deploy", "Build again from a mutable set of inputs"], ["Evidence", "New digest may differ from A"]], "Production might receive an artifact that was never tested in staging."],
    ["Promote an immutable digest", [["Stage", "Test A and record its digest"], ["Deploy", "Refer to that exact digest"], ["Rollback", "Select an earlier approved digest"]], "Deployment evidence follows the actual executable artifact."]
  ], ["Can disabling the dependency cache change what a reproducible build produces?", "It can change build speed. The same declared inputs should resolve to the same output under the chosen reproducibility contract. A differing build indicates uncaptured inputs or nondeterminism to investigate."]);

  add("infrastructure-as-code", ["import and moved blocks", "Blast radius and state splitting"], "Refactor Terraform ownership without replacing a resource", [
    "Terraform tracks a managed remote object by its address in state. Renaming a resource or moving it into a module changes that address. An address is distinct from the provider's remote identifier. If the mapping changes without an explicit migration, the plan can interpret one address as removed and the other as a new object.",
    "A moved block tells Terraform that an object already tracked at one address should now be associated with another. Inspect the generated plan and verify the remote identity remains the same. Separate an address-only refactor from actual resource changes when reviewing risk."
  ], [
    ["Address changes without migration", [["Before", "State maps old address to remote object X"], ["Code", "Configuration declares the new address"], ["Plan", "New address has no mapping to X"]], "The plan can propose replacement work, despite the intended refactor being structural only."],
    ["Declare the move", [["Before", "State already tracks X at the old address"], ["Code", "A moved block maps old to new"], ["Plan", "Check the move and look for unrelated attribute changes"]], "The address can change while the same remote resource remains managed."]
  ], ["Why is reading the plan still necessary after adding a moved block?", "Provider behavior or other configuration changes can still require modifications or replacement. The move only handles the address relationship."],
  ["Terraform module refactoring", "https://developer.hashicorp.com/terraform/language/modules/develop/refactoring"]);

  add("kubernetes-containers", ["Liveness, readiness and startup probes"], "See what happens when a Pod reports each kind of failure", [
    "Readiness decides whether the Pod should receive normal Service traffic. Liveness detects a process the kubelet should restart after configured thresholds. A startup probe delays liveness and readiness checks until a slow-starting container has initialized successfully.",
    "A temporary downstream outage usually calls for an explicit degraded-mode choice. Restarting all busy or dependent replicas can deepen the outage. Choose probe signals that reflect the action you want, set timing thresholds deliberately, and verify them in a controlled cluster."
  ], [
    ["Readiness fails", [["Event", "Pod can no longer successfully serve requests"], ["Kubernetes", "Updates Pod readiness and removes normal traffic eligibility"], ["Process", "The container can continue running"]], "The Pod can recover in place and rejoin traffic after it becomes ready."],
    ["Liveness fails repeatedly", [["Event", "A local deadlock makes the process unrecoverable"], ["Kubelet", "Configured failure threshold is reached"], ["Process", "Container is restarted under the workload’s restart policy"]], "The action is process recovery. Verify it fixes the failure rather than restarting a healthy process."]
  ], ["What could happen if liveness simply checks the shared database?", "A database incident could force unrelated app replicas into a restart loop. Then even available capacity is reduced and recovery is harder."],
  ["Kubernetes Pod lifecycle and probes", "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"]);

  add("kubernetes-containers", ["Controllers and reconciliation loops"], "Compare a Pod failure with a Deployment update", [
    "A controller compares observed state with a declared desired state and takes actions to reduce the difference. A Deployment manages ReplicaSets, and ReplicaSets maintain Pod counts. A Pod is an instance. The workload spec and identity of the owner determine what should happen when an instance changes.",
    "A reconcile is usually triggered by a watch event, a resync or a retry. The controller must tolerate repeated events and partial work. A healthy reconcile eventually converges, but a blocked dependency, quota or schedule constraint can leave work pending."
  ], [
    ["One replica disappears", [["Desired", "Two Pods using template V1"], ["Observed", "One running Pod remains"], ["Action", "Existing ReplicaSet creates another V1 Pod"]], "The replica identity changes while the workload template stays the same."],
    ["Image changes", [["Desired", "Deployment template becomes V2"], ["Observed", "V1 Pods still serve"], ["Action", "Deployment typically creates or selects a matching ReplicaSet and rolls forward"]], "A rollout changes the template. Readiness and rollout settings influence the transition."]
  ], ["Why does repeatedly deleting an unschedulable Pod rarely fix it?", "The owner will replace it with the same spec. Identify the scheduling constraint, capacity or policy that prevents convergence."]);

  add("platform-engineering", ["Sync policies, status and health"], "Separate GitOps drift from runtime health", [
    "Desired state lives in the configured source. Sync status compares live objects with the supplied desired manifests. Health describes whether some application resources are functioning as expected. A healthy deployment can drift, and a fully synced deployment can have unhealthy Pods.",
    "Reflect on which state should trigger action. Automated reconciliation can restore desired state after a manual change, but healing policy depends on settings. Use an approved process for time-bounded emergency changes and record how Git and runtime converge afterward."
  ], [
    ["Synced but unhealthy", [["Git", "Image tag is version 2"], ["Cluster", "Deployment spec agrees with Git"], ["Runtime", "Readiness remains false"]], "Investigate the application and its dependencies. Sync status alone misses the incident."],
    ["Out of sync but healthy", [["Git", "Spec describes three replicas"], ["Cluster", "An operator manually scales to five"], ["Runtime", "All replicas are ready"]], "The drift needs a policy decision even while the service is healthy."]
  ], ["Can re-running a successful sync resolve every unhealthy deployment?", "No. If the desired state is already applied, investigation should look at lifecycle and runtime evidence such as events, health checks and dependencies."]);

  add("observability-sre", ["Burn rate", "Error budget and burn rate"], "Translate bad events into error-budget consumption", [
    "An error budget is the allowable fraction of bad events implied by an SLO. An SLO of 99.9% success gives a 0.1% budget. Burn rate compares the observed bad-event fraction with that budget fraction, which lets you interpret the same metric in terms of policy.",
    "One noisy, low-volume point should not drive every alert. Interpret burn alongside the count of valid events and look at both fast and sustained time windows. This example uses request-weighted measurements and reports the rate within the observed interval."
  ], [
    ["10 bad in 10,000", [["Bad-event fraction", "10 ÷ 10,000 = 0.1%"], ["Budget fraction", "100% − 99.9% = 0.1%"], ["Burn", "0.1% ÷ 0.1% = 1×"]], "The interval burns budget at the long-run target rate."],
    ["100 bad in 10,000", [["Bad-event fraction", "100 ÷ 10,000 = 1%"], ["Budget fraction", "0.1%"], ["Burn", "1% ÷ 0.1% = 10×"]], "Budget is consumed ten times as fast in this interval."]
  ], ["Does 10× for one minute by itself tell you whether the whole monthly budget is gone?", "No. You need window duration, eligible event counts, total budget already consumed, and the SLO’s evaluation rule. A rate is not the cumulative budget."]);

  add("cloud-security", ["IAM policies in depth"], "Trace an authorization decision from evidence", [
    "An AWS authorization decision depends on the request’s principal, action, resource and context. Policies are evaluated according to their type and the account boundary. A grant must apply to the actual request. An applicable explicit deny takes precedence over an allow.",
    "For a defensive review, reconstruct the request precisely from approved logs and configuration. Separately inspect whether the action has a relevant grant and whether organizational or permission boundaries restrict it. The following cases assume a simple same-account identity grant and a matching organizational guardrail in the denied case."
  ], [
    ["Applicable grant and no deny", [["Request", "A workload reads an approved object"], ["Grant", "Identity allows the action for that object"], ["Guardrails", "No further restriction in this example"]], "Allowed, provided every other applicable policy condition is met."],
    ["Matching explicit deny", [["Request", "Same workload and action"], ["Grant", "Identity policy still allows the request"], ["Guardrail", "An applicable explicit deny matches this context"]], "Denied. Broadening the identity grant does not override that deny."]
  ], ["What facts should a diagnostic record include?", "Capture the exact principal session, action, resource and request context, plus applicable policies and the policy version or audit evidence used to reproduce the decision."],
  ["AWS policy evaluation logic", "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html"]);

  add("cloud-architecture-finops", ["Allocation and showback"], "Calculate cost per outcome with a stable allocation rule", [
    "Cost allocation associates expenses with owners or products. Showback makes that attributed cost visible without moving budget charges. Unit economics divides an attributed cost pool by meaningful outcomes such as fulfilled orders. A total spend chart alone cannot tell whether the system became more efficient.",
    "Choosing the denominator and how to allocate shared costs is a decision that affects the metric. Keep scope, window, and the definition of a completed outcome constant across periods. Distinguish measured usage from estimated allocation and track obvious exclusions."
  ], [
    ["Smaller period", [["Cost attributable to checkout", "10,000 units"], ["Completed orders", "20,000"], ["Cost per order", "10,000 ÷ 20,000 = 0.50"]], "This period has lower overall spending and higher unit cost."],
    ["Larger period", [["Cost attributable to checkout", "12,000 units"], ["Completed orders", "30,000"], ["Cost per order", "12,000 ÷ 30,000 = 0.40"]], "Spend rose 20% while the unit cost fell 20% under the same allocation rules."]
  ], ["What if the second period excludes shared networking?", "Recalculate comparable scopes before judging efficiency. A change in accounting boundaries can look like a technical improvement."]);

  add("javascript-typescript", ["Closures"], "Trace which binding a function actually reads", [
    "A closure combines a function with access to the lexical environment around its definition. The captured binding and its current value are separate. If several functions close over the same binding, a later write changes what all of them observe. Distinct bindings can start with the same value and evolve independently.",
    "This accounts for a classic loop example and also explains stale callbacks. A callback created during one render may retain that render's environment. Before adding dependencies or copying values to fix a bug, identify whether the intended behavior is to read current shared state or to remember a snapshot."
  ], [
    ["One var binding", [["Registration", "Create three callback functions inside a var i loop"], ["Loop finishes", "Their shared i is now 3"], ["Call later", "All three callbacks read the same binding"]], "Result: 3, 3, 3."],
    ["Separate let bindings", [["Registration", "Create callback at each of i = 0, 1, and 2"], ["Loop finishes", "Each callback closes over its own iteration binding"], ["Call later", "Each reads its captured iteration's i"]], "Result: 0, 1, 2."]
  ], ["Can two functions share a counter and still keep separate unrelated values?", "Yes. Place the shared counter in a common lexical scope and create separate bindings for the values that each function owns."],
  ["The Modern JavaScript Tutorial on closures", "https://javascript.info/closure"]);

  add("javascript-typescript", ["Conditional types", "Distributive conditional types"], "Evaluate a TypeScript conditional type in two ways", [
    "A conditional type chooses one of two output types based on an assignability test. When the checked type is a bare generic parameter, applying the conditional to a union can distribute the test over its members. The results are combined into a union.",
    "Wrapping the checked parameter in a tuple makes the test apply to the tuple as a whole, so you can ask whether all alternatives are assignable. This is a compile-time operation. Runtime input still needs independent validation before a static type can be trusted."
  ], [
    ["Distribute across each member", [["Input", "T is string | number"], ["Condition", "T extends string ? true : false"], ["Evaluate", "string gives true and number gives false"]], "The combined result is true | false, equivalent to boolean."],
    ["Test the union as a whole", [["Input", "T is string | number"], ["Condition", "[T] extends [string] ? true : false"], ["Evaluate", "The entire checked tuple must be assignable to [string]"]], "Result is false because number is also possible."]
  ], ["Which form asks whether an entire union is acceptable?", "Use the tuple-wrapped check. Use the distributive form when you want to classify or transform each constituent separately."],
  ["TypeScript Handbook on conditional types", "https://www.typescriptlang.org/docs/handbook/2/conditional-types.html"]);

  add("react-nextjs", ["Server vs client components"], "Trace data and code across the component boundary", [
    "A server component can perform server-side data reads and include rendered output in the framework's server-to-client payload. A client boundary identifies code that needs client behavior such as state and event handlers. Modules imported into that client dependency graph contribute to what the browser can download and run.",
    "The boundary also constrains data. Only supported values can be transferred and an object passed as a prop should be considered browser-visible. Keep credentials and private database fields server-side. Send a minimal view model and let authorization remain server-owned for subsequent requests."
  ], [
    ["Small interactive island", [["Server", "Fetch product using trusted credentials"], ["Boundary", "Send a public product ID and quantity"], ["Client", "Hydrate the quantity control"]], "The broad catalog layout stays server-rendered, and only the control needs interactive client code."],
    ["Large client boundary", [["Boundary", "Mark a high-level screen as a client entry"], ["Bundler", "Follow its client-side dependencies"], ["Client", "Download and hydrate the larger interactive tree"]], "More code can ship to the browser. Move the boundary closer to the control if the surrounding work can remain server-side."]
  ], ["Can a client boundary enforce access to a record?", "No. Its role is execution and serialization. Enforce record access when the server reads or mutates the resource."],
  ["Next.js Server and Client Components", "https://nextjs.org/docs/app/getting-started/server-and-client-components"]);

  add("java-core", ["Java Memory Model, happens-before"], "Separate task completion from write visibility", [
    "The Java Memory Model describes what values a thread may observe when operations run concurrently. A happens-before edge provides a visibility and ordering guarantee between operations. It is an abstract ordering relationship. The order of log lines or wall-clock observations alone does not establish it.",
    "A write to a volatile reference or flag happens-before a later read of that same volatile variable in the relevant synchronization order. This can publish ordinary writes performed earlier by the same producer. It does not turn an unrelated read-modify-write operation into an atomic update."
  ], [
    ["Plain completion flag", [["Producer", "Writes result = 42"], ["Signal", "Writes a normal boolean ready = true"], ["Consumer", "Reads ready and then result"]], "Without further synchronization, the program has no suitable visibility guarantee."],
    ["Volatile completion flag", [["Producer", "Writes result = 42"], ["Signal", "Writes volatile ready = true"], ["Consumer", "Observes that volatile write, then reads result"]], "The prior result write is published to the consumer in this single-publication example."]
  ], ["Why can volatile count++ still lose increments?", "The volatile read and write each have visibility semantics. The read, arithmetic, and write are still a multi-operation sequence that two callers can interleave."]);

  add("databases", ["Cache-aside (lazy loading)"], "Follow a cache invalidation race", [
    "Cache-aside puts population under application control. A read checks the cache and fetches from the authoritative store on a miss. A write usually updates the authoritative store and then invalidates derived data. A reader can interleave with that sequence between its database read and its cache write.",
    "Expiring a key bounds ordinary stale retention but does not eliminate that race. Stronger requirements may call for version-aware cache writes, read-your-writes routing, or a different data strategy. The business decides the acceptable stale window."
  ], [
    ["Ordinary read after write", [["Write", "Store version 2 and invalidate key"], ["Read", "Cache miss loads version 2"], ["Populate", "Cache receives version 2"]], "The cache and authoritative version now agree."],
    ["Slow read refills old data", [["Read", "Cache miss loads version 1"], ["Write", "Store version 2 and invalidate key"], ["Populate", "Delayed reader writes version 1 after invalidation"]], "The stale result remains until expiration or correction unless the populate path checks versions."]
  ], ["What would a replica lag check tell you here?", "It can identify another way stale data reaches a cache, but the illustrated race can occur even when the database read originally returned the correct version for its time."]);

  add("python-go-scripting", ["Context managers"], "Trace cleanup through a normal exit and an error", [
    "A Python context manager defines what happens when a with block is entered and exited. The exit operation runs when the body completes or raises after a successful enter. It can release a file, network connection, lock or transaction-scoped resource at a predictable point.",
    "The lifetime belongs around consumption. A lazy generator may perform work only when iterated, so returning a generator from inside a with block can leave the caller holding an iterator whose resource has already closed. Keep consumption inside the scope or design a context-managed consumer."
  ], [
    ["Consume inside with", [["Enter", "Open a file and obtain a record iterator"], ["Consume", "Read one matching record"], ["Exit", "File is closed even on early return"]], "The iterator uses the resource while the scope owns it."],
    ["Return the lazy iterator", [["Enter", "Open the file"], ["Return", "Return a generator before consuming it"], ["Use later", "Caller advances it after the file has closed"]], "The iterator accesses a closed resource unless it manages its own lifetime."]
  ], ["What if enter itself fails?", "The body never starts. A context manager must handle cleanup for setup that partially succeeds before enter raises."]);

  add("aws", ["RPO and RTO", "RTO and RPO"], "Measure recovery point and time from a sample outage", [
    "The recovery point objective is the maximum acceptable data loss measured in time. The recovery time objective is the maximum acceptable interruption duration. Both are business targets. Use a realistic recovery exercise to measure actual loss and duration.",
    "For a restore test, record when writes became unavailable, the newest durable write that survives recovery, and when valid business traffic resumes. Automated infrastructure restoration can finish before data reconciliation or application traffic is ready."
  ], [
    ["Restore a periodic snapshot", [["Outage", "Write service stops at 10:00"], ["Recovery point", "Latest surviving write is 09:45"], ["Recovery time", "Valid traffic resumes at 10:30"]], "Observed loss window is 15 minutes. Observed interruption is 30 minutes."],
    ["Recover using continuous logs", [["Outage", "Write service stops at 10:00"], ["Recovery point", "Latest surviving write is 09:59"], ["Recovery time", "Validation and replay finish at 10:44"]], "Observed loss window is 1 minute. Observed interruption is 44 minutes."]
  ], ["Which option meets requirements of 5 minutes RPO and 30 minutes RTO?", "Neither. The first meets the time target but loses too much data. The second keeps enough data but takes too long to recover."]);

  add("databases", ["MVCC (multi-version concurrency control)"], "Inspect which row version a query can see", [
    "Multi-version concurrency control stores enough information for a reader to decide which version of a row is visible to its snapshot. In PostgreSQL an update normally creates a new tuple version. A transaction that started using an older snapshot can still need the previous version, while newer snapshots can read the committed update.",
    "A PostgreSQL Repeatable Read transaction uses a snapshot acquired on its first non-transaction-control statement. Read Committed normally uses a fresh snapshot per command. Long-running snapshots can delay removal of obsolete row versions, which matters for table size and routine maintenance."
  ], [
    ["Repeatable Read", [["First SELECT", "Reader takes a snapshot and sees balance 100"], ["Writer", "Another transaction commits balance 120"], ["Second SELECT", "Reader still uses its original snapshot"]], "The repeated read can still see 100."],
    ["Read Committed", [["First SELECT", "Reader sees committed balance 100"], ["Writer", "Another transaction commits balance 120"], ["Second SELECT", "Reader uses a new command snapshot"]], "The second command can see 120."]
  ], ["Why can a long read transaction affect storage even though it makes no writes?", "The database may need to retain older versions to satisfy that reader's snapshot. Inspect active snapshots and transaction duration when diagnosing retained dead tuples."],
  ["PostgreSQL transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html"]);

  add("spring-ecosystem", ["Propagation"], "Choose whether two intercepted operations commit together", [
    "Propagation is the rule for interpreting an intercepted transactional invocation when another transaction may already be active. REQUIRED joins the existing transaction if one exists. REQUIRES_NEW starts a separate physical transaction and temporarily suspends the outer transaction. This assumes the selected transaction manager and environment support the intended suspension.",
    "An independent transaction changes consistency and resource behavior. It can commit while outer work later rolls back. It can also need an additional connection while the outer transaction still holds its connection, which affects pool sizing under concurrency."
  ], [
    ["REQUIRED", [["Outer", "Start a transaction and write A"], ["Inner proxy call", "Join the outer transaction and write B"], ["Outer fails", "The physical transaction rolls back"]], "Neither A nor B is committed."],
    ["REQUIRES_NEW", [["Outer", "Start a transaction and write A"], ["Inner proxy call", "Suspend the outer transaction. Write and commit B independently."], ["Outer fails", "Resume and roll back the outer transaction"]], "A rolls back. B remains committed."]
  ], ["When would that independent commit be the wrong choice?", "If A and B enforce one business invariant and must succeed or fail together. An independently committed B can create state the application cannot interpret consistently."],
  ["Spring declarative transaction annotations", "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html"]);

  function measure(topic, title, unit, rows) {
    const model = models[topic].find(candidate => candidate.title === title);
    model.measurement = { unit, rows };
  }

  measure("web-fundamentals", "Compute an element’s final width", "px", [
    ["content-box", [["Content", 240], ["Padding", 32], ["Border", 4], ["Margin", 24]]],
    ["border-box", [["Content", 204], ["Padding", 32], ["Border", 4], ["Margin", 24]]]
  ]);
  measure("distributed-systems", "Follow retries across service layers", "maximum calls", [
    ["Independent loops", [["Calls", 27]]],
    ["One retry owner", [["Calls", 3]]]
  ]);
  measure("observability-sre", "Translate bad events into error-budget consumption", "× baseline burn", [
    ["10 bad in 10,000", [["Burn rate", 1]]],
    ["100 bad in 10,000", [["Burn rate", 10]]]
  ]);
  measure("cloud-architecture-finops", "Calculate cost per outcome with a stable allocation rule", "cost units per order", [
    ["Smaller period", [["Unit cost", 0.5]]],
    ["Larger period", [["Unit cost", 0.4]]]
  ]);

  window.CONCEPT_MODELS = models;
})();
