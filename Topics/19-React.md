# 19 — React

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is React and why do we use it

React is a JavaScript library for building user interfaces. It is only the view layer, which means it only shows things on the screen. For routing and API calls, you add other libraries. React is component-based. You break the UI into small, reusable pieces, like a Button, a Navbar or a Table, just like you break Java code into classes. React is also declarative. You tell it what the UI should look like for a given state, and React works out how to change the DOM. In old jQuery code, you had to change every element by hand. React makes updates fast with something called the virtual DOM, and data flows in one direction, from the parent to the child. React is good for a Single Page Application, called SPA. The browser loads one HTML page only once. When you move to another page, there is no full reload, and React changes only the parts that need to change. The data comes from the backend API as JSON. The central UI of PLMS is in React, and I built many dashboards in it. The frontend of Rendra uses React 19 with TypeScript and Vite.

---

### 2. Components and JSX

A component is a function that returns JSX, and its name starts with a capital letter. JSX is a way to write HTML-like code inside JavaScript. The browser does not understand JSX, so a build tool changes it into normal JavaScript function calls. Inside `{}` you can write any JavaScript expression. A few names are different from HTML. You write `className` instead of `class`, `htmlFor` instead of `for`, and events in camelCase, like `onClick`. A component must return one parent element, or you can wrap things in a Fragment, which is `<>...</>`. Before 2019, state and lifecycle needed class components, with methods like `componentDidMount`, `componentDidUpdate` and `componentWillUnmount`. In React 16.8, hooks came, and now function components with hooks are the standard. The code is shorter, and the logic is easy to reuse. The lifecycle work is now done by `useEffect`.

```tsx
function Greeting({ name }: { name: string }) {
  return <h1 className="title">Hello, {name}</h1>;
}
```

---

### 3. Props and state

Props are the data that a component gets from its parent, and they are read-only for the child. State is the data that the component owns, and it changes only through its setter function. It is like Java. Props are like the parameters of a method, and state is like the private fields of an object. When either of them changes, the component renders again. What if a child needs to change the data of the parent? Then the parent passes a callback function as a prop, for example `onSave`, and the child calls it.

---

### 4. useState

`useState` gives you a value and a setter function. When you call the setter, React renders the component again. The state does not change at once. In the current render, `count` keeps the old value, and the new value comes in the next render. This matters when the new value depends on the old one. If you write `setCount(count + 1)` three times in one click, the count goes up by only 1. With the functional form, `setCount(c => c + 1)`, it goes up by 3. React also batches updates. If one event has many setState calls, React does only one re-render. Since React 18, this also works inside timeouts and promises. The last important rule is immutability. Never change an object or an array directly, like `user.name = "x"` or `list.push(item)`. Always make a new one, like `setUser({ ...user, name: "x" })` or `setList([...list, item])`. React checks whether the reference is the same. If you change the object directly, the reference stays the same, so React thinks nothing changed and it may not re-render.

```tsx
const [count, setCount] = useState(0);
```

---

### 5. useEffect

`useEffect` is for side effects, like an API call, a timer, a subscription or a WebSocket. It runs after the render. The dependency array decides when it runs. With no array, it runs after every render. With an empty array `[]`, it runs only once, when the component mounts. With values like `[a, b]`, it runs on mount and again whenever `a` or `b` changes. The function that you return from the effect is the cleanup. It runs in two cases. It runs before the next effect, and it runs when the component unmounts. Use it to clear timers, close WebSocket connections and cancel requests. Without cleanup, you get memory leaks, duplicate listeners and bugs with old data. There is one more rule. Every prop or state that you use inside the effect should be in the dependency array. Otherwise the effect can see an old value, which is called a stale value. The ESLint rule `exhaustive-deps` finds this for you. Also, do not use an effect for something you can just calculate while rendering. For example, `fullName = first + " " + last` does not need its own state and effect.

```tsx
useEffect(() => {
  const id = setInterval(loadStats, 5000);
  return () => clearInterval(id);
}, [plantId]);
```

---

### 6. When does a component re-render

