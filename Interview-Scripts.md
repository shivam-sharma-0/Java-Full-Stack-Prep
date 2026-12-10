# Interview Scripts — Shivam Sharma

Rule: learn these answers well, and say them out loud every day while recording yourself. Always say numbers with "around", like "around 30%".

---

## 1. Tell me about yourself (~75 sec)

Hi, I'm Shivam Sharma. I'm a Java Full Stack Developer with around two and a half years of experience. Currently, I'm working at Amazin Automation Solution in Gurugram.

My main skills are Java, Spring Boot, microservices, Kafka and MySQL. On the frontend, I work with React.

In my company, I build logistics software for cement plants. My main project is the Plant Logistics Management System for Adani Cement, which runs in around 30 plants. It automates the full truck movement inside the plant, from RFID gate entry to the weighbridge, loading and dispatch. I built the bag counter and printing system end to end, many real-time dashboards, and Kafka-based messaging between the central server and the plants.

Recently, I'm also working on a Logistics Bidding System. It's a reverse auction platform, where transporters and suppliers compete with each other, and the system selects the winner automatically.

Outside of work, I'm really interested in AI. I have built Rendra, an AI app builder, like Lovable. You describe an app, and an AI agent plans it, writes the code, tests it in a sandbox and shows a live preview. It's built with Spring Boot, Redis, Docker and React.

Now I'm looking for a role where I can work on larger backend systems and grow as a backend engineer.

---

## 2. HR — Notice period

**Q: What is your notice period?**
There is no fixed notice period in my offer letter. So I can join within 15 days after I get the offer.

**Q: Have you resigned? Have you discussed it with your company?**
Not yet. I'll resign as soon as I receive the offer letter. Then I'll share the resignation acceptance email with my last working day.

**Q: How are you sure you'll be released in 15 days?**
There's no fixed notice period in my offer letter, people who left recently got an early release, and my work is documented, so the handover will be quick.

**Q: What if they don't release you in 15 days?**
If there's any delay, I'll tell you in the first week itself. In the worst case, it will be around ___ (e.g. 30) days. I can also adjust my pending leaves or discuss a notice buyout.

> All the follow-up questions (exact date, 7-day joining, counter-offer, buyout, documents) are in Topic 01 (HR and Behavioural), Q22 to Q38.

---

## 3. PLMS — Project explanation

**What:** PLMS is a plant logistics system for Adani Cement. It runs in around 30 plants. It manages the complete trip of a truck inside the plant, from yard entry to gate out.

**Why:** Before this, a lot of work was manual: vehicle entry, weight records, bag counting. It was slow, and there were many data-entry errors.

**Tech stack:** Java 8, Spring Boot, MySQL, Kafka, Spring Security, and React for the frontend.

**Architecture:** We use a central-local setup. There is one central server on Azure, which is common for all 30 plants. The central database has the data of all the plants, and the frontend runs only on central. Every plant also has its own local server. It has no UI. It runs the plant's operations and the hardware, and it keeps only that plant's data.

We need a local server in every plant because all the hardware, like RFID readers, weighbridges and printers, is connected inside the plant network. So we need a server there to talk to it, and it also gives a faster response.

Central and local stay in sync in real time, in both directions. Master data like Delivery Orders comes from SAP to central. From central to local, all data goes only through Kafka. We use the plant code as the topic name, so each local server gets only its own plant's data. From local to central, stage updates go through REST, and some data, like the weighment slip, goes through Kafka.

Every record has a plant code. On the UI, every user is linked to a plant, so a user sees only the data of their own plant, based on their access.

**Flow:** The vehicle moves through stages.
1. **Yard In:** An RFID reader reads the tag on the vehicle and sends it to the local application through a socket. The application gets the vehicle details from the vehicle master and runs validations. If everything is okay, it creates a trip.
2. Then the DO (Delivery Order) and the IGP are mapped to that trip.
3. **Gate In:** Some checks happen, and the vehicle enters the plant.
4. **Tare Weight:** The empty truck is weighed on the weighbridge.
5. **Packing In:** The truck is loaded. The bag counter counts the bags, and the bag printing system prints on them.
6. **Packing Out.**
7. **Gross Weight:** The loaded truck is weighed, and the system prints the weight slip.
8. **Gate Out:** The trip is closed.

