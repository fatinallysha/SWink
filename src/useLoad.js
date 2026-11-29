import { useCallback, useEffect, useState } from "react";

// Loads data when a tab opens, with a way to try again. `load` must not change between renders.
export default function useLoad(load) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setError("");
    try {
      setData(await load());
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, error, reload };
}