A component re-renders in three cases. The first is when its own state changes. The second is when its parent re-renders, and this happens even if the props are the same. The third is when a context value that it uses changes. A re-render only means that the component function runs again. It does not mean that the real DOM changes. React updates the DOM only where the output is different. So most re-renders are cheap. It becomes a problem only when a heavy component re-renders again and again. In that case, first measure with the React Profiler, and then split the component or use React.memo.

---

### 7. Virtual DOM and reconciliation

Changing the real DOM is slow, because the browser has to do the layout and the paint again. The virtual DOM is a light copy of the UI, a tree of JavaScript objects. When the state changes, React builds a new virtual tree and compares it with the old one. This comparing is called diffing. Then React updates only the changed parts in the real DOM. The whole process is called reconciliation. Diffing uses a few shortcuts. If the type of an element changes, for example from `div` to `span`, or to a different component, React removes the old part and builds a new one, and the state inside is reset. If the type is the same, React updates only the attributes that changed. For lists, React uses the key to know which item is which.

---

### 8. Keys and conditional rendering

When you show a list with `map`, every item needs a key. The key must be stable and unique among its siblings, like the id from the database. It helps React know which item is which between renders, so it updates the right item and does not rebuild everything. Why not use the index as the key? If an item is added, deleted or sorted in the middle of the list, the indexes change. Then React can give the state of one item to another item. For example, text that you typed in one row can show up in another row. The index is fine only when the list never changes. For conditional rendering, you can use an early return like `if (loading) return <Spinner />;`, a ternary like `{isLoggedIn ? <Dashboard /> : <Login />}`, or `&&` like `{error && <ErrorBox message={error} />}`. If you return `null`, nothing is shown. There is one trap. With `{items.length && <List />}`, when the length is 0, React shows the number "0" on the screen. The right way is `{items.length > 0 && <List />}`.

```tsx
{vehicles.map(v => <VehicleRow key={v.id} vehicle={v} />)}
```

---

### 9. Forms: controlled and uncontrolled

In a controlled component, the value of the input lives in React state. You use `value` and `onChange`. This gives you full control, for example you can check the input on every key press. In an uncontrolled component, the DOM keeps the value, and you read it with a ref when you need it. You can set a starting value with `defaultValue`. It has less code and fewer re-renders. Normally you use controlled inputs. For big forms, a library like React Hook Form is good. It uses uncontrolled inputs inside, so it re-renders less and it is fast. When you submit a form, call `e.preventDefault()`, or the browser will reload the page.

```tsx
const [email, setEmail] = useState("");
<input value={email} onChange={e => setEmail(e.target.value)} />
```

---

### 10. Lifting state up, prop drilling and Context

Sometimes two sibling components need the same data, like a filter and a table. Then you move the state up to their common parent. The parent gives the data to both through props, and gives a callback to change it. So there is only one source of truth. Another problem is prop drilling. You need to send data 5 levels down, and the 4 components in the middle only pass the props along without using them. The code gets messy and hard to change. The Context API fixes this. You provide the data once at the top, and any component below can read it directly with `useContext`. Context is good for data that changes rarely and is needed in many places, like the theme, the language or the logged-in user. But be careful. When the context value changes, every component that uses it re-renders. So do not put data in context that changes very often. If you have a big context, split it into smaller ones. For shared state that changes often, use Zustand or Redux Toolkit.

```tsx
const AuthContext = createContext<User | null>(null);

<AuthContext.Provider value={user}>
  <App />
</AuthContext.Provider>

const user = useContext(AuthContext);
```

---

### 11. useRef

`useRef` gives you a box, `ref.current`, that keeps a value between renders. But when you change it, there is no re-render. You use it for two things. The first is to reach a DOM element, for example `inputRef.current.focus()`. The second is to remember a value that is not shown on the screen, like a timer id, a WebSocket object or the previous value. So the difference from `useState` is simple. `useState` causes a re-render, so you use it for the data that you show on the screen. `useRef` does not, so you use it for the data that stays inside.

---

### 12. useMemo, useCallback and React.memo

