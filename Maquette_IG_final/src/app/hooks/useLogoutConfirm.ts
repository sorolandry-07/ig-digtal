import { useState } from "react";
import { useApp } from "../context/AppContext";
import type { NavigateFn } from "../App";

export function useLogoutConfirm(navigate: NavigateFn) {
  const { logout } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestLogout = () => setConfirmOpen(true);
  const cancelLogout = () => setConfirmOpen(false);
  const confirmLogout = () => {
    setConfirmOpen(false);
    logout();
    navigate("login");
  };

  return { confirmOpen, requestLogout, cancelLogout, confirmLogout };
}
