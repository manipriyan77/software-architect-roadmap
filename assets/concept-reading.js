window.CONCEPT_READING = {
  "web-fundamentals": [
    {
      "pattern": "^Parse: DOM and CSSOM$",
      "href": "frontend/courses/web-fundamentals/html-parsing-and-the-live-dom.html",
      "title": "HTML parsing and the live DOM",
      "explanation": [
        "The HTML parser builds a tree and can insert elements missing from your source. The browser also applies error-recovery rules, so inspecting the resulting tree gives different evidence from reading View Source. For example, a table row written directly inside a table in HTML source is usually nested inside an implicit tbody in the parsed tree."
      ]
    },
    {
      "pattern": "minmax|Flex sizing|Grid tracks",
      "href": "frontend/courses/web-fundamentals/flex-and-grid-intrinsic-sizing.html",
      "title": "Flex and grid intrinsic sizing",
      "explanation": [
        "A flex or grid item can refuse to shrink because its automatic minimum size depends on its content. Fractional tracks share leftover space after track constraints are satisfied. A long unbroken identifier can expose the problem even when short test data fits."
      ]
    },
    {
      "pattern": "Accessible names|Modal dialog|Focus management",
      "href": "frontend/courses/web-fundamentals/accessible-names-and-focus-recovery.html",
      "title": "Accessible names and focus recovery",
      "explanation": [
        "The accessible name identifies an interactive control in the accessibility tree. Focus determines where keyboard input goes. A dialog can have a correct name while still losing users if focus stays behind it or fails to return to the opener after closing."
      ]
    }
  ],
  "javascript-typescript": [
    {
      "pattern": "^Closures$|Lexical scope",
      "href": "frontend/courses/javascript-typescript/closures-capture-bindings.html",
      "title": "Closures capture bindings",
      "explanation": [
        "A closure keeps access to the lexical bindings around a function. A shared mutable binding can change between creating and calling the function. This explains why collecting callbacks from a var loop can give identical results even though each function object is distinct. A let loop creates a per-iteration binding.",
        "Trace the loop as four assignments to a single binding: 0, 1, 2, and finally 3. Each callback closes over that binding. No callback runs inside the loop, so the last assignment is visible when map runs.",
        "Now replace var with let. On each iteration the callback closes over that iteration's binding. Pausing at function creation and again inside the callback exposes the distinction in a debugger."
      ]
    },
    {
      "pattern": "Prototype chain|Prototypal inheritance",
      "href": "frontend/courses/javascript-typescript/prototype-lookup-and-receivers.html",
      "title": "Prototype lookup and receivers",
      "explanation": [
        "Prototype lookup finds a property, while the receiver determines this when a method is called through an object. An inherited getter can read fields from the child because lookup and receiver are separate. Extracting a function into a variable removes the receiver implied by the property call."
      ]
    },
    {
      "pattern": "Iteration protocol|^Generators$",
      "href": "frontend/courses/javascript-typescript/iterators-generators-and-cleanup.html",
      "title": "Iterators, generators and cleanup",
      "explanation": [
        "An iterable returns an iterator that advances through next. A generator can hold local state between yields. If a for-of loop stops early, iterator closing can call return, which lets a generator run its finally block. This matters when a producer owns a cursor, stream reader, or subscription."
      ]
    },
    {
      "pattern": "Live bindings|Circular dependencies|^ES modules: import and export$",
      "href": "frontend/courses/javascript-typescript/es-module-live-bindings-and-cycles.html",
      "title": "ES module live bindings and cycles",
      "explanation": [
        "In an ES module an imported binding refers to the exporting module's binding. Its value can change if the exporter changes it, while the importer cannot reassign the import. Cycles are legal but a top-level read of a binding that has not initialized can throw."
      ]
    },
    {
      "pattern": "Cancellation patterns|^AbortController$",
      "href": "frontend/courses/javascript-typescript/cancellation-and-stale-browser-results.html",
      "title": "Cancellation and stale browser results",
      "explanation": [
        "Aborting a fetch asks the client operation to stop. It cannot undo a server-side change that already happened. Cancellation and stale-result protection are related: a rapidly changing UI should only display a result belonging to the currently active request, even if processing has already advanced beyond the abortable part."
      ]
    },
    {
      "pattern": "Backpressure|^Streams and buffers$",
      "href": "frontend/courses/javascript-typescript/node-js-streams-and-backpressure.html",
      "title": "Node.js streams and backpressure",
      "explanation": [
        "A bounded pipeline lets a faster producer slow down when downstream has queued enough data. In Node writable streams, write returning false signals that a producer should wait for drain. The high-water mark is a buffering threshold. It is common to use pipeline to connect streams and propagate errors."
      ]
    },
    {
      "pattern": "Type narrowing|Runtime validation",
      "href": "frontend/courses/javascript-typescript/narrowing-untrusted-input.html",
      "title": "Narrowing untrusted input",
      "explanation": [
        "TypeScript types disappear at runtime, so a response cast with as still contains whatever the server sent. Starting with unknown makes the program establish facts first. A discriminator allows the compiler to narrow a union, but the program must still validate an external discriminator before treating the value as trusted."
      ]
    },
    {
      "pattern": "Conditional types|Distributiv",
      "href": "frontend/courses/javascript-typescript/conditional-types-and-distributivity.html",
      "title": "Conditional types and distributivity",
      "explanation": [
        "A conditional type applied to a naked type parameter distributes over union members. Wrapping the parameter in a tuple checks the union as a whole. This distinction can make an API return a union of individual results or answer a single question about all the alternatives.",
        "Expand Each manually: Each<string> evaluates to true and Each<number> evaluates to false. Their union is boolean. Wrapping both operands in tuples prevents the split, so the check asks whether [string or number] fits into [string].",
        "Change the constraint to string or number, then compare results for never. Use a compile-time type assertion to record the intended behavior for your package's supported TypeScript configuration."
      ]
    },
    {
      "pattern": "Mapped types|^satisfies$",
      "href": "frontend/courses/javascript-typescript/mapped-types-and-literal-preserving-checks.html",
      "title": "Mapped types and literal-preserving checks",
      "explanation": [
        "Mapped types transform a key space in a predictable way. The satisfies operator checks compatibility with a target type while retaining the inferred type of the expression. That helps validate configuration maps without unnecessarily widening values or discarding keys."
      ]
    }
  ],
  "react-nextjs": [
    {
      "pattern": "Lists and keys|^Reconciliation$",
      "href": "frontend/courses/react-nextjs/keys-identity-and-resetting-state.html",
      "title": "Keys, identity and resetting state",
      "explanation": [
        "React uses positions, element types and keys to associate rendered components with state. Keys express continuity among siblings. Using an array position as identity can move state to another row when inserting or reordering items. An intentional key change can start fresh state."
      ]
    },
    {
      "pattern": "^useEffect$|When not to use useEffect|Effect cleanup",
      "href": "frontend/courses/react-nextjs/effects-and-external-systems.html",
      "title": "Effects and external systems",
      "explanation": [
        "An effect synchronizes committed UI with something outside React. A value derived solely from props and state can usually be calculated during render. A subscription needs cleanup that matches setup, because dependencies can change and development checks may exercise the setup and cleanup pair again."
      ]
    },
    {
      "pattern": "^Suspense$|Streaming SSR and Suspense",
      "href": "frontend/courses/react-nextjs/suspense-boundaries-and-streaming.html",
      "title": "Suspense boundaries and streaming",
      "explanation": [
        "A Suspense boundary allows supported work to show a fallback while that subtree is pending. The placement of boundaries shapes what users can see and interact with first. Streaming and client fallback behavior depend on the rendering context and data integration."
      ]
    },
    {
      "pattern": "Server vs client components|RSC payload",
      "href": "frontend/courses/react-nextjs/server-and-client-component-boundaries.html",
      "title": "Server and client component boundaries",
      "explanation": [
        "In the App Router, server components can read server resources and compose client components. The client boundary brings its dependency graph into the client build and passes supported serializable data across the boundary. Keep interactive islands close to where interaction is required.",
        "Imagine app/catalog/page rendering a list with a server-side catalog client. Each product row includes a QuantityStepper client component that accepts a public product ID and an initial number. The catalog client remains reachable only from the server-side module graph.",
        "Inspect the browser's loaded scripts and network requests after moving more of the page into the client boundary. Compare interaction behavior, verify no sensitive server data is passed as props, and check which UI remains useful before client hydration finishes."
      ]
    },
    {
      "pattern": "Route groups|URL as state",
      "href": "frontend/courses/react-nextjs/route-groups-layout-lifetime-and-url-state.html",
      "title": "Route groups, layout lifetime and URL state",
      "explanation": [
        "In an App Router application the file tree describes route segments and can group routes without adding a URL segment. Shared layouts let surrounding UI persist during related navigation, which affects local state lifetime. Use route state for shareable values and choose explicit reset points for transient UI."
      ]
    }
  ],
  "testing-tooling": [
    {
      "pattern": "^Locators$|Auto.wait|Web.first assertions",
      "href": "frontend/courses/testing-tooling/playwright-synchronization-and-test-isolation.html",
      "title": "Playwright synchronization and test isolation",
      "explanation": [
        "Browser automation should wait for observable readiness. Arbitrary sleeps make tests depend on machine speed. Playwright locators and web-first assertions can retry until conditions hold. Keep tests independent by supplying fresh context and isolated data."
      ]
    },
    {
      "pattern": "^Vite and webpack basics$",
      "href": "frontend/courses/testing-tooling/vite-dependency-graph-and-production-checks.html",
      "title": "Vite dependency graph and production checks",
      "explanation": [
        "During development a module graph supports fast reloads. A production build optimizes the graph and serves built assets under a deployment path. Dependency resolution, environment replacement, and deep-link behavior can differ between development and deployed builds."
      ]
    }
  ],
  "performance-security": [
    {
      "pattern": "Field data|Lab vs field|Real User Monitoring|Core Web Vitals",
      "href": "frontend/courses/performance-security/field-metrics-and-reproduction.html",
      "title": "Field metrics and reproduction",
      "explanation": [
        "Field telemetry shows real user latency, often across mixed devices and routes. Lab traces reveal mechanisms under controlled conditions. A worse interaction latency percentile could reflect more long tasks or a new population of slower devices, so compare within meaningful segments before deciding what to optimize."
      ]
    },
    {
      "pattern": "^Content Security Policy|Output encoding|^Sanitization$",
      "href": "frontend/courses/performance-security/rendering-untrusted-content-safely.html",
      "title": "Rendering untrusted content safely",
      "explanation": [
        "Escaping, safe DOM APIs and content sanitization are different controls. Appending a plain text node avoids parsing the value as markup. A product that intentionally accepts rich HTML needs a maintained sanitizer and a carefully reviewed content policy. CSP provides an extra layer and must be tested for compatibility."
      ]
    }
  ],
  "frontend-architecture": [
    {
      "pattern": "Server state|URL state|State ownership",
      "href": "frontend/courses/frontend-architecture/state-ownership-by-lifetime.html",
      "title": "State ownership by lifetime",
      "explanation": [
        "A state model becomes simpler when each value has an authoritative home. A shareable filter belongs in the URL, server-authoritative results belong in the server-data cache, and unfinished local edits can live next to their UI. Copying between these stores introduces reconciliation work."
      ]
    },
    {
      "pattern": "Module Federation|Micro.frontend trade",
      "href": "frontend/courses/frontend-architecture/independent-releases-and-design-system-contracts.html",
      "title": "Independent releases and design-system contracts",
      "explanation": [
        "Independent deployment adds value when ownership, contracts and failure isolation are also independent. Shared design tokens express compatibility constraints across teams. Running multiple frontends can add runtime and coordination cost, so compare against a modular build before adopting federated releases."
      ]
    }
  ],
  "java-core": [
    {
      "pattern": "Methods and overloading|Dynamic dispatch",
      "href": "backend/courses/java-core/overload-selection-and-dynamic-dispatch.html",
      "title": "Overload selection and dynamic dispatch",
      "explanation": [
        "Overload selection happens at compile time using declared argument types. Once the compiler selects a signature, an overriding instance method can dispatch using the receiver's runtime class. If an argument is declared Object but holds a String, a String overload is not chosen dynamically."
      ]
    },
    {
      "pattern": "hashCode|^HashMap$",
      "href": "backend/courses/java-core/equality-hashing-and-collection-invariants.html",
      "title": "Equality, hashing and collection invariants",
      "explanation": [
        "Hash collections assume equal keys have equal hash codes. A mutable key whose equality fields change after insertion can become unreachable by normal lookup. The collection keeps the entry placed using the old hash while the key now reports another hash."
      ]
    },
    {
      "pattern": "Type erasure|PECS|Wildcards",
      "href": "backend/courses/java-core/generics-and-the-erased-runtime.html",
      "title": "Generics and the erased runtime",
      "explanation": [
        "A wildcard describes an unknown type argument. A list of an unknown subtype of Number can produce Number values, but the compiler cannot insert an arbitrary Number into it. Type erasure means a parameterized List generally carries no runtime element type to check against incoming data."
      ]
    },
    {
      "pattern": "^Collectors$|Parallel streams|Reduction",
      "href": "backend/courses/java-core/streams-reductions-and-side-effects.html",
      "title": "Streams, reductions and side effects",
      "explanation": [
        "A stream describes a pipeline whose intermediate operations can be lazy. A reduction should be associative if the pipeline can regroup work in parallel. Mutating a shared accumulator violates the independence assumed by parallel processing."
      ]
    },
    {
      "pattern": "^volatile$|Happens.before|Atomic classes",
      "href": "backend/courses/java-core/visibility-and-atomicity.html",
      "title": "Visibility and atomicity",
      "explanation": [
        "A happens-before relationship lets one thread reliably observe another's writes through a synchronization action. Visibility alone does not make a read-modify-write sequence atomic. A volatile counter can lose increments when two callers read the same value and both store the same successor."
      ]
    },
    {
      "pattern": "JFR and JMC",
      "href": "backend/courses/java-core/jvm-allocation-and-pause-investigation.html",
      "title": "JVM allocation and pause investigation",
      "explanation": [
        "A latency spike can be caused by allocation, garbage collection, contention or external work. Compare correlated evidence before tuning. Allocation profiles identify which hot code creates objects, while GC events reveal pause timing and heap behavior. An allocation hotspot alone does not prove it caused a p99 spike."
      ]
    }
  ],
  "data-structures-algorithms": [
    {
      "pattern": "Amorti[sz]ed analysis|Dynamic arrays",
      "href": "backend/courses/data-structures-algorithms/amortized-growth-and-latency.html",
      "title": "Amortized growth and latency",
      "explanation": [
        "A dynamic array can have amortized constant-time append even though a resize copies all existing elements. The amortized claim describes the total work over a sequence. A latency-sensitive caller can still observe the resize as a single expensive operation."
      ]
    },
    {
      "pattern": "Breadth.first|^BFS$|Dijkstra",
      "href": "backend/courses/data-structures-algorithms/graph-invariants-and-shortest-paths.html",
      "title": "Graph invariants and shortest paths",
      "explanation": [
        "Breadth-first search explores an unweighted graph by distance layers. Dijkstra generalizes to nonnegative edge costs with a priority queue, where the next settled vertex must have minimum tentative distance. The choice depends on edge semantics, not the graph's visual shape."
      ]
    }
  ],
  "spring-ecosystem": [
    {
      "pattern": "Auto.configuration|^Dependency Injection$",
      "href": "backend/courses/spring-ecosystem/dependency-injection-and-auto-configuration.html",
      "title": "Dependency injection and auto-configuration",
      "explanation": [
        "Spring registers bean definitions and uses them to create managed components. Boot can apply auto-configuration when relevant dependencies and configuration are present. User-provided beans can make specific conditional defaults back off. The condition report supplies evidence for why a candidate matched or did not."
      ]
    },
    {
      "pattern": "WebFlux and Reactor|Blocking pitfalls",
      "href": "backend/courses/spring-ecosystem/mvc-webflux-and-blocking-boundaries.html",
      "title": "MVC, WebFlux and blocking boundaries",
      "explanation": [
        "Spring MVC and WebFlux expose different concurrency models. Nonblocking request handling only helps when the work and dependencies respect the execution model. Blocking database or file operations can occupy a reactive event loop and degrade unrelated requests."
      ]
    },
    {
      "pattern": "Detecting N\\+1|Fetch join|Entity graphs",
      "href": "backend/courses/spring-ecosystem/jpa-fetch-plans-and-n-1-queries.html",
      "title": "JPA fetch plans and N+1 queries",
      "explanation": [
        "Lazy loading can defer a relation until it is accessed. Iterating parents and accessing a collection for each parent can then issue many queries. Fetching every relation eagerly creates different costs, including repeated rows. Match the query shape to the response and measure the resulting SQL."
      ]
    },
    {
      "pattern": "^Slice tests|Testcontainers",
      "href": "backend/courses/spring-ecosystem/web-request-tests-and-runtime-fidelity.html",
      "title": "Web request tests and runtime fidelity",
      "explanation": [
        "A narrow web test can verify routing, serialization and validation quickly. It leaves parts of the production dependency graph outside the test. For behavior involving transactions, actual database constraints or serialization across systems, use a test that exercises those boundaries."
      ]
    }
  ],
  "api-design": [
    {
      "pattern": "Compatibility rules|Field numbers and evolution rules",
      "href": "backend/courses/api-design/compatibility-in-rest-graphql-and-protobuf.html",
      "title": "Compatibility in REST, GraphQL and Protobuf",
      "explanation": [
        "Compatibility depends on how deployed consumers interpret changes. Making a field optional can still break a client that assumes it always appears, and reusing removed Protobuf field numbers risks misinterpretation. GraphQL schema changes also have behavioral effects through resolver and nullability contracts."
      ]
    }
  ],
  "databases": [
    {
      "pattern": "Window functions|Join types",
      "href": "backend/courses/databases/join-grain-and-window-functions.html",
      "title": "Join grain and window functions",
      "explanation": [
        "The grain of a query is what one row represents. A join from customers to both orders and addresses can multiply rows before aggregation. A window function operates over a related set without collapsing every row in the group, which makes it useful for ranking and running totals."
      ]
    },
    {
      "pattern": "^EXPLAIN|B.tree indexes|Index selection",
      "href": "backend/courses/databases/index-access-and-selectivity.html",
      "title": "Index access and selectivity",
      "explanation": [
        "A query planner compares expected work for sequential and indexed access. An index can narrow reads or supply ordering, but loading many heap pages can be more costly than a scan. Estimates depend on table statistics and data distributions. Inspect actual execution on a representative dataset."
      ]
    },
    {
      "pattern": "Cache.aside|Cache invalidation",
      "href": "backend/courses/databases/redis-cache-consistency.html",
      "title": "Redis cache consistency",
      "explanation": [
        "Cache-aside fetches authoritative data on a miss and stores a derived copy. Expiration sets a freshness limit under normal operation. Explicit invalidation needs careful ordering because a concurrent read can refill an older value while a write is in flight."
      ]
    }
  ],
  "messaging-streaming": [
    {
      "pattern": "Watermarks|Event time",
      "href": "backend/courses/messaging-streaming/event-time-and-watermarks.html",
      "title": "Event time and watermarks",
      "explanation": [
        "Event time represents when something happened, while processing time represents when the system observed it. A watermark estimates progress in event time. A late record arriving after a window closes needs an explicit handling policy, often an update, a separate late stream, or a declared cutoff."
      ]
    },
    {
      "pattern": "Kafka transactions|^Exactly.once|Transactional producer",
      "href": "backend/courses/messaging-streaming/kafka-transactions-and-external-effects.html",
      "title": "Kafka transactions and external effects",
      "explanation": [
        "Kafka transactions can coordinate Kafka record publication with consumed offsets in a consume-transform-produce flow configured for that behavior. The same transaction cannot automatically commit an external database or send an email atomically. Design destination idempotency or an explicit outbox for those side effects."
      ]
    }
  ],
  "python-go-scripting": [
    {
      "pattern": "Context managers|^Generators$",
      "href": "backend/courses/python-go-scripting/iterators-generators-and-context-management.html",
      "title": "Iterators, generators and context management",
      "explanation": [
        "Iterators supply one element at a time, which helps process large data without materializing everything. A generator preserves execution state between yields. A context manager makes resource lifetime explicit, so partial consumption or exceptions can still release a file or connection."
      ]
    },
    {
      "pattern": "^asyncio|TaskGroup",
      "href": "backend/courses/python-go-scripting/async-cancellation-and-blocking-calls.html",
      "title": "Async cancellation and blocking calls",
      "explanation": [
        "An async task yields when it awaits an operation that gives control back to the event loop. A blocking call in the loop can stall other tasks. Structured task scopes and cleanup help ensure cancellation reaches child work and resources are released."
      ]
    },
    {
      "pattern": "^Slices and maps$|Backing arrays",
      "href": "backend/courses/python-go-scripting/go-slices-and-backing-arrays.html",
      "title": "Go slices and backing arrays",
      "explanation": [
        "A slice contains a reference to a backing array, a length and a capacity. Two slices can refer to the same array, and appending within capacity can overwrite a location visible elsewhere. Appending beyond capacity requires new storage."
      ]
    },
    {
      "pattern": "^Context cancellation$|Typed nil",
      "href": "backend/courses/python-go-scripting/go-interface-values-and-cancellation.html",
      "title": "Go interface values and cancellation",
      "explanation": [
        "An interface value carries a dynamic type and value. A typed nil pointer stored in an interface can leave the interface itself non-nil. Separately, context propagates cancellation signals across calls only when each caller observes or passes it down."
      ]
    },
    {
      "pattern": "Quoting|^Shell expansions",
      "href": "backend/courses/python-go-scripting/shell-expansion-and-reliable-automation.html",
      "title": "Shell expansion and reliable automation",
      "explanation": [
        "Quoting controls whether a value becomes one argument or is split and expanded into several. Arrays help construct command arguments without evaluating code. Pipeline behavior and exit statuses deserve explicit checks when a script coordinates production work."
      ]
    },
    {
      "pattern": "^Channels and select$",
      "href": "backend/courses/python-go-scripting/go-channels-and-goroutine-ownership.html",
      "title": "Go channels and goroutine ownership",
      "explanation": [
        "A channel synchronizes senders and receivers. Buffering decouples them temporarily but does not provide cancellation. Typically the producer closes its output when no further sends are possible, and a goroutine blocked on a send needs an exit path if the consumer stops reading."
      ]
    },
    {
      "pattern": "pyproject\\.toml|Virtual environments",
      "href": "backend/courses/python-go-scripting/python-package-boundaries-and-reproducibility.html",
      "title": "Python package boundaries and reproducibility",
      "explanation": [
        "Modules control import-time execution and names. A package's build metadata declares its distribution inputs. An environment built from a local checkout can mask missing files or undeclared runtime dependencies. Verify the installed distribution from a fresh environment."
      ]
    }
  ],
  "distributed-systems": [
    {
      "pattern": "Linearizability|^Consistency models$|^The consistency spectrum$",
      "href": "backend/courses/distributed-systems/linearizability-and-session-expectations.html",
      "title": "Linearizability and session expectations",
      "explanation": [
        "Linearizability requires operations to appear to take effect at a single instant between invocation and response, respecting real-time order. A read served by a lagging replica after a successful write can violate this property. Different workflows can require different guarantees."
      ]
    },
    {
      "pattern": "^Timeouts$|Retries and backoff|Retry budgets",
      "href": "backend/courses/distributed-systems/retry-amplification-and-deadlines.html",
      "title": "Retry amplification and deadlines",
      "explanation": [
        "If nested layers independently retry, the number of backend attempts can multiply. A deadline gives downstream calls a consistent time budget. When errors indicate overload, retries should be bounded and weighed against the risk of amplifying the load."
      ]
    }
  ],
  "backend-security": [
    {
      "pattern": "Threat model|^STRIDE$",
      "href": "backend/courses/backend-security/threat-models-as-testable-controls.html",
      "title": "Threat models as testable controls",
      "explanation": [
        "A threat model follows data, actors and trust boundaries, then turns the highest-risk failures into controls with owners and verification evidence. Diagrams should include credentials, data classifications and external providers where they bear on the risk decision."
      ]
    }
  ],
  "ai-engineering": [
    {
      "pattern": "Golden dataset|Eval harness|Evaluation metrics",
      "href": "backend/courses/ai-engineering/evaluation-of-changes-under-realistic-load.html",
      "title": "Evaluation of changes under realistic load",
      "explanation": [
        "A model or prompt change can improve average quality while worsening a valuable slice or exceeding a latency budget. A representative evaluation set tracks input type, expected outcome and rubric. Maintain a fixed holdout alongside newly discovered failures."
      ]
    }
  ],
  "linux-networking": [
    {
      "pattern": "cgroups v2|CPU throttling",
      "href": "cloud/courses/linux-networking/limits-cgroups-and-container-symptoms.html",
      "title": "Limits, cgroups and container symptoms",
      "explanation": [
        "CPU scheduling, process limits and cgroup resource controls affect latency in different ways. CPU throttling can hurt latency despite low average usage at the node, while memory pressure can trigger reclamation or termination. Compare container metrics with host metrics before deciding which level is constrained."
      ]
    }
  ],
  "aws": [
    {
      "pattern": "Policy evaluation logic|IAM policy evaluation",
      "href": "cloud/courses/aws/iam-authorization-from-a-request-trace.html",
      "title": "IAM authorization from a request trace",
      "explanation": [
        "A denial can come from an explicit deny or from missing permission. Investigating requires the principal, action, resource and context as evaluated for the request. AWS authorization depends on which policies apply to that request and account boundary. Organization guardrails can constrain permissions the team normally grants."
      ]
    },
    {
      "pattern": "Health checks and failover|^RPO and RTO$",
      "href": "cloud/courses/aws/availability-objectives-and-failover-evidence.html",
      "title": "Availability objectives and failover evidence",
      "explanation": [
        "A resilient design defines how much service degradation and data loss the business can tolerate. Multi-AZ deployment can reduce some zone-level risks, but recovery still depends on clients, databases and operating procedures working together. A documented diagram needs a timed recovery drill."
      ]
    }
  ],
  "serverless-event-driven": [
    {
      "pattern": "Partial batch|Batch failure",
      "href": "cloud/courses/serverless-event-driven/batch-handling-and-partial-failures.html",
      "title": "Batch handling and partial failures",
      "explanation": [
        "A queue-triggered invocation can receive several records. Retrying an entire batch repeats work for already successful messages, while partial failure reporting can narrow retries under supported configurations. Duplicate delivery remains possible, so every side effect needs a replay-safe boundary."
      ]
    },
    {
      "pattern": "Reserved concurrency|Concurrency limits",
      "href": "cloud/courses/serverless-event-driven/concurrency-as-a-dependency-budget.html",
      "title": "Concurrency as a dependency budget",
      "explanation": [
        "A serverless worker can add concurrency faster than a downstream database can absorb connections. Concurrency limits and queue visibility interact with processing time, retries and throughput. Use queue age alongside error and saturation signals to detect overload."
      ]
    }
  ],
  "azure-gcp": [
    {
      "pattern": "Landing zone|VNet peering",
      "href": "cloud/courses/azure-gcp/identity-and-network-scope-across-clouds.html",
      "title": "Identity and network scope across clouds",
      "explanation": [
        "Provider resources can use different geographic and administrative scopes. Azure VNets are regional while Google Cloud VPC networks span regions with regional subnets. Sharing access across projects, subscriptions or accounts requires translating the security objective and responsibility model, including logging and delegation."
      ]
    },
    {
      "pattern": "Portability|Provider lock.in",
      "href": "cloud/courses/azure-gcp/managed-service-portability.html",
      "title": "Managed-service portability",
      "explanation": [
        "Container portability covers the application package but leaves identity, persistence, network and operational controls to the environment. Excess portability layers can reduce access to useful managed capabilities. Identify what migration must preserve, then measure switching costs."
      ]
    }
  ],
  "devops-cicd": [
    {
      "pattern": "^Rebase$|Merge vs rebase|Revert",
      "href": "cloud/courses/devops-cicd/git-history-and-reproducible-release-inputs.html",
      "title": "Git history and reproducible release inputs",
      "explanation": [
        "Git branches are references to commits. Rebasing replays commits against a new parent and rewrites their identities. Reverting records an inverse change without rewriting shared history. Release provenance should record the exact commit and dependency inputs even when a branch or tag can move."
      ]
    },
    {
      "pattern": "Multi.stage builds|Layer caching|Build cache",
      "href": "cloud/courses/devops-cicd/docker-layers-build-context-and-reproducibility.html",
      "title": "Docker layers, build context and reproducibility",
      "explanation": [
        "Docker build cache reuse depends on instructions and their inputs. Copying all source before dependency installation can invalidate the dependency layer for every edit. Multi-stage builds separate toolchains from the runtime image. Keep build context small and record immutable resolved inputs.",
        "Start with a project that has package.json, a matching package-lock.json and an index.js entry point. Build once, edit index.js, and build again with plain progress output. Compare caching for the npm ci step to a variant in which COPY . . comes before npm ci.",
        "Check .dockerignore to exclude local dependencies and development artifacts. In a release pipeline, examine the final image digest and deliberately choose how pinned base images receive updates."
      ]
    },
    {
      "pattern": "Artifact promotion|Build once",
      "href": "cloud/courses/devops-cicd/ci-permissions-and-immutable-promotion.html",
      "title": "CI permissions and immutable promotion",
      "explanation": [
        "A CI job produces outputs and can hold credentials. Separate untrusted contribution checks from deployment jobs with access to privileged scopes. Build a known artifact once and reference its immutable identifier when promoting through environments."
      ]
    }
  ],
  "infrastructure-as-code": [
    {
      "pattern": "^Terraform state$|^State commands$|^Drift$",
      "href": "cloud/courses/infrastructure-as-code/configuration-provider-and-state.html",
      "title": "Configuration, provider and state",
      "explanation": [
        "Terraform configuration declares desired resources. Providers read and modify real infrastructure. State links Terraform addresses to remote identities. A manual change can create drift between recorded and current reality. A plan is the point to inspect intended changes after reading the available remote state."
      ]
    },
    {
      "pattern": "State locking|Dependencies between states",
      "href": "cloud/courses/infrastructure-as-code/state-locking-and-blast-radius.html",
      "title": "State locking and blast radius",
      "explanation": [
        "State locking coordinates writers to the same state when the backend implements it. A single state containing all infrastructure can amplify permission scope, contention and recovery impact. Splitting by ownership and lifecycle helps only if dependencies across states have stable contracts."
      ]
    }
  ],
  "kubernetes-containers": [
    {
      "pattern": "Requests and limits|^HPA|Horizontal Pod Autoscaler",
      "href": "cloud/courses/kubernetes-containers/resources-autoscaling-and-scheduling.html",
      "title": "Resources, autoscaling and scheduling",
      "explanation": [
        "Resource requests inform placement. Limits and actual usage affect runtime behavior, including throttling and memory pressure. A HorizontalPodAutoscaler adjusts replica count using selected metrics and may depend on requests to compute utilization percentages. Extra replicas also require capacity to schedule."
      ]
    },
    {
      "pattern": "EndpointSlices|Service discovery",
      "href": "cloud/courses/kubernetes-containers/kubernetes-services-selectors-and-endpointslices.html",
      "title": "Kubernetes Services, selectors and EndpointSlices",
      "explanation": [
        "A Service gives clients a stable address for selected backends. EndpointSlices describe those endpoints and readiness information. A Service can exist and resolve in DNS while it has no eligible endpoints because a selector differs from Pod labels or readiness is failing."
      ]
    },
    {
      "pattern": "ServiceAccounts|Service accounts",
      "href": "cloud/courses/kubernetes-containers/pod-identity-and-rollout-permissions.html",
      "title": "Pod identity and rollout permissions",
      "explanation": [
        "A Kubernetes ServiceAccount identifies a workload inside the cluster. The workload's identity and the deployer's identity usually require different permissions. Role bindings set the subjects that may perform namespaced actions or a chosen cluster scope. Review both action and resource coverage."
      ]
    }
  ],
  "platform-engineering": [
    {
      "pattern": "Software catalog|Golden paths|^Backstage$",
      "href": "cloud/courses/platform-engineering/backstage-ownership-and-golden-paths.html",
      "title": "Backstage ownership and golden paths",
      "explanation": [
        "A portal catalog turns ownership and links into discoverable metadata. A golden path standardizes the route from a template to a running service, including handoff to real deployment and operations systems. The portal's value depends on maintenance, adoption and feedback."
      ]
    }
  ],
  "observability-sre": [
    {
      "pattern": "Cardinality|Context propagation",
      "href": "cloud/courses/observability-sre/trace-context-and-telemetry-cardinality.html",
      "title": "Trace context and telemetry cardinality",
      "explanation": [
        "Context propagation lets telemetry relate work across a request chain. Metrics labels should have bounded cardinality so storage costs and query performance remain predictable. Put user-specific or request-specific identifiers in appropriately protected traces or logs where policy permits instead of creating a per-user metrics series."
      ]
    }
  ],
  "cloud-security": [
    {
      "pattern": "Workload identity|IRSA|Short.lived credentials",
      "href": "cloud/courses/cloud-security/short-lived-workload-identities.html",
      "title": "Short-lived workload identities",
      "explanation": [
        "Short-lived credentials limit the useful lifetime of a credential and simplify rotation. The trust policy determines which workload may assume the role and permission policies limit its actions. Both parts need review, especially when the same identity provider serves multiple repositories or environments."
      ]
    },
    {
      "pattern": "Preventive controls|Detective controls",
      "href": "cloud/courses/cloud-security/preventive-policies-and-evidence.html",
      "title": "Preventive policies and evidence",
      "explanation": [
        "A preventive policy blocks prohibited changes, while detective controls identify configurations or events that need remediation. Treat exceptions as temporary business decisions with an owner, rationale and expiry. Verify actual behavior and recovery paths."
      ]
    }
  ],
  "cloud-architecture-finops": [
    {
      "pattern": "Cutover|Failback",
      "href": "cloud/courses/cloud-architecture-finops/migration-cutover-and-failback.html",
      "title": "Migration cutover and failback",
      "explanation": [
        "A migration moves both live behavior and operating ownership. A cutover plan needs data reconciliation, decision criteria, observability and rollback or failback procedures. Once new writes occur, returning traffic to the old system can require replicating those writes in reverse."
      ]
    }
  ]
};