These three help with performance. `useMemo` caches the result of a costly calculation. For example, `const total = useMemo(() => sum(rows), [rows]);` calculates again only when `rows` changes. `useCallback` caches a function. Normally, a new function is made on every render. `useCallback` gives you the same function reference until its dependencies change. `React.memo` wraps a component, and if its props are the same, checked in a shallow way, the component does not re-render when its parent does. They work together. If you send a function to a child that is wrapped in `React.memo`, you need `useCallback`. Otherwise the child gets a new function on every render, its props change, and memo does nothing.

Use them when a calculation is really heavy, like filtering a big list, when you pass props to a memoized child, or when a value is a dependency of a `useEffect`. Do not use them everywhere by default. They have a cost too, which is memory and comparison, they make the code more complex, and wrong dependencies cause bugs. First measure with the React DevTools Profiler, and then add them only where there is a real problem.

---

### 13. Custom hooks and the rules of hooks

A custom hook is a function whose name starts with `use` and that uses other hooks inside. It lets you reuse logic, for example API calls, debouncing or a WebSocket. It reuses logic, not state. Each component that calls the hook gets its own separate state. A clean way to write code is that the component only shows the UI, and the logic, like the API, the WebSocket or the form, goes into a custom hook. In Rendra, I wrote a `useRealtime` hook for the WebSocket connection. There are two rules of hooks. First, call hooks only at the top level, not inside loops, conditions or nested functions. React knows the hooks by their call order, so the order must be the same on every render. Second, call hooks only inside function components or custom hooks.

```tsx
function useDebounce<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
```

---

### 14. React Router

In a SPA, the page does not reload when the URL changes. React Router looks at the URL and shows the right component. A `Link` moves to another page without a reload, but a plain `<a href>` reloads the whole page. `useNavigate()` lets you move to another page from code, for example after login, and `useParams()` gives you values from the URL, like an id. With nested routes and `<Outlet />`, child pages show inside a common layout, like a sidebar. For a protected page, if the user is not logged in, you send them to the login page with `<Navigate to="/login" />`. But remember, this is only for the convenience of the user. The real security is on the backend, where every API checks the token.

```tsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/projects/:id" element={<ProjectPage />} />
</Routes>
```

---

### 15. API calls: fetch, axios and React Query

When you call an API, always handle three states, which are loading, error and data. With plain fetch, you call the API inside `useEffect` and keep `loading` true. When the response comes, you set the data, or you set the error, and in both cases you set `loading` to false. In the cleanup, cancel the request with an `AbortController`. Then, if the user changes the page quickly, the old late response does not overwrite the new data. This problem is called a race condition. fetch and axios are different in a few ways. fetch is built into the browser, but axios is a library that you install. With fetch, you call `res.json()` yourself, but axios parses JSON automatically. fetch does not throw an error for 4xx or 5xx responses, so you must check `res.ok`, but axios throws an error. axios also has interceptors, which can add the token to every request, or refresh it on a 401. fetch has no interceptors, so you write your own wrapper.

Writing all this in every component is boring and easy to get wrong. That is why we use React Query, also called TanStack Query. It gives you the loading, error and data states, and it caches the data, so when you need the same data again, you get it at once from the cache while it refreshes in the background. It joins duplicate requests into one, retries failed calls, and refetches when you come back to the window. After a save, you call `invalidateQueries`, and the list refreshes by itself. There are two kinds of state. Server state is the data from the backend, which needs caching and refetching. Client state is the data of the UI, like whether a modal is open. Use React Query for server state, and use `useState`, Context or Zustand for client state. In Rendra, the API calls are done with React Query.

```tsx
const { data, isLoading, error } = useQuery({
  queryKey: ["project", id],
  queryFn: () => api.getProject(id),
});
```

---

### 16. State management: Context, Redux and Zustand

Think of it like a ladder, and go up only when you need to. First use local state with `useState`. If siblings need the same data, lift the state up. If many places need it and it changes rarely, use Context. If you have a big shared state that changes often, use Zustand or Redux Toolkit. If it is data from the backend, use React Query, and you do not need to put it in Redux.