**My role:** I worked on both the backend and the frontend. My biggest work was in the packing plant. I built the bag counter and printing application end to end. It's controlled from the central UI, and its backend runs on the plant's local server, where it talks to the hardware while the truck is loaded. I also built many dashboards on the central UI, and I replaced API polling with WebSockets, so they update in real time. Apart from that, I built REST APIs for the vehicle stages, and I did a lot of work on Kafka and the reader application.

**Result:** It reduced manual processing time by around 40%, and data-entry errors went down a lot.

> Tip: While you explain the flow, draw the stages on paper or a whiteboard.

---

## 4. PLMS — Cross-questions

**Q: Why does every plant have its own local server?**
Because all the hardware is connected inside the plant network, so we need a server there to talk to it. It also gives a faster response. The local server works only with its own plant's data, and it stays in sync with central in real time.

**Q: If central has all the data, why keep data on the local server at all?**
The local server runs the plant's live operations with the hardware, so it needs the data right there for a fast response. Central is for the UI, the reports and the view across all the plants. Both stay in sync in real time.

**Q: How do you make sure a user sees only their own plant's data?**
Every record has a plant code, and every user ID is linked to a plant code. When a user logs in, we know their plant, and every query on central filters by that plant code. So a user only sees the data of the plant they have access to.

**Q: Why did you use the plant code as the Kafka topic?**
Each local server subscribes only to its own plant's topic, so it gets only its own data and doesn't need to filter anything. And if one plant has heavy traffic, it doesn't affect the others.

**Q: Why REST for stage updates but Kafka for the weighment slip?**
Stage updates are small, but they're important, and the central server must always know the current stage of every vehicle. With REST, the local server gets a response immediately. If the call fails, we know right away and can retry. The weighment slip is different. It doesn't need an immediate response, so we send it through Kafka. That way the plant doesn't have to wait for it, and the vehicle can move to the next stage.

**Q: Why not use Kafka for stage updates too?**
We could, but for stage updates we wanted an immediate confirmation that central received them. REST gives us that directly.

> Line to remember: REST when I need an immediate confirmation, Kafka when I don't need to wait.

**Q: What happens if the internet goes down?**
In practice, this rarely happens. The servers run all the time, and we do deployments and updates at night. But if the connection does drop, Kafka keeps the messages. When the connection comes back, the consumer continues from its last committed offset, so no data is lost.

**Q: Did you build the RFID reader application?**
Not the whole application. It was already there. But I added changes and new features to it, like LED control, and the auto flow for the bag counter and the MRP printer. The reader reads the tag and sends it to our local application through a socket. After that, the application fetches the vehicle details, runs validations and moves the trip forward.

**Q: What if the RFID tag is not found in the vehicle master?**
The validation fails, and the trip is not created.

---

## 5. Bag counter & MRP printing system (built end to end)

In the packing plant, I built the bag counter and MRP printing system end to end. It's part of PLMS, so it uses the same REST and Kafka setup and the same database schema, just with its own tables. It works in two modes: manual and auto.

**Manual mode:** The operator enters the vehicle number, the loader, the packer and the bag count on the UI. This request goes to the central server. Central sends it through Kafka to that plant's local server, and the local server sends the command to the bag counter hardware.

**Auto mode:** There is no manual entry. When the vehicle's tag is read at Packing In, the system collects all the details using the vehicle number and sends the command to the bag counter automatically.

The MRP printer works the same way, with both manual and auto modes.

**Count updates:** While the truck is loading, the bag count keeps changing. We have many plants, and every plant has multiple loaders. If we sent every single count change to central, that would be thousands of updates. So we send the counts to central in batches, not one by one. This keeps the load on central and on Kafka low. We send them through Kafka, because count updates don't need an immediate confirmation.

---

## 6. Challenging problem — Request-Reply over Kafka (STAR)

**Q: Tell me about a challenging problem you solved.**

**Situation:** In the bag counter and MRP system, manual mode had a requirement. When the operator sends a command from the UI, the API must return the real result: did the hardware actually get the command or not?

**Problem:** But the flow was asynchronous. The request goes from the master service to a Kafka producer, then the local service consumes it, sends it to the bag counter service, and that finally talks to the hardware. When we produce a message to Kafka, we only know whether Kafka received it. We don't know whether the consumer processed it, or whether the hardware succeeded.

