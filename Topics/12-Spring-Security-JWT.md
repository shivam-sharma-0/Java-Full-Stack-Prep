# 12 — Spring Security and JWT

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Authentication vs authorization

Authentication means checking who you are. For example, the system checks a username and password, or a token. Authorization means checking what you are allowed to do. For example, only an admin can delete a bid. Authentication always comes first, because the system must know who the user is before it can check the permissions. Think of an office gate. Showing your ID card is authentication. Which rooms you can enter is authorization. If authentication fails, you return 401. If authorization fails, you return 403. In Spring Security, authentication puts the user in the `SecurityContextHolder`, and then rules like `hasRole` check the authorities of that user.

---

### 2. The filter chain

Spring Security works with a chain of filters. A filter is a small piece of code that runs before your request reaches the controller. Each filter does one job, like CORS, CSRF, reading the token or checking access. If any filter fails, the request stops there and the controller never runs. The servlet container does not know about Spring beans, so it first calls a normal servlet filter called `DelegatingFilterProxy`. This filter only hands the work to a Spring bean called `FilterChainProxy`. That bean looks at the URL, picks the right `SecurityFilterChain` and runs its filters one by one. The `SecurityFilterChain` is a bean that you create, and one app can have more than one, for example a separate one for `/api/**`. Your own JWT filter sits in this chain too. In Spring Security 6, `WebSecurityConfigurerAdapter` was removed. Now you create a `SecurityFilterChain` bean and set `HttpSecurity` with lambdas. You use `requestMatchers` and not `antMatchers`, and `authorizeHttpRequests` and not `authorizeRequests`.

```
Request
 → DelegatingFilterProxy
 → FilterChainProxy
 → SecurityFilterChain
      CorsFilter → CsrfFilter → JwtAuthFilter (yours) → ... → AuthorizationFilter
 → DispatcherServlet → Controller
```

---

### 3. How login works inside

Four main parts do the login. `AuthenticationManager` is the entry point, and you ask it to authenticate the user. Its common implementation is `ProviderManager`, which holds many providers and tries them one by one. An `AuthenticationProvider` does the real check. For database users, it is `DaoAuthenticationProvider`. This provider calls `UserDetailsService`, which has the method `loadUserByUsername()` to load the user from the database. Then it uses a `PasswordEncoder` to check the password with `matches(raw, hash)`. If the password is right, Spring makes an `Authentication` object with the user and the authorities, and puts it in the `SecurityContextHolder`. If it is wrong, you get a `BadCredentialsException` and the user gets 401. The `SecurityContextHolder` holds the logged-in user for the current request. By default it uses a ThreadLocal, so each request thread sees its own user. You read the user with `SecurityContextHolder.getContext().getAuthentication()`, or with `@AuthenticationPrincipal` in a controller. Because it is a ThreadLocal, a new thread from `@Async` does not get the user automatically.

---

### 4. Session-based vs token-based authentication

In session-based authentication, the server creates a session after login and stores it, in memory or in Redis. The browser gets a `JSESSIONID` cookie and sends it with every request. The server finds the session by this cookie. We call this stateful, because the server keeps data about the user. With many servers, you need a shared store like Redis, or sticky sessions. Logout is easy, because you just delete the session. But cookies have a CSRF risk, because the browser sends them by itself. In token-based authentication, the server gives a signed token after login. The client sends it in the header `Authorization: Bearer <token>` with every request. The server only checks the signature and stores nothing, so we call it stateless. Any server instance can check it, so scaling is easy, and there is no CSRF risk if the token is in a header. But logout is harder, because the server cannot delete a token. It stays valid until it expires. For REST APIs and microservices, token-based authentication is the common choice.

---

### 5. The structure of a JWT

JWT means JSON Web Token. It is a signed token with three parts, separated by dots, like `header.payload.signature`. The header says which algorithm is used, like `{"alg":"RS256","typ":"JWT"}`. The payload holds the claims, which are the facts about the user, like `{"sub":"42","roles":["ADMIN"],"iat":1700000000,"exp":1700000900}`. Common claims are `sub` for the user, `iss` for who issued the token, `aud` for who the token is for, `exp` for the expiry time, `iat` for the issue time and `jti` for a unique ID of the token. The signature is made from the header and the payload with a key, so if anyone changes the payload, the signature will not match. Each part is Base64URL-encoded, but encoding is not encryption. Anyone can paste a token on jwt.io and read the payload. So you must never put a password, a card number or any secret in a JWT. The signature only proves that the data was not changed. It does not hide the data. If you really need a hidden payload, there is JWE, which is an encrypted JWT, but most apps just keep the payload small and not secret. The server must also accept only the algorithm it expects, and reject a token with `alg: none`. Good libraries like jjwt and Nimbus do this for you.