Context is built into React and needs little code, but when its value changes, all its consumers re-render. Redux Toolkit has a central store with actions and reducers. It needs more code, even though Toolkit made it shorter, and it suits big apps with big teams, because it forces one clear pattern. Zustand is a small library with a hook-based store and very little code, and it suits medium apps with simple global state. Both Redux and Zustand use selectors, so a component re-renders only when its own part of the state changes. The Redux flow goes in one direction, so it is easy to predict. A component dispatches an action. A reducer, which is a pure function, makes the new state from the old state and the action. The store updates, and the components that use that state re-render. With Redux DevTools, you can see every change.

---

### 17. Performance tips

First, keep components small. If one small state changes inside a big component, the whole heavy component re-renders. Small components are easier to read, test and optimize. Second, keep the state close to where it is used, and do not put everything in the top component. Third, use lazy loading, also called code splitting. If the code of all pages is in one big JavaScript file, the first load is slow. With `React.lazy`, the code of a page is downloaded only when the user opens that page, and `Suspense` shows a fallback, like a spinner, while it loads. For very long lists with thousands of rows, use virtualization, with a library like `react-window`, so that only the rows visible on the screen are rendered. Use `useMemo`, `useCallback` and `React.memo` only after you measure. And always deploy the production build, because the development build is slow. In Rendra, the pages are lazy-loaded. One page component grew to around 2,500 lines, and it became hard to understand and change, so now I split big components into small components and custom hooks from the start.

```tsx
const Settings = lazy(() => import("./pages/Settings"));

<Suspense fallback={<Spinner />}>
  <Settings />
</Suspense>
```

---

### 18. StrictMode: why does the effect run twice

`<React.StrictMode>` does extra checks, but only in development. It mounts each component, unmounts it, and mounts it again. So the effect runs, the cleanup runs, and the effect runs again. The component function is also called twice. React does this to find bugs where the cleanup is missing. If something breaks when the effect runs twice, the same bug would show up in production too, for example when a user comes to a page, leaves, and comes back. So do not worry if you see an API call twice in development. In production, it runs only once. The right fix is not to remove StrictMode. The right fix is to write proper cleanup, like aborting the request or closing the socket.

---

### 19. Benefits of TypeScript

TypeScript catches mistakes at compile time, like a wrong prop, a missing field or reading something that is `undefined`. The type of the props works like a contract for the component, like a Java interface. You can also write types for API responses, like a DTO on the backend. You get better autocomplete, and refactoring is safe, because when you rename something, every wrong place shows an error. For a Java developer, TypeScript feels natural, because it has types, interfaces and generics. The frontend of Rendra uses TypeScript with Vite, which is a fast dev server and build tool.

```tsx
type Props = { title: string; count?: number; onSave: (id: number) => void };
const [user, setUser] = useState<User | null>(null);
```

---

### 20. Handling auth in a SPA

After login, the backend gives two tokens. The access token lives for a short time, like 15 minutes, and goes in the `Authorization: Bearer` header of every API call. The refresh token lives for a long time, and it is used to get a new access token. Where do you keep them? If you keep a token in localStorage, any JavaScript on the page can read it, so in an XSS attack the token is stolen. A JavaScript variable in memory is not in any storage, so it is hard to steal, but it is empty after a page refresh. This is fine for the access token. An HttpOnly cookie cannot be read by JavaScript at all, and the browser sends it by itself, which is good for the refresh token. So the best way is to keep the access token in memory, and the refresh token in an HttpOnly, Secure and SameSite cookie. When the page refreshes, the memory is empty. So when the app starts, it calls the refresh API, the cookie goes automatically, and the app gets a new access token. If an API returns 401, the app refreshes the token and sends the original request again.

There is one more thing, called single-flight refresh. Say five API calls get a 401 at the same time. You should not send five refresh calls. The first call starts the refresh, and the others wait for the same promise. On logout, clear the memory, and the backend should cancel the refresh token and remove the cookie. In Rendra, the access token lives only in memory, and the refresh is single-flight.

```ts
let refreshing: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
  if (!refreshing) {
    refreshing = fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
      .then(res => {
        if (!res.ok) throw new Error("Session expired");
        return res.json();
      })
      .then(body => body.accessToken)
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}
```

---

### 21. Real-time updates with a WebSocket hook