**Solution:** So I built a request-reply pattern on top of Kafka. When central sends a command, it creates a unique correlation ID. It also creates a CompletableFuture and stores it in a map, with the correlation ID as the key. On the local side, the service processes the command, sends it to the hardware, and then produces the result back to Kafka with the same correlation ID. Central consumes this response, finds the future in the map using the correlation ID, and completes it with success or failure. So the API returns the real hardware result to the UI.

I also added a timeout. If the response doesn't come back for any reason, the future completes with a timeout and is removed from the map. That way the map doesn't keep growing, and the user doesn't wait forever.

**Result:** The operator now sees the real hardware status, not just "message sent." It takes a little more time because of the round trip, but it was the most reliable option for this flow.

---

## 7. Request-Reply — Cross-questions

**Q: Why didn't central just call the local server with REST?**
Because the local servers are not reachable from outside. Their IPs work only inside the plant network. But the Kafka bootstrap server runs on central, and every local server connects to it. So Kafka is how central sends data to the plants. Local to central is different. Central is on Azure and reachable, so the local server can call it with REST.

**Q: What was the timeout, and how long did a response take?**
The timeout was 10 seconds. Normally, the result came back in 5 to 7 seconds.

**Q: 5 to 7 seconds is quite slow. Why?**
Kafka itself is fast. Most of the time goes in the round trip: the message goes from Azure to the plant, then to the hardware, and the hardware takes its own time to respond. Then the result comes back the same way. If I had to improve it, I'd first add timestamps at every step to find exactly where the time goes.

**Q: Which map did you use?**
A ConcurrentHashMap, because many requests and responses come in at the same time from different threads.

**Q: What happens if the response comes after the timeout?**
The future is already removed from the map, so the late response is ignored and logged.

**Q: The map is in memory. What if central runs on multiple instances?**
Right now, central runs on a single instance, so an in-memory map works fine. But if we scale to multiple instances, the response must reach the same instance that sent the request. For that, each instance can use its own reply topic. Then the response always comes back to the right instance.

**Q: Do you know Spring Kafka's ReplyingKafkaTemplate?**
Yes, it works on the same idea: a correlation ID and a reply topic. My version follows the same pattern, and I added my own timeout handling and response format.

> Note: Spend 10 minutes reading about ReplyingKafkaTemplate, so you can give this answer with confidence.

---

## 8. What would you improve in this project?

There are three things I would improve.

First, **idempotency on the local side**. If the same command comes twice, for example after a retry, the local server should check the correlation ID and not send it to the hardware again.

Second, **monitoring for Kafka consumer lag**. With 30 plants, we should know immediately if any plant's local server is falling behind or not consuming.

Third, **ordering of count updates**. Kafka keeps order only within a partition. So all count updates for one loader should use the loader ID as the message key. Then they always go to the same partition and stay in order.

---

## 9. LBMS — Logistics Bidding System (~60 sec)

> Strategy: Keep this one short. Show your depth in PLMS. If they ask "Which project are you most proud of?", say PLMS.

**What:** LBMS is a reverse auction platform for a cement company. In a reverse auction, the price goes down. Bidders compete to offer the lowest price, and the lowest bid wins.

It has two modules. The first is **transporter bidding**. Transporters bid for freight on sales orders that come from SAP. The second is **internal bidding**. Suppliers bid to supply materials to the plant. I built the internal bidding module end to end, and I also worked on the transporter module.

**Tech stack:** Java, Spring Boot microservices, Spring Data JPA, MySQL, Spring scheduling, and FreeMarker for email templates.

**Flow (internal bidding):**
1. The logistics user selects the materials and quantities. The system finds all the suppliers for those materials and calculates each supplier's ceiling amount: their rate multiplied by the quantity.
2. The user creates the bid with a start time, an end time, an interval amount, a last-minute extension and the terms and conditions document.
3. Every supplier gets an invitation email. The emails are sent asynchronously, so the API responds immediately. A scheduler also sends a reminder email 10 minutes before the bid starts.
4. During the bid, every new bid must be lower than the supplier's previous bid. The system also suggests the next amount: the last bid minus the interval amount. Each supplier can see their current rank.
5. If someone bids in the last minute, the end time is extended automatically. This prevents "bid sniping", where someone waits until the last second to win, and it gives the others a fair chance to respond.
6. After the bid closes, auto-allocation selects the lowest bid as the winner. If there's a tie, it asks for manual assignment. Then the winner gets an email.