---

### 6. The JWT flow from start to end

First, the user logs in with `POST /api/auth/login`. The server checks the username and password with the `AuthenticationManager`, and if they are right, it creates a JWT and returns it. After that, the client sends the token in the `Authorization: Bearer` header with every request. A custom filter reads the token. It extends `OncePerRequestFilter`, which makes sure the filter runs only one time for each request. A normal filter can run again in some cases, like a forward or an error dispatch, and we do not want to check the token again and again. The filter checks the signature and the expiry, loads the user and puts it in the `SecurityContextHolder`. Then the `AuthorizationFilter` checks the rules, like the role, and the request reaches the controller. If the token is missing, wrong or expired, the user gets 401. In the security config, you turn off the HTTP session with `SessionCreationPolicy.STATELESS`, and you add your filter before `UsernamePasswordAuthenticationFilter`. Spring sends the 401 and 403 through two helpers. The `AuthenticationEntryPoint` sends 401 when the user is not logged in, and the `AccessDeniedHandler` sends 403 when the user is logged in but has no permission. You can change both, so they return your own JSON error. In PLMS, we use Spring Security with JWT, and Rendra also uses JWT with RS256.

```java
public class JwtAuthFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            if (jwtService.isValid(token)) {
                UserDetails user = userDetailsService.loadUserByUsername(jwtService.getUsername(token));
                var auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        chain.doFilter(req, res);
    }
}

@Bean
SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtFilter) throws Exception {
    http
        .csrf(csrf -> csrf.disable())
        .cors(Customizer.withDefaults())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**").permitAll()
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
    return http.build();
}
```

---

### 7. Access token and refresh token

A long-lived token is dangerous, because if someone steals it, they can use it for a long time. But a very short token makes the user log in again and again. So we use two tokens. The access token lives a short time, maybe 5 to 15 minutes, and the client sends it with every API call. The refresh token lives longer, for days or weeks, and it is used only to get a new access token from a refresh endpoint like `/auth/refresh`. When the access token expires, the frontend quietly calls the refresh endpoint and gets a new one, and the user does not notice anything. This way a stolen access token works only for a short time. You can also save the refresh token in the database in hashed form, so you can revoke it, for example on logout.

---

### 8. Where to store the token in the frontend

First, know two attacks. XSS is when the attacker's JavaScript runs on your page. CSRF is when another website makes your browser send a request, and the browser adds your cookie by itself. Now think about three places to store a token. localStorage is easy, but any script from an XSS attack can read it. It is safe from CSRF, because the browser does not send it by itself. Memory, which means a normal JavaScript variable, is hard to steal, and it is also safe from CSRF, but it disappears when the page refreshes. An HttpOnly cookie cannot be read by JavaScript, but the browser sends it automatically, so you need CSRF protection, like SameSite cookies. A good common pattern is to keep the access token in memory, and the refresh token in an HttpOnly, Secure, SameSite cookie. After a page refresh, the frontend uses the cookie to get a new access token. The cookie flags mean this. HttpOnly means JavaScript cannot read it. Secure means it goes only over HTTPS. SameSite decides if the cookie is sent on requests from another site, with the values Strict, Lax and None. Path limits which path gets the cookie. Remember that HttpOnly only stops stealing the token. It does not stop XSS itself, so the real protection is to prevent XSS. In Rendra, the access token stays only in memory, and the refresh token is in an HttpOnly, SameSite=Lax cookie, limited to the `/api/auth` path, so it is not sent with other API calls.

---

### 9. HS256 vs RS256

These are two ways to sign a JWT. HS256 is symmetric, which means one shared secret both signs and verifies the token. The problem is that every service that can verify a token can also create a fake one. So it is fine for one app that creates and checks its own tokens. The secret must be long and random, at least 256 bits. RS256 is asymmetric, which means it uses a key pair. The private key signs the token, and the public key only verifies it. So other services can check tokens, but they cannot create them. You can also share the public key on a JWKS endpoint. RS256 is better when many services need to verify tokens, or when you have a separate auth server. In Rendra, I used RS256.

---

### 10. Logout and revocation

JWT is stateless, so the server has nothing to delete on logout. The frontend throws the token away, but if someone copied it, it stays valid until it expires. So logout is a known problem with JWT. There are a few ways to handle it. First, keep the access token short, so the damage time is small. Second, keep the refresh token in the database and delete it on logout, so no new access token can be made. Third, if you need an instant logout, keep a denylist. You put the `jti` of the token in Redis, with a time to live equal to the remaining life of the token, and the filter checks it on every request. This brings a little state back, but the list stays small because entries expire with the token. Fourth, use refresh token rotation. Every time the client uses a refresh token, the server gives a new one and makes the old one invalid. If someone uses an old refresh token again, it was probably stolen, so the server revokes all the refresh tokens of that user, and everyone must log in again. In Rendra, refresh token rotation and revocation on logout are the next improvements I plan to add.