Polling means calling the API every few seconds, even when nothing has changed. This puts useless load on the server. A WebSocket keeps one connection open, and the server pushes an update only when something changes. In React, put the WebSocket in a custom hook. Connect inside `useEffect`, and close the socket in the cleanup. Otherwise every mount would create a new connection. If the connection drops, reconnect with exponential backoff. This means the delay grows, like 1 second, 2 seconds, 4 seconds, up to a maximum of 30 seconds, and when the connection works again, the delay goes back to 1 second. Why? If the server is down and thousands of clients retry every second, the server gets flooded when it comes back. Backoff spreads the retries out, so the server has time to recover.

Also send a ping every 25 seconds or so. Proxies and load balancers often close idle connections, and the ping keeps the connection alive. On unmount, clear the timers, close the socket, and set a flag so that it does not reconnect. It is also a good idea to keep the message handler in a ref. Then, if the parent gives a new function, the socket does not reconnect. My `useRealtime` hook in Rendra does exactly this, with backoff from 1 to 30 seconds and a ping every 25 seconds. In PLMS, I replaced API polling with a WebSocket on the dashboards of the central React UI, and the backend load went down by around 30%.

---

### Quick revision

- React is a UI library with components, it is declarative, and it uses a virtual DOM
- Props come from the parent and are read-only, state is the component's own data
- Never change state directly, and use `setX(prev => ...)` when it depends on the old value
- useEffect: no array runs every render, `[]` runs on mount, and cleanup runs on unmount
- A component re-renders when its state, its parent or its context changes
- A key must be a stable unique id, not the index
- Controlled input keeps the value in state, uncontrolled keeps it in the DOM
- Context fixes prop drilling, but all consumers re-render when it changes
- useMemo caches a value, useCallback caches a function, React.memo skips a re-render, and use them only after measuring
- fetch does not throw an error on 4xx or 5xx, so check `res.ok`
- React Query is for server state, and React.lazy with Suspense gives code splitting
- Keep the access token in memory and the refresh token in an HttpOnly cookie

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is React, and why do we use it?**
React is a JavaScript library for building user interfaces. We build the UI from small, reusable components. It's only the view layer. For routing and API calls, we add other libraries.

I describe what the UI should look like for a given state. React then updates the DOM efficiently, using the virtual DOM. I don't change the DOM by hand.

In my work on PLMS, the central UI is in React, and I built many dashboards in it.

**If they ask more:** React is good for a single page application. The page loads once, and React changes only the parts that need to change. The data comes from the backend as JSON.

**⭐ Q2. What is the difference between functional and class components?**
Class components use lifecycle methods like `componentDidMount` to handle state and side effects. Functional components are plain functions that return JSX.

Since React 16.8, functional components can use hooks, like `useState` and `useEffect`. Hooks do the same work as the lifecycle methods.

Today, functional components are the standard. The code is shorter, and the logic is easy to reuse with custom hooks.

**If they ask more:** In a class, one lifecycle method often mixes different logic. With hooks, I can put related logic together in one effect or one custom hook.

**⭐ Q3. What is the difference between props and state?**
Props come from the parent, and they are read-only for the child. State is the component's own data. It changes only through its setter function.

It's like Java. Props are like method parameters. State is like the private fields of an object. When either of them changes, the component re-renders.

If a child needs to change the parent's data, the parent passes a callback function as a prop. The child calls it.

**If they ask more:** If two siblings need the same data, I lift the state up to their common parent. Then there's only one source of truth.

**Q4. Why doesn't state update immediately after calling setState?**
React doesn't change the value in the current render. It schedules a re-render, and the new value comes in the next render. React also batches many updates into one render.

So if the new value depends on the old one, I use the functional form.

```tsx
setCount(c => c + 1);
```

**Q5. Why shouldn't we mutate state directly?**
React checks if the reference has changed. If I change an object or array directly, the reference stays the same. So React may think nothing changed, and it may not re-render.

So I always create a new object or array. For example, `setUser({ ...user, name: "x" })` or `setList([...list, item])`.

**⭐ Q6. What is useEffect? Explain the dependency array.**
useEffect runs side effects after the render. For example, API calls, timers or subscriptions.

