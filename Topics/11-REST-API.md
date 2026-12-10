# 11 — REST API

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is REST

REST is a style for building APIs over HTTP. It is not a protocol. It is just a set of rules that tell you how to use HTTP in a clean way. In REST, everything is a resource, like a bid, a user or a plant. Each resource has its own URL, like `/bids/42`. The client sends an HTTP method to that URL, and the server sends back the resource, usually as JSON. Think of the URL as the address of a house, and the HTTP method as what you want to do there. GET means read, POST means create, PUT or PATCH means change and DELETE means remove. REST is popular because it is simple, it uses normal HTTP, and any client can use it, like a browser or a mobile app.

---

### 2. The principles of REST

REST has six rules, also called constraints. The first is client-server, which means the frontend and the backend are separate, so each can change on its own as long as the API stays the same. The second is stateless, which means the server does not remember anything about the client between two requests. Every request must carry all it needs, like the token. This is good for scaling, because any server instance can answer any request. The third is cacheable, which means a response can say if it may be saved and reused. The fourth is uniform interface, which means all APIs follow the same rules, like resources found by URL, standard methods and standard status codes. A part of this is HATEOAS, where the response also has links to the next possible actions, like a link to cancel a bid. Real projects use it rarely. The fifth is layered system, which means the client does not know if it talks to the real server or to something in between, like a gateway, a load balancer or a cache. The sixth is code on demand, where the server sends code to the client. It is optional and rare. In PLMS, the client calls an API gateway and does not know which service answers, and that is the layered system.

---

### 3. URL naming

A good URL uses nouns and not verbs, because the HTTP method already tells the action. So you write `POST /bids` and not `/createBid`, and `DELETE /bids/5` and not `/deleteBid?id=5`. Use plural names, like `/bids` and `/users`. For a relation, use a hierarchy, like `/plants/{plantCode}/trucks`, but do not go more than two levels deep. Use lowercase letters with hyphens, like `/weighment-slips`. Filters, sorting and paging go in query parameters, and the version goes at the start, like `/api/v1/bids`. Sometimes an action does not fit the normal create, read, update and delete, like closing a bid. You have two common choices. You can treat it as a state change, like `PATCH /bids/5` with `{"status":"CLOSED"}`. Or you can make a sub-resource, like `POST /bids/5/close`. Both are fine. Just keep such URLs few and follow one style in the whole project.

---

### 4. HTTP methods, safe and idempotent

GET reads data. POST creates a new resource. PUT replaces a full resource. PATCH changes only some fields. DELETE removes a resource. There are two more. HEAD is like GET but returns only the headers. OPTIONS tells which methods are allowed, and the browser uses it for CORS checks. Two words are important here. A method is safe if it does not change anything on the server. GET, HEAD and OPTIONS are safe. A method is idempotent if sending it once or ten times leaves the server in the same final state. Think of the lift button. You press it five times, but the lift comes only once. GET, PUT, DELETE, HEAD and OPTIONS are idempotent. POST is not, because every call can create a new record. PATCH is not guaranteed to be idempotent. For example, a patch that says "add 100 to the balance" gives a different result every time. Every safe method is idempotent, but not every idempotent method is safe, because DELETE changes data. DELETE is still idempotent, even if the second call returns 404, because idempotent is about the state of the server and not about the response. After the first call the resource is gone, and after the second call it is still gone. This matters for retries. If the network fails, you can safely send an idempotent request again, but if you retry a POST, you may create a duplicate.

---

### 5. PUT vs PATCH, and POST vs PUT

PUT replaces the whole resource, so you must send the full object. If you leave out a field, it can become null or a default value. PATCH changes only the fields you send. PUT is idempotent, because sending the same full object again gives the same result. PATCH can be idempotent if it only sets values, but the standard does not promise it, so you should not depend on it. POST and PUT are also different. POST goes to a collection, like `POST /bids`, and the server creates the ID, so sending it twice gives two bids. PUT goes to a specific URL, like `PUT /bids/42`, and the client already knows the ID, so sending it twice gives the same result. In practice, you use POST to create new resources because the database makes the ID, and you use PUT to replace one that already exists.

