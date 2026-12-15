import { useEffect, useState } from "react";
import { fetchBookkeepingData } from "../services/bookkeepingService";

export function useBookkeepingData(monthStart, monthEnd) {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadBookkeeping() {
      setLoading(true);
      setLoadError("");
      setCustomers([]);
      setOrders([]);
      setProductions([]);

      try {
        const data = await fetchBookkeepingData(monthStart, monthEnd);
        if (!active) return;
        setCustomers(data.customers);
        setOrders(data.orders);
        setProductions(data.productions);
      } catch (error) {
        if (active) {
          setLoadError(
            `Gagal memuat data: ${error.message || "Terjadi kesalahan."}`,
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookkeeping();
    return () => {
      active = false;
    };
  }, [monthStart, monthEnd, reloadKey]);

  function reload() {
    setReloadKey((value) => value + 1);
  }

  return {
    customers,
    orders,
    productions,
    loading,
    loadError,
    setLoadError,
    reload,
  };
}