---

### 11. Roles and authorities

An authority is a single permission string, like `bid:create`, and it gives fine control. A role is an authority with the prefix `ROLE_`, like `ROLE_ADMIN`, and it usually means a group of permissions, so it gives broad control. `hasRole("ADMIN")` adds the prefix by itself and looks for `ROLE_ADMIN`. `hasAuthority("bid:create")` checks the exact string. A common bug is to save "ADMIN" as an authority in the database and then use `hasRole("ADMIN")`. It will not match, because Spring looks for `ROLE_ADMIN`. Use roles for broad access, like ADMIN and USER, and authorities when you need finer control.

---

### 12. Method-level security and data-level security

You can also protect single methods. Put `@EnableMethodSecurity` on a configuration class, and then use `@PreAuthorize` on methods. The old `@EnableGlobalMethodSecurity` is deprecated, and `@PreAuthorize` is on by default in the new one. `@PreAuthorize("hasRole('ADMIN')")` checks before the method runs, and it supports SpEL, which is a small expression language, so you can write rules like `#username == authentication.name`. If the check fails, the method does not run and the user gets 403. `@PostAuthorize` checks after the method runs, so it can look at the return value. `@Secured` only checks role names, and it needs `securedEnabled = true`, so most people use `@PreAuthorize`. This works through a proxy, so if you call the method from inside the same class, the check will not happen. It is the same as `@Transactional`. Checking the role is also not enough. A user can change an ID in the URL, like `/orders/43`, and see someone else's data. This attack is called IDOR. To stop it, check on every request that the record belongs to the user, or filter the query by the user. This is called data-level authorization. Take the user from the security context and never trust a user ID sent by the client. In PLMS, every user is linked to a plant code, and every query on the central server is filtered by that plant code, so a user from one plant cannot see another plant's data.

```java
@PreAuthorize("hasRole('ADMIN')")
public void deleteBid(Long id) { ... }

@PreAuthorize("#username == authentication.name")
public Profile getProfile(String username) { ... }
```

---

### 13. CORS

Browsers have a rule called the same-origin policy. A page cannot read the response from another origin, unless that server allows it. An origin is the protocol, the domain and the port together, so `localhost:3000` and `localhost:8080` are different origins. CORS is the way the server says which origins, methods and headers are allowed, using response headers like `Access-Control-Allow-Origin`. For some requests, like a JSON POST or a request with an Authorization header, the browser first sends a preflight request. This is an OPTIONS request that asks the server if the real request is allowed. In Spring, you create a `CorsConfigurationSource` bean with the exact allowed origins, methods and headers, and then turn it on with `http.cors(Customizer.withDefaults())`. Do not use a star in production, and a star is not allowed together with credentials like cookies anyway. CORS is only a browser rule. Postman and curl ignore it, so CORS cannot replace authentication. In Rendra, I listed the allowed origins explicitly, with no wildcard.

---

### 14. CSRF

CSRF is an attack where another website makes your browser send a request to our app. Say you are logged in to a bank, so you have a session cookie. An attacker's page has a hidden form that posts to `bank.com/transfer`. Your browser adds the bank cookie by itself, so the request looks real, and the transfer happens. The attacker cannot read the response, but the damage is done. The defences are a CSRF token, which is a random value in every form that the server checks, and SameSite cookies. With SameSite=Lax, the cookie is not sent on a POST that comes from another site, and with Strict it is never sent from another site. In Spring Security, CSRF protection is on by default for POST, PUT, PATCH and DELETE. But for a stateless API that uses a Bearer token, we turn it off with `csrf.disable()`. The reason is that the token goes in the Authorization header, and the browser does not add this header by itself, so the attacker's site does not know the token and cannot attack. If your login uses a cookie, keep the CSRF protection on. In Rendra, CSRF is disabled because the APIs use the Bearer header, and the refresh cookie is SameSite=Lax.

---

### 15. Passwords and BCrypt