```
PUT   /users/7   {"name":"Ravi","email":"r@x.com","city":"Gurugram"}   // full object
PATCH /users/7   {"city":"Noida"}                                      // only the city
```

---

### 6. Status codes

The status code tells the client what happened. The 2xx codes mean success. 200 is a normal success with a body. 201 means a new resource was created, and you also send its URL in the `Location` header. 202 means the request is accepted and the work will happen later. 204 means success with no body, which is common after a delete. 304 means nothing changed, so use your cached copy. The 4xx codes mean the client made a mistake. 400 means a broken request, like bad JSON or a wrong data type. 401 means the server does not know who you are, because the token is missing, wrong or expired. 403 means the server knows who you are, but you do not have permission. Think of an office gate. No ID card is 401. You have an ID card but you cannot enter the server room, that is 403. The name of 401 is "Unauthorized", but it really means unauthenticated. 404 means not found. 409 means conflict, which is when the request clashes with the current state, like a record that already exists, or an old version of data in optimistic locking. 415 means the server cannot read your Content-Type. 422 means the request is well-formed but it breaks a business rule, like a bid amount outside the limit. Spring returns 400 by default for `@Valid` errors, and many teams use 400 for all validation errors, so both are fine if you are consistent. 429 means too many requests. The 5xx codes mean a server problem. 500 is a bug in the server. 502 means the gateway got a bad answer from the service behind it. 503 means the service is down or overloaded. 504 means the service behind the gateway did not answer in time. In LBMS, the create-bid endpoint returns 201 when a bid is created, 409 if the bid already exists or there is a tie in auto-allocation, 400 for validation errors, and 404 when a bid is not found.

```java
@PostMapping("/bids")
public ResponseEntity<BidResponse> create(@Valid @RequestBody BidRequest req) {
    BidResponse bid = bidService.create(req);
    return ResponseEntity.created(URI.create("/api/v1/bids/" + bid.id())).body(bid);  // 201 + Location
}
```

---

### 7. Headers and caching

Headers are extra information that travels with a request or a response. `Content-Type` tells the format you are sending, like `application/json`. `Accept` tells the format you want back. If the server cannot read your Content-Type, it returns 415. If it cannot give the format you asked for, it returns 406. `Authorization` carries the token, like `Bearer <token>`. `Location` goes with a 201 and holds the URL of the new resource. Caching also uses headers. The server uses `Cache-Control` to say if a response can be saved and for how long. It can also send an `ETag`, which is like a version number of the data. Next time, the client sends it back in `If-None-Match`. If nothing changed, the server returns 304 with no body, and this saves bandwidth.

---

### 8. Path variable vs query parameter

A path variable identifies one specific resource, like `/bids/42`, and in Spring you read it with `@PathVariable`. It is always required. A query parameter is for optional things like filters, sorting and paging, like `/bids?status=OPEN&page=0`, and you read it with `@RequestParam`. It can be optional with a default value, like `@RequestParam(defaultValue = "0") int page`. A simple rule is this. If the question is "which resource?", it goes in the path. If the question is "how do I want it?", it goes in the query.

---

### 9. API versioning

Sometimes you must change an API, but old clients, like a mobile app, must not break. So you make a new version only for a breaking change, like removing a field or changing a type. Adding a new optional field is not breaking. The most common way is to put the version in the URL, like `/api/v1/bids` and `/api/v2/bids`. It is clear and easy to test. Another way is a header, like `X-API-Version: 2`, or a custom media type in the Accept header. This keeps the URL clean, but it is harder to test and cache. A third way is a query parameter, like `/bids?version=2`, but it is used less. Never switch off an old version suddenly. First mark it as deprecated, tell the clients, and give them time to move.

---

### 10. Pagination, filtering and sorting

You should never return all the records in one response, because a table can have lakhs of rows. Spring Data gives you this out of the box. The client calls `GET /bids?status=OPEN&page=0&size=20&sort=createdAt,desc`. In the controller you take a `Pageable`, and the repository returns a `Page`. The page number starts from 0. You send the data with some extra information, like `content`, `page`, `size`, `totalElements` and `totalPages`. Always set a maximum page size, so nobody can ask for `size=100000` and slow down the database. There are two styles of paging. Offset pagination uses page numbers. It is simple, but deep pages are slow, because the database must skip all the earlier rows. Items can also repeat or go missing when new data comes in. Cursor pagination, also called keyset, asks for "20 items after this ID", like `WHERE id > 1050 ORDER BY id LIMIT 20`. It uses the index, so it is always fast, and it is good for infinite scroll. But the client cannot jump to any page.