**Design points to highlight:**
- **Ranking is done in the database** with SQL window functions, like `RANK() OVER (PARTITION BY bidNumber ORDER BY bidAmount)`. One query gives the rank of every supplier, instead of loading all the bids and sorting them in Java.
- **Reminder scheduling:** A `@Scheduled` job runs every 10 minutes, finds the bids that are starting soon, and uses Spring's `TaskScheduler` to schedule each reminder at the exact time.
- **Mail tracking table:** It records when the invitation, reminder and winner emails were sent, so we have an audit trail.
- **BigDecimal for money**, not float, to avoid rounding errors.

---

## 10. LBMS — Bug I fixed (STAR)

**Situation:** During testing of the internal bidding module, auto-allocation was choosing the wrong winner.

**Problem:** It picked the supplier with the **highest** bid. In a reverse auction, the **lowest** bid should win. If this had gone to production, the company would have paid more for every order.

**Root cause:** The query sorted the bids in descending order, and the code picked the first row.

**Fix:** I changed the sort order to ascending. I also added two safety checks. First, auto-allocation runs only after the bid end time. Second, it doesn't run if a winner is already assigned. I also added tie handling: if the two lowest bids are equal, the system asks for manual assignment.

**Second short story (last-minute extension):**
The last-minute extension wasn't working. The root cause was a field name mismatch: the frontend sent `lastTimeExtension`, but the DTO had `lastMinExtension`. So the value was silently mapped as 0, and the end time was never extended. I fixed the mapping. Since then, I always check that the important configuration values actually reach the backend.

---

## 11. LBMS — Cross-questions

**Q: What is a reverse auction?**
In a normal auction, the price goes up, and the highest bid wins. In a reverse auction, the price goes down. Sellers compete, and the lowest bid wins. Companies use it to buy services or materials at the best price.

**Q: Why do you need the interval amount?**
It sets the minimum drop for each new bid. Without it, someone could beat the others by just 1 rupee every time.

**Q: What's the difference between RANK, DENSE_RANK and ROW_NUMBER?**
ROW_NUMBER gives every row a unique number, even if the values are equal. RANK gives the same rank to equal values and then skips numbers, like 1, 1, 3. DENSE_RANK also gives the same rank to equal values, but it doesn't skip, like 1, 1, 2. We used RANK, because two suppliers with the same amount should have the same rank.

**Q: What happens to the scheduled reminders if the server restarts?**
The TaskScheduler keeps the reminders in memory, so a restart clears them. That's why the job also runs at startup with `@PostConstruct`. It finds the upcoming bids again and schedules their reminders.

**Q: What if two suppliers bid at the same time?**
Each bid is saved as a new row, so no bid overwrites another. The rank is calculated when we read it, so it's always based on the saved data. If I improve it, I'd add optimistic locking with `@Version` on the bid's end time, because two last-minute bids could try to extend it at the same moment.

**Q: Why send emails asynchronously?**
Sending an email can take a few seconds. If there are 20 suppliers, the user would wait a long time. With `@Async`, the API returns immediately, and the emails go in the background.

**Q: When does @Async or @Transactional not work?**
When you call the method from inside the same class. Spring applies these annotations through a proxy, and an internal call doesn't go through the proxy. So the method has to be called from another bean.

**Q: What would you improve?**
First, I'd push rank updates to suppliers with WebSockets, like I did for the PLMS dashboards. Second, if we run multiple instances, I'd use a distributed lock like ShedLock, so the reminder job doesn't run twice. Third, I'd use the mail tracking table to retry failed emails automatically.

---

## 12. Rendra — AI App Builder (~90 sec)

**What:** Rendra is an AI app builder, like Lovable or Replit. The user describes an app in plain English. The system asks a few requirement questions, and then an AI agent plans the app, writes the code, tests it in a sandbox and shows a live preview. The user can keep chatting to change the app, and publish it with one click.

**Tech stack:** Java 21, Spring Boot, PostgreSQL, Redis, MongoDB, Docker and WebSockets. The frontend is React with TypeScript. For the AI part, it calls LLM APIs through an OpenAI-compatible client.

**Architecture:** It's a modular monolith with clear modules: identity, workspace, project, message, agent and realtime. Each module has its own boundaries, so I can split one into a separate service later if I need to.