The dependency array decides when it runs. With no array, it runs after every render. With an empty array, it runs only once, when the component mounts. With values in the array, it runs on mount and whenever one of those values changes.

```tsx
useEffect(() => {
  loadStats(plantId);
}, [plantId]);
```

**If they ask more:** Every prop or state that I use inside the effect should be in the array. Otherwise the effect can see an old value. The ESLint rule `exhaustive-deps` helps with this. Also, I don't use an effect for a value that I can just calculate during render.

**⭐ Q7. What is the cleanup function in useEffect?**
It's the function that we return from useEffect. It runs in two cases. First, before the effect runs again. Second, when the component unmounts.

I use it to clear timers, close WebSocket connections and cancel API requests.

```tsx
useEffect(() => {
  const id = setInterval(loadStats, 5000);
  return () => clearInterval(id);
}, []);
```

Without cleanup, we get memory leaks, duplicate listeners and bugs with old data.

**If they ask more:** In development, StrictMode runs the effect, the cleanup and the effect again. This helps to find the missing cleanup.

**⭐ Q8. When does a component re-render?**
A component re-renders in three cases. When its own state changes. When its parent re-renders, even if the props are the same. And when a context value that it uses changes.

A re-render means the component function runs again. It doesn't always update the real DOM. React updates the DOM only where the output has actually changed. So most re-renders are cheap.

It becomes a problem only when a heavy component re-renders again and again.

**If they ask more:** In that case, I first measure with the React Profiler. Then I can split the component, or use React.memo.

**⭐ Q9. What is the virtual DOM, and how does reconciliation work?**
The virtual DOM is a lightweight copy of the UI. It's a tree of JavaScript objects. Changing the real DOM is slow, because the browser has to do layout and paint again.

When state changes, React creates a new virtual tree. It compares it with the old tree. This is called diffing. Then it updates only the changed parts in the real DOM. This whole process is called reconciliation.

So we get fast updates, and we don't touch the DOM by hand.

**If they ask more:** If the element type changes, like `div` to `span`, React removes the old part and creates a new one. The state inside is reset. For lists, React uses the key to know which item is which.

**⭐ Q10. Why do we need keys in lists, and why not use the index?**
Keys help React know which item is which between renders. So it updates the right item, and doesn't recreate everything.

```tsx
{vehicles.map(v => <VehicleRow key={v.id} vehicle={v} />)}
```

If I use the index, and the list is sorted, filtered or changed in the middle, the indexes change. Then React can give one item's state to another item. For example, text typed in one row can show up in another row.

So I use a stable, unique ID, like the database ID.

**If they ask more:** The index is fine only when the list never changes.

**⭐ Q11. What is the difference between controlled and uncontrolled components?**
In a controlled component, React state holds the input value. I use `value` and `onChange`. This gives me full control, like validation on every key press.

In an uncontrolled component, the DOM holds the value. I read it with a ref when I need it.

```tsx
<input value={email} onChange={e => setEmail(e.target.value)} />
```

I mostly use controlled inputs. For big forms, I use a library like React Hook Form.

**If they ask more:** React Hook Form uses uncontrolled inputs inside, so it re-renders less and it's fast. And on submit, I call `e.preventDefault()`, so the browser doesn't reload the page.

**Q12. What is prop drilling, and how do you avoid it?**
Prop drilling means passing props through many levels of components that don't need them, just to reach a deep child. It makes the code hard to change. I avoid it with the Context API, or a state library like Zustand.

**If they ask more:** A related idea is lifting state up. When two siblings need the same data, I move the state to their common parent.

**⭐ Q13. What is the Context API? When should you not use it?**
Context lets a parent provide data that any child can read directly with `useContext`. We don't need to pass props through every level.

```tsx
<AuthContext.Provider value={user}>
  <App />
</AuthContext.Provider>
```

It's good for data that changes rarely and is needed in many places, like the theme, the language or the logged-in user.

But when the context value changes, every component that uses it re-renders. So I don't put data that changes very often in context.

**If they ask more:** If I have a big context, I split it into smaller contexts. For shared state that changes often, I use Zustand or Redux Toolkit.