You never store a plain password. You hash it. Hashing is one-way, so nobody can get the original value back, and this is right for passwords. Encryption is two-way, so with the key you get the original value back, and this is for data you need later, like API keys. MD5 and SHA-256 are not good for passwords, because they are very fast. An attacker with a GPU can try billions of guesses every second. They also do not add a salt by themselves, so rainbow tables, which are lists of ready-made hashes, work against them. BCrypt is made for passwords. It adds a random salt to every password, so the same password gives a different hash each time, and rainbow tables are useless. It is also slow on purpose, and it has a cost factor, where every +1 doubles the work. The salt and the cost are stored inside the hash itself, like `$2a$12$...`. To check a login, always use `passwordEncoder.matches(raw, hash)`. Do not make a hash and compare it yourself, because each hash has a new salt. In Spring, you make a `PasswordEncoder` bean with `new BCryptPasswordEncoder(12)`. Other good options are Argon2, SCrypt and PBKDF2. In Rendra, the BCrypt cost factor is 12, and the stored secrets are encrypted with AES-GCM.

---

### 16. OAuth2 and OpenID Connect

OAuth2 is a way to give an app limited access to a user's data on another service, without sharing the password. It is like a hotel valet key, which can drive the car but cannot open the trunk. It is about authorization. OpenID Connect, or OIDC, is built on top of OAuth2 and adds authentication, which means telling who the user is. It gives an extra ID token, which is a JWT with details like email and name. "Login with Google" uses OIDC. There are four roles. The resource owner is the user, the client is your app, the authorization server is Google, and the resource server is the API that holds the data. In the authorization code flow, the user clicks "Login with Google". Your app sends the user to Google with a `client_id`, a `redirect_uri`, the scopes like `openid email profile`, and a random `state`. The user logs in and agrees. Google sends the user back to the redirect URL with a short-lived `code` and the same `state`. Your app checks that the state is the one it sent, which stops CSRF attacks on the login callback. Then your backend sends the code and its `client_secret` to Google and gets the tokens. This happens from server to server, so the secret never reaches the browser. Finally, your app reads the email from the ID token, finds or creates the user, and usually issues its own JWT. Mobile and single page apps cannot keep a client secret safe, so they use PKCE, which makes a stolen code useless. In Spring, you use `spring-boot-starter-oauth2-client` for Google login, and `spring-boot-starter-oauth2-resource-server` when your own API must verify JWTs. In Rendra, I used Google OAuth, and the state is saved in Redis with a 180 second expiry, so an old state goes away by itself.

---

### 17. Common attacks and defences

SQL injection happens when user input becomes a part of the SQL query. For example, someone types `' OR '1'='1` in a field. The defence is to never build SQL by joining strings. Use PreparedStatement, or JPA and Spring Data with named parameters, so the input is always treated as data and never as SQL. Also validate the input, and give the database user only the permissions it needs. XSS is when the attacker's script runs on your page. The defence is to escape user data before showing it. React does this by default, so avoid `dangerouslySetInnerHTML`. Also add a Content Security Policy header, which says where scripts can load from, and keep sensitive cookies HttpOnly. Brute force means trying many passwords again and again. To slow it down, use rate limiting, which allows only a few attempts per minute for each IP or user and returns 429 after that. You can also lock the account for some time, add a CAPTCHA or multi-factor authentication. BCrypt makes every guess slow too. On a failed login, give one generic message, like "Invalid email or password", so the attacker cannot know if the email exists.

Two more things help here. Security headers are sent by the server. HSTS tells the browser to always use HTTPS. CSP controls where scripts can load from, and it is a big help against XSS. Spring Security adds some headers by default, like `X-Content-Type-Options` and `X-Frame-Options`, but you must set CSP yourself. For WebSockets, the browser's WebSocket API cannot set custom headers. So you check the JWT at the handshake, which is the first HTTP request that opens the WebSocket, and if the token is wrong, you reject the connection right there. In Rendra, rate limiting is done with Redis, HSTS and CSP headers are set, and the JWT is checked at the WebSocket handshake.

```java
String sql = "SELECT * FROM users WHERE email = '" + email + "'";   // wrong: input goes straight into SQL
@Query("SELECT u FROM User u WHERE u.email = :email")               // right: a parameter
Optional<User> findByEmail(@Param("email") String email);
```

---

### 18. Keeping secrets out of the code

Secrets are things like database passwords, the JWT private key, API keys and the OAuth client secret. Never commit them to the code or to Git. Removing them from the Git history is not enough, because someone may have already copied them. If a secret leaks, rotate it at once, which means you make a new one. Read secrets from environment variables, like `spring.datasource.password=${DB_PASSWORD}`. Keep `.env` files in `.gitignore`, and use different secrets for dev and prod. You can also use a secret manager like HashiCorp Vault, Azure Key Vault or AWS Secrets Manager. Kubernetes Secrets can also work, but remember that they are only base64, not encryption. If you must store secrets in the database, like the API keys of users, encrypt them and do not hash them, because you need the original value later. AES-GCM is a good choice, because it also detects if someone changed the data. In Rendra, stored secrets are encrypted with AES-GCM.