**Flow:**
1. The user sends a message. It's saved, and after the transaction commits, an agent run is created and pushed to a Redis queue.
2. A worker picks up the run and takes a lease on the project in Redis. So only one run can change a project at a time.
3. For a big app, a planner call first creates a **build contract**: the pages, data models, APIs and theme. Then the code is generated in **waves of small units, in parallel**, and each unit can write only its own files. For a small edit, the agent works in a tool-calling loop: it reads files, patches them and runs a type-check.
4. All changes go to a **staging copy**, never directly to the live project. Then validation runs: type-check, build, and a **headless browser** that loads the app and clicks the buttons to catch runtime errors. If something fails, a targeted repair fixes only the broken parts.
5. If everything passes, the change set is **committed atomically**. If anything fails while applying it, the project is **rolled back** from an archive.
6. The user sees live progress over WebSockets, and the preview reloads automatically.

**My role:** I built it alone: the backend, the agent pipeline, the sandbox and the frontend.

**Design points to highlight:**
- **Redis job queue with leases:** `SET NX` with a TTL to take the lock, and a Lua script to renew it only if this worker still owns it. A heartbeat keeps the lease alive, and a recovery job requeues runs that got stuck after a crash.
- **Hardened Docker sandbox:** the generated code runs as a non-root user with all Linux capabilities dropped, a read-only filesystem, CPU, memory and process limits, and no internet access. Packages are installed with `--ignore-scripts`.
- **No shell tool for the agent:** it can only use safe tools like read file, patch file, type-check and build. Access is checked in code, not in the prompt.
- **Security:** RS256 JWT, an access token kept only in memory, a refresh token in an HttpOnly cookie, BCrypt for passwords, Google OAuth, and API keys encrypted with AES-GCM.

---

## 13. Rendra — Challenging problem: reliable LLM streaming (STAR)

**Situation:** The agent streams answers from LLM providers. These providers are not always reliable. They hit rate limits (429), they get slow, and sometimes they stop sending data in the middle of a stream without closing the connection.

**Problem:** Two things went wrong. First, when a stream stalled, the run waited forever. Second, when I retried a failed call, part of the answer had sometimes already been shown to the user. So the retry showed duplicated or mixed-up text.

**Solution:** I fixed it in three steps.
1. **Idle watchdog:** a small watchdog on a Java 21 virtual thread. If no data arrives for a set time, it cancels the stream.
2. **Key rotation and fallback:** on a 429, the client switches to the next API key. If a provider keeps failing, it falls back to the next provider and puts the failing one on a cooldown.
3. **Safe retry:** an `AtomicBoolean` flag records whether any output has reached the user. If nothing was shown, the call is retried. If something was already shown, it doesn't retry silently. It fails cleanly with a clear message.

**Result:** Runs no longer hang, and builds keep going even when one provider is down.

---

## 14. Rendra — Cross-questions

**Q: Why a modular monolith and not microservices?**
I'm a single developer. Microservices would add a lot of overhead: deployment, network calls between services, and distributed transactions. A modular monolith keeps one deployment, but the modules still have clear boundaries. If one module needs to scale separately later, like the agent workers, I can move it out.

**Q: Why Redis for the queue and not Kafka?**
(confirm reason) My first version actually used Kafka and a local Ollama model. But I needed more than a queue. I needed a lock per project, a lease that expires if a worker dies, cancel flags and rate limits. Redis gives all of this in one dependency, and at my scale Kafka was extra setup without a real benefit.

**Q: What is a lease, and why do you renew it with a Lua script?**
A lease is a lock with an expiry time. If the worker crashes, the lock expires on its own, so the project doesn't stay blocked forever. The renewal has two steps: check that I still own the lock, then extend it. A Lua script runs both steps atomically inside Redis, so no other worker can take the lock in between.

**Q: How do you stop generated code from harming your server?**
It never runs on the host. It runs in a Docker container with a non-root user, no Linux capabilities, a read-only filesystem, limits on CPU, memory and processes, and no internet. And the agent doesn't get a shell tool at all.

**Q: What is prompt injection, and how do you handle it?**
It's when text in a file or a message tries to trick the model into doing something it shouldn't. I don't rely on the prompt for safety. The rules are in code: every tool checks the user's access and the allowed paths, and the agent can't run arbitrary commands.

**Q: Why RS256 and not HS256 for the JWT?**
With RS256, only the auth module has the private key to sign tokens. Anyone else can verify them with the public key. With HS256, every service that verifies tokens needs the same secret, so it's easier to leak.

