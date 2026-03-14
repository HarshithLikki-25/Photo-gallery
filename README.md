# Photo Gallery Web App

A responsive photo gallery built with **React + Vite + Tailwind CSS**.  
Fetches photos from the Picsum API, supports real-time search filtering by author, and allows toggling favourites with localStorage persistence.

---

## How to Run

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Folder Structure

```
src/
├── components/
│   └── Gallery.jsx          # Main gallery UI component
├── hooks/
│   └── useFetchPhotos.js    # Custom hook for API fetching
├── reducers/
│   └── favouritesReducer.js # useReducer logic for favourites
├── App.jsx                  # Root component
├── main.jsx                 # Entry point
└── index.css                # Tailwind CSS import
```

---

## Screen Recording — Explanation Script

### 1. App Working Demo

- When the app loads, a **loading spinner** appears while photos are being fetched from `https://picsum.photos/v2/list?limit=30`.
- Once loaded, **30 photo cards** appear in a responsive grid — 4 columns on desktop, 2 on tablet, 1 on mobile.
- Each card displays the **photo**, the **author name**, and a **heart icon** button.
- Typing in the **search bar** filters photos by author name in real-time without making any new API calls.
- Clicking the **heart icon** toggles a photo as a favourite (heart turns red). Refreshing the page keeps the favourites intact because they are saved in **localStorage**.

---

### 2. useFetchPhotos Hook Explanation

**File:** `src/hooks/useFetchPhotos.js`

This is a custom hook that separates the data-fetching logic from the UI.

**What it does:**
- Uses `useState` to manage three pieces of state: `photos` (the array of fetched photos), `loading` (boolean), and `error` (error message string or null).
- Uses `useEffect` to run the fetch call once when the component mounts (empty dependency array `[]`).
- Inside the effect, an async function calls `fetch()` on the Picsum API.

**What it returns:**
```js
return { photos, loading, error };
```
- `photos` — the array of 30 photo objects from the API.
- `loading` — `true` while the request is in progress, `false` once complete.
- `error` — `null` if successful, or the error message string if the fetch fails.

**What happens if the API fails:**
- If `fetch()` throws (e.g. network error) or the response is not OK (e.g. 500 status), the `catch` block sets the `error` state with the error message.
- The Gallery component then displays `"Error: <message>"` instead of the grid.

**Cleanup:**
- A `cancelled` flag prevents state updates if the component unmounts before the fetch completes, avoiding the "setState on unmounted component" warning.

---

### 3. useReducer and favouritesReducer Explanation

**File:** `src/reducers/favouritesReducer.js`

**What action does the reducer handle:**
- **`TOGGLE_FAVOURITE`** — This is the only action. It receives a photo `id` as `action.payload`.
  - If the `id` is already in the favourites array → it removes it (unfavourite).
  - If the `id` is not in the array → it adds it (favourite).
  - After every toggle, the new array is saved to `localStorage`.

**Initial state:**
```js
export const initialFavourites = JSON.parse(
  localStorage.getItem("favourites") || "[]"
);
```
- On first load, it reads any previously saved favourites from `localStorage`. If none exist, it starts with an empty array `[]`.

**Why useReducer instead of useState:**
- `useReducer` is the better choice here because the state update logic has **conditional branching** — we need to check if the ID already exists, then either add or remove it. This is more than a simple `setState` call.
- It keeps the **state transition logic separate** from the component in its own file (`favouritesReducer.js`), making it easier to test, debug, and maintain.
- As the app grows (e.g. adding `CLEAR_ALL_FAVOURITES` or `ADD_MULTIPLE`), we can add new `case` blocks without touching the component code.
- It also follows the **Redux pattern** of dispatching typed actions, which is the industry standard for managing complex state.

---

### 4. useCallback and useMemo Explanation

**File:** `src/components/Gallery.jsx`

#### useCallback — Search Handler (line 15)
```js
const handleSearchChange = useCallback((e) => {
  setSearch(e.target.value);
}, []);
```
- **What it does:** Wraps the search input's `onChange` handler so that the same function reference is reused across re-renders.
- **What problem it solves:** Without `useCallback`, a new function would be created on every render. If we later wrap the search input in `React.memo`, the new function reference would cause unnecessary re-renders. `useCallback` with an empty dependency array `[]` ensures the function is created only once.
- **What would break if removed:** The app would still work, but the search input would receive a brand-new handler function on every render, which is wasteful and defeats memoization optimizations.

#### useMemo — Filtered Photos (line 19)
```js
const filteredPhotos = useMemo(() => {
  if (!search.trim()) return photos;
  return photos.filter((photo) =>
    photo.author.toLowerCase().includes(search.toLowerCase())
  );
}, [photos, search]);
```
- **What it does:** Memoizes the filtered photo list so it is only recomputed when `photos` or `search` actually change.
- **What problem it solves:** Filtering 30 photos on every single render (even when nothing changed, like toggling a favourite) is unnecessary computation. `useMemo` caches the result and only recalculates when its dependencies change.
- **What would break if removed:** The app would still work, but the `.filter()` operation would run on every render — even when the user clicks a heart button (which doesn't change the search term or photos). With larger datasets, this would cause noticeable performance issues.

---

### 5. One Difficult Part

**Challenge: Persisting favourites across page refreshes with useReducer**

The tricky part was correctly **initializing useReducer from localStorage** and keeping localStorage in sync after every toggle.

**The problem:**
- `useReducer` takes an initial state, but favourites need to survive page refreshes. So the initial state can't just be an empty array `[]` — it must come from `localStorage`.
- Additionally, every time a favourite is toggled, the updated array must be written back to `localStorage` immediately.

**How I solved it:**
1. Exported `initialFavourites` from the reducer file, which reads from `localStorage` on first load:
   ```js
   export const initialFavourites = JSON.parse(
     localStorage.getItem("favourites") || "[]"
   );
   ```
2. Inside the `TOGGLE_FAVOURITE` case, after computing the new state, I call `localStorage.setItem()` before returning the new state — so localStorage is always up-to-date.
3. This way, `useReducer` handles the state logic cleanly while localStorage handles persistence, and they stay perfectly in sync.