---

### Quick revision

- Authentication means who you are (401). Authorization means what you can do (403)
- Request goes through DelegatingFilterProxy, FilterChainProxy, SecurityFilterChain and then the controller
- Spring Security 6 uses a `SecurityFilterChain` bean, and `requestMatchers`
- Login: AuthenticationManager, Provider, UserDetailsService, PasswordEncoder, SecurityContextHolder
- JWT is header.payload.signature. It is signed, not encrypted, so no secrets inside
- JWT filter extends `OncePerRequestFilter`, and the session is `STATELESS`
- Access token is short (in memory). Refresh token is long (HttpOnly cookie)
- HS256 uses one secret. RS256 signs with a private key and verifies with a public key
- Logout: short expiry, delete refresh token, denylist, rotation
- `hasRole("X")` looks for `ROLE_X`. Use `@EnableMethodSecurity` and `@PreAuthorize`
- CORS is a browser rule, so list exact origins. CSRF is disabled for Bearer APIs
- Passwords use BCrypt (salt and slow). Secrets go in environment variables or a vault
- OAuth2 is for access. OIDC is for identity. Use the authorization code flow with `state`

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is the difference between authentication and authorization?**
Authentication checks who you are. For example, a username and password, or a token. Authorization checks what you're allowed to do. For example, only an admin can delete a bid.

Authentication always comes first. First the system must know who the user is. Then it checks the permissions.

If authentication fails, we return 401. If authorization fails, we return 403. A simple example is an office gate. Showing the ID card is authentication. Which rooms you can enter is authorization.

**If they ask more:** In Spring Security, authentication puts the user in the `SecurityContextHolder`. Then authorization rules, like `hasRole`, check that user's authorities.

**⭐ Q2. How does Spring Security work internally?**
Spring Security works with a chain of filters. The filters run before the request reaches the controller. Each filter does one job, like CORS, CSRF, reading the token and checking access.

The servlet container calls `DelegatingFilterProxy`. It hands the request to Spring's `FilterChainProxy`. That picks the right `SecurityFilterChain` for the URL and runs its filters one by one.

If any filter fails, the request stops there, and the controller never runs. My own JWT filter sits in this chain too.

**If they ask more:** The `SecurityFilterChain` is a bean that I create. One app can have more than one chain, for example a separate one for `/api/**`.

**Q3. What is DelegatingFilterProxy?**
It's a normal servlet filter that connects the servlet container with Spring. The container doesn't know about Spring beans.

So this filter hands the work to a Spring bean, which is `FilterChainProxy`. That bean then runs the Spring Security filters.

**⭐ Q4. How do you configure Spring Security in Spring Boot 3?**
I create a `SecurityFilterChain` bean, and I configure `HttpSecurity` with lambdas. In Spring Security 6, `WebSecurityConfigurerAdapter` was removed. And `antMatchers` was replaced by `requestMatchers`.

In the bean, I set which URLs are public, which need login and which need a role. For a REST API, I set the session policy to stateless. I also add my custom JWT filter before `UsernamePasswordAuthenticationFilter`.

Then I return `http.build()`. This way, all the security rules are in one place and easy to read.

**If they ask more:** I also use `authorizeHttpRequests` and not the old `authorizeRequests`. And I create a `PasswordEncoder` bean, like BCrypt.

**⭐ Q5. Explain AuthenticationManager, AuthenticationProvider and UserDetailsService.**
`AuthenticationManager` is the entry point. When a user logs in, I ask it to authenticate. It passes the work to an `AuthenticationProvider`, which does the real check.

For database users, the provider is `DaoAuthenticationProvider`. It calls `UserDetailsService` to load the user from the database. Then it uses the `PasswordEncoder` to match the password.

If the password matches, it returns an authenticated object with the user's authorities. If not, it throws `BadCredentialsException`, and the user gets 401.

**If they ask more:** The common implementation of `AuthenticationManager` is `ProviderManager`. It can hold many providers and tries them one by one.

**Q6. What is SecurityContextHolder?**
It holds the logged-in user for the current request. By default it uses a ThreadLocal, so each request thread sees its own user.

I can get the user with `SecurityContextHolder.getContext().getAuthentication()`, or with `@AuthenticationPrincipal` in a controller. Because it's a ThreadLocal, a new thread from `@Async` doesn't get the user automatically.

**⭐ Q7. What is the difference between session-based and token-based authentication?**
In session-based auth, the server creates a session after login and stores it. The browser sends a session cookie with every request. It's stateful. With many servers, we need a shared store like Redis.

In token-based auth, the server gives a signed token after login. The client sends it in the Authorization header. The server only checks the signature, and stores nothing. So it's stateless and easy to scale.