---

### 11. Error handling

Every error should come in the same format, so the frontend can handle all of them in one way. In Spring you do this with a class marked `@RestControllerAdvice`, which has `@ExceptionHandler` methods. This way all errors are handled in one place and not in every controller. Each handler returns the right status code and the same JSON shape. For example, a `BidNotFoundException` becomes a 404 with a clear message, and a validation error becomes a 400 with a list of the wrong fields. Spring 6 and Boot 3 have a built-in class called `ProblemDetail` for this. It follows a standard called RFC 7807, and it has the fields `type`, `title`, `status`, `detail` and `instance`. You can add extra fields with `setProperty`, like a list of validation errors. If you set `spring.mvc.problemdetails.enabled=true`, Spring's own errors, like 405 and 415, also come in this format. Never send a stack trace or an SQL error to the client. Log it on the server and send a simple message.

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BidNotFoundException.class)
    public ProblemDetail handleNotFound(BidNotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("Bid not found");
        return pd;
    }
}
```

---

### 12. Idempotency key

There is a problem with POST. Say you send a payment request and the network times out. You do not know if the server did the work or not. If you retry, you may pay twice. The fix is an idempotency key. For each new job, the client makes a unique ID, like a UUID, and sends it in a header called `Idempotency-Key`. On a retry, it sends the same key again. The server saves each key with its response. If the key is new, the server does the work and saves the key and the response, in a database with a unique constraint, or in Redis with an expiry time. If the key is already there, the server returns the saved response and creates nothing new. If two requests with the same key come at the same time, the unique constraint lets only one win. Payment APIs like Stripe work this way.

---

### 13. REST vs SOAP, GraphQL and real-time

SOAP is a strict protocol. It uses only XML, it needs a WSDL contract file, and it has security standards built in, like WS-Security. It is heavy, and you mostly see it in banking and older company systems. REST is a style, not a protocol. It is lighter and faster, it usually uses JSON, and it is easy to build and test. You can describe it with OpenAPI. For a new project, you choose REST unless the other system forces SOAP. GraphQL is different again. It has only one endpoint, and the client says exactly which fields it wants. This solves over-fetching, which means getting more data than you need, and under-fetching, which means making five calls for one screen. But HTTP caching is harder, the server can have the N+1 query problem, and errors often come with a 200 status. So use REST for simple CRUD and public APIs, and think about GraphQL when many screens need very different data. REST is also request and response, so the server cannot push data by itself. Polling means the client asks again and again, for example every 2 seconds, and this adds extra load. A WebSocket keeps one connection open, so the server can send data as soon as it changes. In PLMS, I replaced API polling with WebSockets on the dashboards, and the backend load dropped by about 30 percent.

---

### 14. Calling other APIs from Spring

Spring gives you a few ways to call another API. `RestTemplate` is the old blocking client, which means the thread waits for the answer. It is now in maintenance mode, so avoid it in new code. `WebClient` is non-blocking, which means the thread does not wait. It comes from WebFlux, the reactive part of Spring, and it is good for many parallel calls or streaming. `RestClient` came in Spring Boot 3.2 and it is a blocking client with a simple fluent style. For new normal code, it is the best choice. Between microservices, OpenFeign is very common. You just write an interface with `@FeignClient` and normal mapping annotations, and Spring creates the code for you. You also add `@EnableFeignClients` on the main class. The `name` is looked up in the service registry, like Eureka, and the call is load balanced. In PLMS, our services are Eureka clients and they call each other with Feign.

```java
RestClient client = RestClient.builder().baseUrl("https://inventory.example.com").build();
Stock stock = client.get().uri("/stock/{id}", id).retrieve().body(Stock.class);

