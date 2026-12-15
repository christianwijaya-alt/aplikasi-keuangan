import { useEffect, useState } from "react";
import { validateOwnerAccess } from "../services/bookkeepingService";

export function useOwnerAccess() {
  const requestedAccessId =
    new URLSearchParams(window.location.search).get("id") || "";
  const hasValidRequestedId = /^\d{32}$/.test(requestedAccessId);
  const [accessResult, setAccessResult] = useState(null);
  const accessResultMatchesUrl = accessResult?.id === requestedAccessId;
  const accessChecking = hasValidRequestedId && !accessResultMatchesUrl;
  const accessError = accessResultMatchesUrl ? accessResult.error : "";
  const canEdit = accessResultMatchesUrl && accessResult.allowed;

  useEffect(() => {
    let active = true;

    if (!hasValidRequestedId) return undefined;

    validateOwnerAccess(requestedAccessId)
      .then((allowed) => {
        if (!active) return;
        setAccessResult({
          id: requestedAccessId,
          allowed,
          error: "",
        });
      })
      .catch((error) => {
        if (!active) return;
        setAccessResult({
          id: requestedAccessId,
          allowed: false,
          error: `Gagal memeriksa akses: ${error.message || "Terjadi kesalahan."}`,
        });
      });

    return () => {
      active = false;
    };
  }, [hasValidRequestedId, requestedAccessId]);

  return {
    requestedAccessId,
    hasValidRequestedId,
    accessChecking,
    accessError,
    canEdit,
  };
}