But logout is harder with tokens, because the server can't delete a token. I use token-based auth for REST APIs and microservices.

**If they ask more:** Cookie sessions have CSRF risk, because the browser sends the cookie by itself. A Bearer token in a header doesn't have this problem.

**⭐ Q8. What is a JWT? Explain its structure.**
JWT means JSON Web Token. It's a signed token that the server gives after login. It has three parts, separated by dots. They are header, payload and signature.

The header has the algorithm, like RS256. The payload has claims, like the user ID, roles and expiry time. The signature proves that nobody changed the data. Each part is Base64URL-encoded.

The server checks the signature and the expiry on every request. If both are fine, it trusts the claims. It doesn't need to look in a database.

**If they ask more:** Common claims are `sub` for the user, `exp` for expiry, `iat` for the issue time and `iss` for the issuer.

**⭐ Q9. Is a JWT encrypted? Can we put a password in it?**
No. A JWT is only encoded and signed. It's not encrypted.

Anyone can decode the payload and read it. For example, they can paste it on jwt.io. The signature only stops people from changing the data. It doesn't hide the data.

So we never put a password, card number or any secret in the payload. I keep only what's needed, like the user ID and roles.

**If they ask more:** If I really need a hidden payload, there's JWE, which is an encrypted JWT. But most apps just keep the payload small and non-secret.

**⭐ Q10. Explain the JWT authentication flow.**
First, the user logs in with a username and password. The server checks them with the `AuthenticationManager`. If they are correct, the server creates a JWT and returns it.

After that, the client sends this token in the `Authorization: Bearer` header with every request. A custom filter, which extends `OncePerRequestFilter`, reads the token. It checks the signature and expiry. Then it puts the user in the `SecurityContextHolder`.

Then the request goes on to the authorization checks and the controller. If the token is missing or wrong, the user gets 401. In PLMS and Rendra, we use this flow.

**If they ask more:** I set the session policy to `STATELESS`, so Spring doesn't create an HTTP session. I also register the filter before `UsernamePasswordAuthenticationFilter`.

**Q11. Why do we extend OncePerRequestFilter for the JWT filter?**
Because it makes sure the filter runs only once for each request. In some cases, like forwards or error dispatches, a normal filter can run more than once.

We don't want to check the token again and again. It's a waste of time.

**Q12. How does Spring Security return 401 and 403?**
When the user isn't authenticated, the `AuthenticationEntryPoint` sends a 401. When the user is logged in but doesn't have permission, the `AccessDeniedHandler` sends a 403.

I can customize both of them. Then they return my standard JSON error, and not the default response.

**⭐ Q13. What are access tokens and refresh tokens?**
An access token is short-lived, maybe 5 to 15 minutes. The client sends it with every API call. A refresh token lives longer, for days or weeks. It's used only to get a new access token.

If a long token is stolen, the attacker can use it for a long time. If the token is short, the user must log in again and again. So we use both. A stolen access token works only for a short time.

When the access token expires, the frontend quietly calls the refresh endpoint. The user doesn't notice anything.

**If they ask more:** I can save the refresh token in the database, in hashed form. Then I can revoke it, for example on logout.

**⭐ Q14. Where should the frontend store the JWT?**
There are three options. localStorage is easy, but any script from an XSS attack can read it. An HttpOnly cookie can't be read by JavaScript. But the browser sends it automatically, so we need CSRF protection.

A good pattern is to keep the access token in memory. And I keep the refresh token in an HttpOnly, Secure, SameSite cookie. After a page refresh, the frontend uses the cookie to get a new access token.

In Rendra, the access token is only in memory. The refresh token is in an HttpOnly, SameSite=Lax cookie, limited to the `/api/auth` path. So it isn't sent with other API calls.

**If they ask more:** HttpOnly only stops stealing the token. It doesn't stop XSS itself. The real protection is to prevent XSS in the first place.

**⭐ Q15. What is the difference between HS256 and RS256?**
HS256 is symmetric. It uses one shared secret to both sign and verify. So every service that can verify a token can also create a fake one.

RS256 is asymmetric. It uses a key pair. The private key signs the token, and the public key only verifies it. So other services can verify tokens, but they can't create them.

RS256 is safer when many services need to verify tokens. HS256 is fine for one app that creates and checks its own tokens. In Rendra, I used RS256.

**If they ask more:** With RS256, I can share the public key on a JWKS endpoint. For HS256, the secret must be long and random, at least 256 bits.

**⭐ Q16. How do you log out a user when using JWT?**
A JWT stays valid until it expires, because the server doesn't store it. So logout is a known problem with JWT.