@FeignClient(name = "plant-service")
public interface PlantClient {
    @GetMapping("/plants/{code}")
    PlantDto getPlant(@PathVariable("code") String code);
}
```

---

### 15. Timeouts and retries

When you call another service, always set timeouts. Without a timeout, a slow service can hold your threads forever, and slowly your own service hangs too. You need two timeouts. The connect timeout is how long you wait to make the connection, maybe 2 to 3 seconds. The read timeout is how long you wait for the answer, maybe 5 to 10 seconds. In RestClient, you set them on the request factory. In Feign, you set the `connectTimeout` and `readTimeout` properties. For retries, follow a few rules. Retry only temporary errors, like a timeout or a 503, and never 4xx errors, because they will fail again. Retry only idempotent requests, like GET, PUT and DELETE, or a POST that has an idempotency key. Use exponential backoff, which means the wait grows each time, like 1 second, 2 seconds and 4 seconds. This way you do not overload a service that is already in trouble. Keep a small limit, like three attempts. You can use Spring Retry with `@Retryable`, or Resilience4j. In PLMS, stage updates from local servers go to central with REST because we need a confirmation, and our rule is "REST when you need an immediate confirmation, Kafka when you don't need to wait."

---

### 16. File upload

You do not send a file inside JSON, because base64 makes it about 33 percent bigger. Instead you use `multipart/form-data`. It sends many parts in one request, and each part has its own Content-Type. In Spring, you read the file as a `MultipartFile`. With `@RequestPart`, Spring looks at the Content-Type of the part, so a JSON part becomes a Java object, as long as that part has the content type `application/json`. `@RequestParam` is only for simple values like strings and numbers. You set the size limits with `spring.servlet.multipart.max-file-size` (default 1MB) and `max-request-size` (default 10MB). For safety, check the file type and size, and do not trust the original file name, because it can contain `../../` to reach other folders. Give your own name instead. Keep big files on disk or in object storage like S3, and keep only the path in the database. In LBMS, the create-bid endpoint is a multipart POST with the bid details as JSON and a terms-and-conditions file.

```java
@PostMapping(value = "/bids", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<BidResponse> create(@RequestPart("bid") @Valid BidRequest bid,
                                          @RequestPart("terms") MultipartFile terms) { ... }
```

---

### 17. API documentation

OpenAPI is the standard way to describe an API in a JSON or YAML file. Swagger UI is a web page made from that file, where you can read the APIs and try them. In Spring Boot 3, you use `springdoc-openapi`. You add the dependency `springdoc-openapi-starter-webmvc-ui`, and it scans your controllers and builds the docs. The spec is at `/v3/api-docs` and the UI is at `/swagger-ui.html`. You can add annotations like `@Tag`, `@Operation(summary = "Create a bid")`, `@ApiResponse(responseCode = "409")` and `@Schema` for better descriptions. The old Springfox library does not work with Boot 3. In production, switch Swagger off with `springdoc.swagger-ui.enabled=false`, or protect it. The benefit is that the frontend team always has updated docs, and you can even generate client code from the spec.

---

### 18. Testing with Postman

In Postman, you keep all your requests in a collection and share it with the team. You use environments for variables like `{{baseUrl}}` and `{{token}}`, so the same requests work on local, dev and prod. You put the Bearer token in the Authorization tab. You write small test scripts to check the status code and the response. After login, a script can save the token in a variable by itself. The Collection Runner runs all requests together, and Newman runs the collection from the command line, so you can add it to a CI pipeline. For a file upload, you use Body, form-data, and set the type of the file key to "File". Test the happy path and also the error cases, like wrong input (400), no token (401), wrong role (403), not found (404) and duplicate (409).

```javascript
pm.test("Status is 201", () => pm.response.to.have.status(201));
pm.environment.set("token", pm.response.json().accessToken);
```

---

### Quick revision

- REST is a style: resource, URL and HTTP method, mostly JSON
- Stateless means every request carries all its information, so scaling is easy
- URLs use nouns, plural and a hierarchy, never verbs
- GET, PUT and DELETE are idempotent. POST is not. PATCH is not guaranteed
- PUT replaces everything. PATCH changes some fields. POST lets the server make the ID
- 201 with Location, 204 no body, 401 means who are you, 403 means no permission, 409 means conflict
- Path means which resource. Query means filter, sort and page
- Versioning in the URL (`/v1`) is the most common
- Errors use `@RestControllerAdvice` and `ProblemDetail`, never a stack trace
- A retry-safe POST needs an Idempotency-Key
- New blocking client is RestClient. Between microservices use Feign. Always set timeouts
- File upload uses multipart with `@RequestPart` and `MultipartFile`
- Docs come from springdoc at `/swagger-ui.html`

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is REST?**
REST is an architectural style for building APIs over HTTP. It's not a protocol. It's a set of rules.

In REST, everything is a resource, like a bid, a user or a plant. Each resource has its own URL, like `/bids/42`. The client uses HTTP methods on that URL. GET reads, POST creates, PUT or PATCH updates and DELETE removes. The server sends back the data, usually as JSON.

It's popular because it's simple, it uses normal HTTP, and any client can use it, like a browser or a mobile app.

**If they ask more:** REST has six constraints. They are client-server, stateless, cacheable, uniform interface, layered system and code on demand. The last one is optional.

**⭐ Q2. What are the main principles of REST?**
REST has six principles. They are client-server, stateless, cacheable, uniform interface, layered system, and an optional one called code on demand.

Client-server means the frontend and backend are separate. Stateless means every request carries all its information. Cacheable means responses can say if they can be cached. Uniform interface means all APIs follow the same rules, like URLs for resources and standard status codes.

Layered system means the client doesn't know what's between it and the server. It can be a gateway or a load balancer. These principles make the API simple and easy to scale.

**If they ask more:** In PLMS, we have an API gateway service. The client calls the gateway and doesn't know which service answers. That's the layered system.

**⭐ Q3. What does stateless mean in REST?**
Stateless means the server doesn't remember anything about the client between two requests. Every request must carry everything the server needs, like the JWT token.

So the server doesn't keep any session for the user. When a request comes, the server reads the token, checks it and answers. Then it forgets.

This is very useful for scaling. Any server instance can handle any request, because no instance holds special data about the user. So I can add more instances behind a load balancer easily.

**If they ask more:** The downside is that every request is a bit bigger, because it carries the token. But that's a small cost for easy scaling.

**⭐ Q4. What are the best practices for naming REST URLs?**
I use nouns, not verbs, because the HTTP method already tells the action. So I write `POST /bids` and not `/createBid`. I use plural names, like `/bids` and `/users`.

For relations, I use a hierarchy, like `/plants/{code}/trucks`. I don't go more than two levels deep. I use lowercase letters with hyphens, like `/weighment-slips`.

Filters, sorting and paging go in query params, like `/bids?status=OPEN`. And I add a version at the start, like `/api/v1/bids`. A clean URL is easy to guess and easy to read.

**If they ask more:** For an action that doesn't fit CRUD, like closing a bid, I use `POST /bids/5/close`. I keep such URLs few.

**Q5. What if an action doesn't fit CRUD, like closing a bid?**
I can treat it as a state change. I send `PATCH /bids/5` with the new status, like `CLOSED`. Or I can make a sub-resource, like `POST /bids/5/close`.

Both ways are common. I just keep such action URLs few, and I follow one style in the whole project.

**⭐ Q6. What are the main HTTP methods?**
GET reads data. POST creates a new resource. PUT replaces a full resource. PATCH updates only some fields. DELETE removes a resource.

For example, `GET /bids/42` returns one bid. `POST /bids` creates a new bid. `PATCH /bids/42` changes only the fields I send. `DELETE /bids/42` removes it.

There are two more. HEAD is like GET but returns only headers. OPTIONS tells which methods are allowed, and the browser uses it for CORS. Using the right method makes the API clear for everyone.

**If they ask more:** GET, HEAD and OPTIONS are safe, which means they don't change data. GET, PUT and DELETE are idempotent. POST is neither.

**⭐ Q7. What is idempotency? Which methods are idempotent?**
A request is idempotent if sending it once or ten times leaves the server in the same final state.

GET, PUT, DELETE, HEAD and OPTIONS are idempotent. POST is not, because every call can create a new record. PATCH is not guaranteed to be idempotent. For example, a patch that says "add 100 to the balance" changes the result every time.

It matters because of retries. If the network fails, I can safely retry an idempotent request. If I retry a POST, I can create a duplicate.

**If they ask more:** Safe is different. A safe method doesn't change anything on the server, like GET. Every safe method is idempotent, but DELETE is idempotent and not safe.

**Q8. Is DELETE idempotent if the second call returns 404?**
Yes. Idempotency is about the server's state, not about the response.

After the first call, the resource is gone. After the second call, it's still gone. So the final state is the same, even if the response is 404 the second time.

**⭐ Q9. What is the difference between PUT and PATCH?**
PUT replaces the whole resource. So I must send the full object. If I don't send a field, it can become null or a default value.

PATCH updates only the fields I send. For example, `PATCH /users/7` with `{"city": "Noida"}` changes only the city.

PUT is idempotent, because sending the same full object again gives the same result. PATCH is not guaranteed to be, for example a patch that says "add 100 to the balance". I use PATCH for small updates, because it sends less data.

**If they ask more:** PATCH can be idempotent if it only sets values. But the standard doesn't promise it, so I don't depend on it.

**⭐ Q10. What is the difference between POST and PUT?**
POST is sent to a collection, like `POST /bids`. The server creates the ID. If I send it twice, I get two records.

PUT is sent to a specific URL, like `PUT /bids/42`. The client already knows the ID. If I send it twice, the result is the same. So PUT is idempotent and POST is not.

In practice, I use POST to create new resources, because the database makes the ID. I use PUT to replace a resource that already exists.

**If they ask more:** PUT can also create a resource, if the client chooses the ID. But most APIs use POST for creating.

**⭐ Q11. Which status codes do you commonly use?**
For success, I use 200 for a normal response and 201 when something is created. I use 204 when there's nothing to return, like after a delete.

For client errors, I use 400 for bad input, 401 when the user isn't logged in, 403 when the user isn't allowed, 404 when not found and 409 for conflicts. For server problems, 500 is a server error and 503 means the service is down.

In my bidding module, create-bid returns 201 on success. It returns 409 if the bid already exists, 400 for validation errors, and 404 when a bid isn't found.

**If they ask more:** With 201, I also send a `Location` header with the URL of the new resource. In Spring, `ResponseEntity.created(uri)` does this.

**⭐ Q12. What is the difference between 401 and 403?**
401 means the server doesn't know who you are. The token is missing, wrong or expired. So you must log in.

403 means the server knows who you are, but you don't have permission for this action. For example, a normal user calls an admin API.

A simple example is an office gate. No ID card is 401. You have an ID card, but you can't enter the server room, that's 403. The name of 401 is "Unauthorized", but it really means unauthenticated.

**If they ask more:** In Spring Security, the `AuthenticationEntryPoint` sends the 401 and the `AccessDeniedHandler` sends the 403.

**Q13. What is the difference between 400 and 422?**
400 means the request itself is broken, like bad JSON or a wrong data type. 422 means the request is well-formed, but it breaks a business rule, like a bid amount that's out of the limit.

Spring returns 400 by default for `@Valid` errors. Many teams use 400 for all validation errors. Both are fine. The important thing is to be consistent in the whole API.

**⭐ Q14. When do you return 409 Conflict?**
I return 409 when the request clashes with the current state of the resource.

For example, the record already exists, so creating it again would make a duplicate. Another example is optimistic locking. The client sends an old version of the data, but the data has changed since then.

In my bidding module, we return 409 when a bid already exists, or when there's a tie during auto-allocation. It tells the client that the request was fine, but the current state doesn't allow it.

**If they ask more:** I put a clear message in the error body, so the client knows the reason and can decide what to do.

**Q15. What is the difference between 200, 201 and 204?**
200 is a normal success with a body. 201 means a new resource was created. I also send its URL in the `Location` header. 204 means success with no body, which is common after a delete.

**Q16. What is the difference between Content-Type and Accept?**
Content-Type tells the format I'm sending, like `application/json`. Accept tells the format I want back.

If the server can't read my Content-Type, it returns 415. If it can't give the format I asked for, it returns 406.

**⭐ Q17. When do you use a path variable and when a query parameter?**
A path variable identifies one specific resource. For example, `/bids/42`. In Spring, I read it with `@PathVariable`.

A query parameter is for optional things, like filters, sorting and paging. For example, `/bids?status=OPEN&page=0`. I read it with `@RequestParam`.

My simple rule is this. If the question is "which resource?", it goes in the path. If the question is "how do I want it?", it goes in the query. So the URL stays clean and easy to read.

**If they ask more:** Query params can be optional with a default value, like `@RequestParam(defaultValue = "0") int page`. A path variable is always required.

**⭐ Q18. How do you version a REST API?**
The most common way is to put the version in the URL, like `/api/v1/bids`. It's clear and easy to test.

Another way is a header, like `X-API-Version: 2`, or a custom media type in the Accept header. This keeps the URL clean, but it's harder to test and cache.

I create a new version only for breaking changes, like removing a field or changing a type. Adding a new optional field is not breaking. I also keep the old version running for some time, so clients can move slowly.

**If they ask more:** Before I close an old version, I mark it as deprecated and tell the clients. I never switch it off suddenly.

**⭐ Q19. How do you implement pagination and sorting?**
I use Spring Data. In the controller, I take a `Pageable`. The client sends `?page=0&size=20&sort=createdAt,desc`.

The repository method returns a `Page`. I send the data with metadata, like total elements and total pages. Page numbers start from 0.

I also set a maximum page size. Otherwise, someone can ask for `size=100000` and slow down the database. Pagination is important, because I should never return all records in one response.

**If they ask more:** For very big tables, I'd use cursor pagination. It's faster than deep offset pages. But the client can't jump to any page.

**Q20. What is the difference between offset and cursor pagination?**
Offset pagination uses page numbers. It's simple, but deep pages are slow, because the database must skip many rows. Items can also repeat when new data comes in.

Cursor pagination asks for "20 items after this ID". It's fast because it uses the index. But you can't jump to any page. It's good for infinite scroll.

**⭐ Q21. How do you handle errors in a REST API?**
I use a `@RestControllerAdvice` class with `@ExceptionHandler` methods. So all errors are handled in one place, and not in every controller.

Each handler returns the right status code and the same JSON format. For example, a `BidNotFoundException` becomes a 404 with a clear message. A validation error becomes a 400 with a list of the wrong fields.

I never send a stack trace or an SQL error to the client. I log it on the server and send a simple message. This gives the frontend one format to handle.

**If they ask more:** In Spring 6, I can return a `ProblemDetail` object from the handler. It's a built-in standard error format.

**Q22. What is ProblemDetail?**
It's a built-in Spring 6 class for a standard error format, based on RFC 7807. It has fields like type, title, status, detail and instance.

I return it from my exception handlers. I can also add extra fields, like a list of validation errors.

**⭐ Q23. How do you make a POST request safe to retry?**
I use an idempotency key. The client creates a unique ID, like a UUID, and sends it in a header, like `Idempotency-Key`. On a retry, it sends the same key.

The server saves the key with the response. If the same key comes again, the server returns the saved response and doesn't create anything new. I can save the keys in a database with a unique constraint, or in Redis with a TTL.

Payment APIs use this to avoid double payments. A timeout doesn't tell the client if the server did the work, so this is the safe way.

**If they ask more:** If two requests with the same key come at the same time, the unique constraint lets only one win. The other one gets the saved response.

**⭐ Q24. What is the difference between REST and SOAP?**
SOAP is a strict protocol. It uses only XML, it needs a WSDL contract, and it has built-in standards like WS-Security.

REST is an architectural style. It's lighter and faster. It usually uses JSON, and it's easier to build and test. REST is common for web apps, mobile apps and microservices.

SOAP is mostly seen in banking and older enterprise systems. For a new project, I'd choose REST, unless the other system forces SOAP.

**If they ask more:** REST is not a protocol, so there's no strict contract. But I can use OpenAPI to describe the API.

**Q25. What is the difference between REST and GraphQL?**
REST has many endpoints, one for each resource. GraphQL has one endpoint, and the client asks for exactly the fields it needs.

This avoids getting too much data, or making many calls for one screen. But caching is harder with GraphQL, and the server has to handle problems like N+1 queries.

**Q26. What is HATEOAS?**
It means the response also has links to the next possible actions, like a link to cancel a bid. The client follows these links, instead of hard-coding URLs.

It's part of REST's uniform interface. But most real APIs don't use it fully.

**Q27. How does caching work in REST?**
The server uses the `Cache-Control` header to say if, and for how long, a response can be cached. It can also send an ETag, which is like a version of the data.

Next time, the client sends it in `If-None-Match`. If nothing changed, the server returns 304 without a body. This saves bandwidth.

**⭐ Q28. How do you call another API from Spring Boot?**
For new blocking code, I use RestClient. It came in Spring Boot 3.2 and it has a simple fluent API. RestTemplate is older and in maintenance mode.

WebClient is non-blocking, so it's good for many parallel calls or streaming. But it needs the reactive stack.

Between microservices, I like OpenFeign. I just write an interface with `@FeignClient`, and Spring creates the implementation. In PLMS, our services call each other with Feign.

**If they ask more:** With Eureka, Feign finds the service by its name and does the load balancing. I also always set a connect timeout and a read timeout.

**Q29. What is the difference between RestTemplate, WebClient and RestClient?**
RestTemplate is the old blocking client. It's now in maintenance mode, so I don't use it in new code.

WebClient is the reactive, non-blocking client from WebFlux. RestClient is the new blocking client from Spring 6.1. It has a fluent API like WebClient. For normal synchronous code, I choose RestClient.

**Q30. What is OpenFeign?**
It's a declarative HTTP client. I write an interface with `@FeignClient` and normal mapping annotations, and Spring creates the implementation.

It works with service discovery and load balancing. So I can call a service by its name, instead of a fixed URL. It makes service-to-service calls short and clean.

**⭐ Q31. How do you handle timeouts and retries when calling another service?**
I always set a connect timeout and a read timeout. Without them, a slow service can hold my threads forever, and then my own service also hangs.

For retries, I follow some rules. I retry only temporary errors, like timeouts or 503, not 4xx errors. I retry only idempotent requests, or a POST with an idempotency key.

I keep around three attempts with exponential backoff, which means the wait grows each time. This way, I don't overload a service that's already struggling.

**If they ask more:** I can use Spring Retry with `@Retryable`, or Resilience4j. Resilience4j also gives me a circuit breaker.

**⭐ Q32. How do you upload a file in a Spring Boot REST API?**
I use a multipart/form-data request. A JSON body can't carry a file well. In the controller, I read the file as a `MultipartFile`. I read the JSON data with `@RequestPart`.

I check the file type and size, and I set size limits in properties. I don't trust the original file name. I store the file on disk or object storage, not in the database. In the database, I keep only the path.

In my bidding module, the create-bid API takes the bid details and a terms-and-conditions file in one multipart request.

**If they ask more:** `@RequestPart` converts a JSON part into a Java object. The JSON part needs the content type `application/json`. `@RequestParam` is only for simple values.

**⭐ Q33. How do you document your APIs?**
I use springdoc-openapi with Spring Boot 3. After adding the dependency, it scans the controllers and creates an OpenAPI spec at `/v3/api-docs`. It also gives a Swagger UI at `/swagger-ui.html`.

I add annotations like `@Operation` and `@ApiResponse` for better descriptions. So the frontend team always has updated docs, and can try the APIs in the browser.

In production, I disable Swagger or protect it. The old Springfox library doesn't work with Boot 3.

**If they ask more:** From the OpenAPI spec, we can even generate client code. It's also useful for testing tools.

**⭐ Q34. How do you test APIs with Postman?**
I keep all requests in a collection, and I share it with the team. I use environments for variables like the base URL and token. So the same requests work on local, dev and prod.

I write test scripts to check the status code and the response. After login, a script saves the token in a variable automatically. I test success cases and also error cases, like 400, 401, 403 and 409.

**If they ask more:** With Newman, I can run the collection from the command line. So I can add it to a CI pipeline.

**Q35. How do you send real-time updates to the client?**
REST is request-response, so the server can't push data by itself. Polling works, but it puts extra load on the server.

A WebSocket keeps one connection open, so the server can push data as soon as it changes. In PLMS, I replaced API polling with WebSockets on the dashboards, and the backend load dropped by about 30 percent.
