import { AuthGate } from "./components/auth/AuthGate.jsx";
import { DashboardApp } from "./DashboardApp.jsx";
import { useAuthSession } from "./hooks/useAuthSession.js";

export default function App() {
  const auth = useAuthSession();

  return (
    <AuthGate auth={auth}>
      <DashboardApp
        user={auth.user}
        onLogout={auth.logout}
        onDeleteAccount={auth.removeAccount}
      />
    </AuthGate>
  );
}