**Q14. What is useRef, and how is it different from useState?**
useRef gives me a box, `ref.current`, that keeps a value between renders. But changing it doesn't cause a re-render.

I use it to access DOM elements, like focusing an input. I also use it to store things like a timer ID or a WebSocket object. useState causes a re-render, so I use it for data that is shown on the screen.

**⭐ Q15. What is the difference between useMemo and useCallback?**
useMemo caches the result of a calculation. For example, `useMemo(() => sum(rows), [rows])`. It calculates again only when `rows` changes.

useCallback caches a function. It gives me the same function reference between renders, until the dependencies change. Normally, a new function is created on every render.

They are useful together with React.memo. If I pass a function to a memoized child, I wrap it in useCallback. Otherwise the child gets a new function every time, and memo is useless.

**If they ask more:** I don't use them everywhere. They have their own cost. I use them only when there's a real performance problem, and I check with the Profiler first.

**Q16. What is React.memo? Should we memoize everything?**
React.memo skips re-rendering a component if its props haven't changed. React compares the props in a shallow way.

But we shouldn't memoize everything. Memoization has its own cost and makes the code more complex. I first measure with the React Profiler. Then I use it only where there's a real performance problem.

**⭐ Q17. What is a custom hook?**
It's a function whose name starts with `use`, and it uses other hooks inside. It lets us reuse logic in many components. For example, API calls, debouncing or a WebSocket connection.

```tsx
function useDebounce<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
```

It reuses logic, not state. Each component that calls it gets its own separate state. In my project Rendra, I wrote a `useRealtime` hook for the WebSocket connection.

**If they ask more:** With custom hooks, the component only shows the UI, and the logic stays in the hook. This keeps the code clean.

**Q18. What are the rules of hooks?**
There are two rules. First, call hooks only at the top level. Not inside loops, conditions or nested functions. React tracks hooks by their call order, so the order must be the same on every render.

Second, call hooks only inside function components or custom hooks.

**Q19. How does routing work in React?**
I use React Router. It shows a component based on the URL, without reloading the page. I use `Link` for navigation, `useNavigate` to navigate from code, and `useParams` to read values like an ID from the URL.

For protected pages, I redirect to login if the user isn't logged in. But that's only for the user's convenience. The real security is always on the backend, where every API checks the token.

**⭐ Q20. How do you call an API in React?**
I always handle three states: loading, error and data.

With plain fetch, I call the API inside useEffect. I set the data or the error when the response comes, and I turn off loading in both cases. In the cleanup, I cancel the request with an AbortController. This way, an old late response doesn't overwrite the new data.

But in real projects, I prefer React Query. It handles loading, errors, caching and retries for me.

**If they ask more:** With fetch, I have to check `res.ok`, because fetch doesn't throw an error for 4xx or 5xx. In Rendra, I use React Query for the API calls.

**Q21. What is the difference between fetch and axios?**
fetch is built into the browser. It doesn't throw an error for 4xx or 5xx responses, so I have to check `res.ok`. I also have to call `res.json()` myself.

axios is a library. It parses JSON automatically and throws on error responses. It also has interceptors, which are useful for adding the token to every request.

**⭐ Q22. Why do you use React Query?**
React Query manages server data for me. Without it, I have to write loading, error and data handling in every component. That's boring and easy to get wrong.

React Query gives these states built in. It caches the data and removes duplicate requests. It retries failed calls and refreshes data in the background.

After a save, I just call `invalidateQueries`, and the list refreshes by itself. In Rendra, I use React Query for API calls.

**If they ask more:** Server state is the backend's data. Client state is the UI's data, like an open modal. I use React Query for the first, and useState or Zustand for the second.

**⭐ Q23. When would you use Context, Redux or Zustand?**
I start with local state. If siblings need the same data, I lift it up to the parent.

For data that's needed in many places but changes rarely, like the logged-in user, I use Context. For a big shared state that changes often, I use Zustand for simple cases. I use Redux Toolkit for big apps with big teams.

Server data goes in React Query, not in Redux.

