import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

export function useFetch(path, opts) {
  const [state, setState] = useState({ data: null, loading: !!path, error: null });
  const [tick, setTick] = useState(0);
  const token = opts?.token;
  useEffect(() => {
    if (!path) return;
    let on = true;
    setState((s) => ({ ...s, loading: true }));
    api(path, { token })
      .then((data) => on && setState({ data, loading: false, error: null }))
      .catch((e) => on && setState({ data: null, loading: false, error: e.message }));
    return () => { on = false; };
  }, [path, token, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

export function useWishlist() {
  const [ids, setIds] = useState(() => { try { return JSON.parse(localStorage.getItem("wishlist") || "[]"); } catch { return []; } });
  const toggle = (id) => setIds((cur) => {
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem("wishlist", JSON.stringify(next)); } catch { /* ignore */ }
    return next;
  });
  return { ids, toggle };
}