**Q: Where do you store the tokens on the frontend?**
The access token is kept only in memory, not in localStorage, so an XSS attack can't easily steal it. The refresh token is in an HttpOnly cookie, so JavaScript can't read it at all.

**Q: What are virtual threads?**
They're lightweight threads from Java 21, managed by the JVM instead of the OS. You can create thousands of them cheaply. They're great for code that waits a lot, like network calls. That's why I used one for the stream watchdog.

**Q: Did you use AI tools to build it?**
Yes, I used AI coding assistants to move faster. But I designed the architecture, I made the decisions, and I review and test every change end to end.

**Q: What would you improve?**
First, isolate every generated app in its own Docker network, so two apps can never reach each other. Second, add an outbox table, so a crash between saving the message and creating the run can't lose the run. Third, reserve the token budget before each model call, instead of counting after, so parallel calls can't cross the daily limit.

---

## 15. Resume numbers — "How did you achieve this?"

**WebSocket (~30% less backend load)**
Earlier, every dashboard screen called the API every few seconds, even if nothing had changed. So there were a lot of unnecessary requests. I replaced polling with WebSocket. Now the server sends an update only when the vehicle stage changes. The number of requests dropped a lot, and the server load went down by around 30%.

**PLMS (~40% less manual processing)**
Before PLMS, the guard checked the vehicle and wrote its details by hand at the gate. With RFID, the vehicle is identified automatically, and the details come from the vehicle master. That removed most of the manual work.

**API (~20% faster)** (pending: keep only the techniques you really used)
The APIs were slow because they were loading too much data. I did a few things. I added indexes on columns we filter on a lot, like vehicle number, trip status and plant code. I used DTO projections, so we only fetch the columns we need, not the full entity. I added pagination on list and report APIs. I measured response times in Postman before and after the change.

---

## 16. Resume updates

- Replace "AI App Generator" with this (remove the old bullets about Kafka, MinIO, pgvector, Kubernetes, Ollama and XML tags):
  **Rendra — AI App Builder** | 2026 – Present
  Tech Stack: Java 21, Spring Boot, PostgreSQL, Redis, MongoDB, Docker, WebSockets, React + TypeScript, LLM APIs
  ▸ Built an AI app builder (modular monolith) where an agent plans, writes and validates full-stack React/MERN apps from a prompt, using a build contract, parallel code-generation waves and a tool-calling loop.
  ▸ Designed a Redis job queue with leases (SET NX + Lua renew), heartbeats and crash recovery; agent changes are staged, validated in a hardened Docker sandbox with a headless-browser check, and committed atomically with rollback.
  ▸ Built a resilient streaming LLM client with provider fallback, API-key rotation on 429, a virtual-thread idle watchdog and safe retries; live progress is streamed to React over WebSockets with Redis pub/sub.
  ▸ Secured the platform with RS256 JWT, HttpOnly refresh cookies, Google OAuth, BCrypt and AES-GCM encrypted secrets.

- Replace all three LBMS bullets with these:
  ▸ Built the internal supplier bidding module end to end: a reverse auction platform with live supplier ranking using SQL window functions, automatic last-minute extension to prevent bid sniping, and auto-allocation to the lowest bidder.
  ▸ Automated invitation, reminder and winner emails using @Async, dynamic TaskScheduler jobs and FreeMarker templates, with a mail tracking table for auditing.
  ▸ Worked on the transporter freight bidding module, where transporters bid on SAP sales orders under ceiling-price and interval rules.

- Replace the Kafka bullet in Work Experience ("Introduced Apache Kafka ... 10–15%") with:
  ▸ Built a request-reply flow over Kafka using correlation IDs and CompletableFuture, giving the UI the real hardware acknowledgement from plant-level servers across 30 plants.
- Add these to PLMS:
  ▸ Built the bag counter and MRP printing system end to end, with manual and automatic (RFID-triggered) modes and batched count sync to the central server.
  ▸ Worked on a distributed central-local architecture across 30 plants: a common Azure central server (all plants' data and the UI) and plant-level local servers that drive the hardware, kept in two-way real-time sync through Kafka and REST, with plant-code-based topics and access control.
- On Naukri, set the notice period to "15 days or less". Do not add "Immediate Joiner" or "Serving notice" to your headline, because neither is true until you resign.