I keep access tokens short-lived. On logout, I delete the refresh token from the database, so no new access token can be created. If I need an instant logout, I add the token's ID to a denylist in Redis, until the token expires.

In Rendra, refresh token rotation and revocation on logout are the next improvements I plan to add.

**If they ask more:** With a denylist, we keep a little state again. But the list is small, because entries expire with the token.

**Q17. What is refresh token rotation?**
Every time the client uses a refresh token, the server gives a new refresh token and makes the old one invalid. If someone uses an old refresh token again, it was probably stolen.

In that case, the server revokes all the refresh tokens of that user. So the attacker and the real user both have to log in again.

**⭐ Q18. What is the difference between roles and authorities?**
An authority is a single permission string, like `bid:create`. A role is an authority with the `ROLE_` prefix, like `ROLE_ADMIN`. A role usually means a group of permissions.

`hasRole("ADMIN")` adds the prefix itself and looks for `ROLE_ADMIN`. `hasAuthority("bid:create")` checks the exact string.

I use roles for broad access, like ADMIN and USER. I use authorities when I need finer control.

**If they ask more:** A common bug is to save "ADMIN" as an authority and then use `hasRole("ADMIN")`. It won't match, because Spring looks for `ROLE_ADMIN`.

**⭐ Q19. How do you do method-level security?**
I add `@EnableMethodSecurity` on a configuration class. Then I use `@PreAuthorize` on methods, like `@PreAuthorize("hasRole('ADMIN')")`.

It supports SpEL, so I can also write rules like "the username must match the logged-in user". It checks before the method runs. If the check fails, the method doesn't run and the user gets 403.

It works through proxies. So if I call the method from inside the same class, the check won't happen. It's the same as `@Transactional`.

**If they ask more:** The old `@EnableGlobalMethodSecurity` is deprecated. `@EnableMethodSecurity` is the new one, and `@PreAuthorize` is on by default.

**Q20. What is the difference between @PreAuthorize, @PostAuthorize and @Secured?**
`@PreAuthorize` checks before the method runs and supports SpEL, so it's very flexible. `@PostAuthorize` checks after the method runs, so it can look at the return value.

`@Secured` only checks role names, and it needs `securedEnabled = true`. I mostly use `@PreAuthorize`.

**⭐ Q21. How do you make sure a user sees only their own data?**
Checking the role is not enough. A user can change an ID in the URL, like `/orders/43`, and see someone else's data. This attack is called IDOR.

So on every request, I check that the record belongs to the user. Or I filter the query by the user's ID or group. This is called data-level authorization.

In PLMS, every user is linked to a plant code, and every query on the central server is filtered by that plant code. So a user from one plant can't see another plant's data.

**If they ask more:** I take the user from the security context, not from the request. I never trust a user ID sent by the client.

**⭐ Q22. What is CORS?**
Browsers have a rule called same-origin policy. A page can't read the response from another origin, unless that server allows it. An origin is the protocol, domain and port together. So `localhost:3000` and `localhost:8080` are different origins.

CORS is how the server says which origins, methods and headers are allowed. It uses response headers, like `Access-Control-Allow-Origin`.

For some requests, like a JSON POST or a request with an Authorization header, the browser first sends a preflight OPTIONS request. It asks the server if the real request is allowed.

**If they ask more:** CORS is only a browser rule. Postman and curl ignore it. So it doesn't replace authentication.

**Q23. How do you configure CORS in Spring Security?**
I create a `CorsConfigurationSource` bean with the exact allowed origins, methods and headers. Then I turn it on with `http.cors(Customizer.withDefaults())`.

I don't use a star in production, and a star isn't allowed with credentials anyway. In Rendra, I listed the allowed origins explicitly.

**⭐ Q24. What is CSRF, and why do we disable it for REST APIs?**
CSRF is when another website makes your browser send a request to our app. The browser adds our cookies automatically, so the request looks real. For example, a hidden form can send a money transfer request.

If our API uses a Bearer token in the Authorization header, the browser doesn't add it automatically. The attacker's site doesn't know the token. So CSRF isn't possible, and we disable it with `csrf.disable()`.

But if login uses cookies, we must keep CSRF protection. In Rendra, CSRF is disabled, because the APIs use a Bearer header.

**If they ask more:** In Spring Security, CSRF protection is on by default. SameSite cookies also help. SameSite=Lax doesn't send the cookie with a cross-site POST.

**⭐ Q25. How do you store passwords?**
I never store plain passwords. I hash them with BCrypt, using Spring's `BCryptPasswordEncoder`. Hashing is one-way, so nobody can get the original password back.

BCrypt adds a random salt to every password, so the same password gives a different hash each time. It's also slow on purpose. It has a cost factor, so guessing is very expensive for an attacker.