**If they ask more:** Context re-renders all its consumers when the value changes. Redux and Zustand use selectors, so a component re-renders only when its own part changes.

**⭐ Q24. How do you improve the performance of a React app?**
First, I keep components small and keep state close to where it's used. Then one small state change doesn't re-render a big component.

I lazy load pages with React.lazy and Suspense, so the first load is faster. For very long lists, I use virtualization, so only the visible rows are rendered.

I use useMemo, useCallback and React.memo only after measuring with the Profiler. And I always deploy the production build.

**If they ask more:** In my project Rendra, the pages are lazy-loaded. One page grew to around 2,500 lines, and that taught me to split big components early.

**Q25. What is lazy loading in React?**
Lazy loading means a page's code is downloaded only when the user opens that page, not at the start. We use `React.lazy` with a dynamic import. We wrap it in `Suspense` with a fallback, like a spinner.

```tsx
const Settings = lazy(() => import("./pages/Settings"));
```

This makes the first load faster. My project Rendra uses lazy-loaded pages.

**Q26. Why does my useEffect run twice in development?**
Because of StrictMode. In development, React mounts the component, unmounts it, and mounts it again. It does this to find bugs where the cleanup is missing. It doesn't happen in production.

The right fix is to write proper cleanup, like aborting the request or closing the socket. Removing StrictMode is not the fix.

**Q27. What are the benefits of TypeScript in React?**
It catches errors at compile time, like a wrong prop or a missing field. The props type works like a contract for the component. It also gives better autocomplete and makes refactoring safe.

As a Java developer, I find it very natural, because it has types, interfaces and generics. My project Rendra uses TypeScript with Vite.

**⭐ Q28. Where do you store the JWT in a React app?**
I keep the access token only in memory, in a JavaScript variable. I don't use localStorage. If there's an XSS attack, any script on the page can read localStorage and steal the token.

The refresh token goes in an HttpOnly cookie. So JavaScript can't read it at all. The cookie should also be Secure and SameSite.

When the page reloads, the memory is empty. So the app calls the refresh API at the start, and the cookie goes automatically. It gets a new access token.

**If they ask more:** In Rendra, the access token lives only in memory. On logout, I clear the memory, and the backend cancels the refresh token.

**Q29. What is a single-flight refresh?**
When the access token expires, many API calls can get a 401 at the same time. Instead of sending many refresh calls, only the first call starts the refresh. The others wait for the same promise. Then all of them retry with the new token.

I did this in my project Rendra.

**If they ask more:** In code, I keep the refresh promise in a variable. If the variable is already set, I return it. When the refresh finishes, I set it back to null.

**⭐ Q30. How do you handle real-time updates in React?**
I use a WebSocket inside a custom hook. The hook connects in useEffect, and it closes the socket in the cleanup. Otherwise, every mount would create a new connection.

If the connection drops, it reconnects with exponential backoff. The delay goes from 1 second up to 30 seconds. When it connects again, the delay goes back to 1 second. It also sends a ping every 25 seconds to keep the connection alive.

In Rendra, this is my `useRealtime` hook.

**If they ask more:** I keep the message handler in a ref. So if the parent gives a new function, the socket doesn't reconnect. On unmount, I clear the timers and set a flag, so it doesn't reconnect.

**Q31. Why exponential backoff, and why the ping?**
If the server goes down and every client retries every second, the server gets flooded when it comes back. Backoff spreads out the retries. So the server has time to recover.

The ping keeps the connection active, because proxies and load balancers often close idle connections.

**⭐ Q32. Why did you replace polling with WebSockets?**
In PLMS, our dashboards called the API every few seconds, even when nothing had changed. That's useless load on the backend.

With WebSockets, one connection stays open. The server pushes an update only when something changes. So the dashboards update in real time.

This reduced the backend load by around 30%.

**If they ask more:** A WebSocket needs reconnect and cleanup logic on the frontend. I built this in my `useRealtime` hook in Rendra.

**Q33. Tell me about a mistake you learned from in React.**
In my project Rendra, one page component grew to around 2,500 lines. It became hard to read, change and test.
I learned to split big components early. Now I move logic into custom hooks, and the UI into smaller components, so each part has one job.