To check a login, I use `passwordEncoder.matches(raw, hash)`. In Rendra, I used a cost factor of 12.

**If they ask more:** I don't compare hashes myself, because every hash has a new salt. The salt and cost are stored inside the hash string.

**Q26. Why not use MD5 or SHA-256 for passwords?**
Because they are very fast. An attacker with a GPU can try billions of guesses per second. They also don't add a salt by themselves, so rainbow tables work.

BCrypt is slow by design and has a built-in salt. That's why it's better for passwords.

**Q27. What is the difference between hashing and encryption?**
Hashing is one-way. You can't get the original value back, so it's right for passwords. Encryption is two-way. With the key, you get the original value back. So it's for data we need later, like API keys.

In Rendra, stored secrets are encrypted with AES-GCM.

**⭐ Q28. What is OAuth2? Explain the authorization code flow.**
OAuth2 lets an app get limited access to a user's data on another service, without the user's password. For example, "Login with Google".

In the authorization code flow, the app sends the user to the provider, like Google. It sends a client ID, redirect URL, scopes and a random state. The user logs in and agrees. Google sends the user back with a short-lived code.

Then the app's backend exchanges this code and its client secret for tokens. This happens server to server, so the secret never reaches the browser.

**If they ask more:** The `state` value stops CSRF on the callback. For mobile and single page apps, we use PKCE, because they can't keep a client secret safe. In Rendra, I used Google OAuth.

**Q29. What is the difference between OAuth2 and OpenID Connect?**
OAuth2 is for authorization, which means giving access. OpenID Connect is built on top of OAuth2 and adds authentication, which means telling who the user is.

It gives an extra ID token, which is a JWT with details like email and name. "Login with Google" uses OpenID Connect.

**Q30. What is the state parameter in OAuth2?**
It's a random value the app creates before sending the user to the provider. When the user comes back, the app checks that the state matches. This stops CSRF attacks on the login callback.

In Rendra, the OAuth state is saved in Redis with a 180 second expiry. So an old state expires by itself.

**⭐ Q31. How do you prevent SQL injection?**
SQL injection happens when user input becomes a part of the SQL query. For example, someone types `' OR '1'='1` in a field.

I never build SQL by joining strings with user input. I use PreparedStatement, or JPA and Spring Data with named parameters. Then the input is always treated as data, never as SQL.

I also validate the input, and I give the database user only the permissions it needs.

**If they ask more:** In JPA, I write `@Query("... WHERE u.email = :email")` with `@Param`. For a native query, I also use parameters, never string joining.

**Q32. How do you prevent XSS?**
I escape user data before showing it. React does this by default, so I avoid `dangerouslySetInnerHTML`.

I add a Content Security Policy header, so only trusted scripts can run. And I keep sensitive cookies HttpOnly, so scripts can't read them.

**⭐ Q33. How do you protect a login API from brute force attacks?**
Brute force means trying many passwords again and again. So I slow it down in a few ways.

I add rate limiting, for example a few attempts per minute for each IP or user. After that, I return 429. I can also lock the account for some time after many failures, or add a CAPTCHA. BCrypt also makes every guess slow.

I return one generic message, like "Invalid email or password". So the attacker can't know if the email exists. In Rendra, rate limiting is done with Redis.

**If they ask more:** For better safety, I can add multi-factor authentication. I also log the failed attempts, so I can see attacks early.

**Q34. Which security headers do you use?**
HSTS tells the browser to always use HTTPS. CSP controls where scripts can load from, which helps a lot against XSS.

Spring Security adds some headers by default, like X-Content-Type-Options and X-Frame-Options. But CSP I have to configure myself. In Rendra, I added HSTS and CSP.

**Q35. How do you secure a WebSocket connection?**
The browser's WebSocket API can't set custom headers. So I check the JWT during the handshake, which is the first HTTP request that opens the WebSocket.

If the token is wrong, I reject the connection right there. In Rendra, the JWT is checked at the WebSocket handshake.

**⭐ Q36. How do you keep secrets out of the code?**
Secrets are things like database passwords, API keys, the JWT private key and the OAuth client secret. I never commit them to Git.

I read them from environment variables, like `${DB_PASSWORD}` in the properties file. Or I use a secret manager like Vault or Azure Key Vault. I keep `.env` files in `.gitignore`, and I use different secrets for dev and prod.

If a secret ever leaks, I rotate it right away. Removing it from Git history is not enough, because someone may have already copied it.

**If they ask more:** If I need to store secrets in the database, like users' API keys, I encrypt them. In Rendra, I use AES-GCM for this. I don't hash them, because I need the original value later.
