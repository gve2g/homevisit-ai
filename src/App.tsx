import { useState } from "react";
import { Scale } from "lucide-react";
import type { Provider } from "./types/provider";
import { useRoute } from "./hooks/useRoute";
import { useSavedProviders } from "./hooks/useSavedProviders";
import { SaleBanner } from "./components/SaleBanner";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { DirectoryView } from "./components/DirectoryView";
import { ProviderDetailView } from "./components/ProviderDetailView";
import { CompareModal } from "./components/CompareModal";
import { ClaimModal, ForAgenciesView } from "./components/AgencyForm";
import { AcquireView } from "./components/AcquireView";
import { GuidesView } from "./components/GuidesView";
import { AboutView, LegalView } from "./components/InfoPages";
import { NotFoundView } from "./components/NotFoundView";

export default function App() {
  const { route, navigate } = useRoute();
  const { saved, isSaved, toggleSave, removeSaved, clearSaved } = useSavedProviders();

  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  const handleToggleSave = (provider: Provider) => {
    const res = toggleSave(provider);
    if (res.limitReached) {
      showToast("You can compare up to 4 agencies at once. Remove one to add another.");
    } else if (res.added) {
      showToast(`Added "${provider.name}" to your compare list.`);
    }
  };

  const handleSelectProvider = (provider: Provider) => {
    setSelectedProvider(provider);
    navigate(`/provider/${encodeURIComponent(provider.provider_id)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SaleBanner navigate={navigate} />

      <Header
        route={route}
        navigate={navigate}
        savedCount={saved.length}
        onOpenCompare={() => setCompareOpen(true)}
        onOpenClaimModal={() => setClaimModalOpen(true)}
      />

      <div className="flex-1">
        {route.page === "directory" && (
          <DirectoryView
            country={route.country}
            region={route.region}
            navigate={navigate}
            isSaved={isSaved}
            onToggleSave={handleToggleSave}
            onSelectProvider={handleSelectProvider}
            onOpenClaimModal={() => setClaimModalOpen(true)}
          />
        )}

        {route.page === "provider" && (
          <ProviderDetailView
            providerId={route.providerId}
            initialProvider={selectedProvider}
            navigate={navigate}
            isSaved={isSaved(route.providerId)}
            onToggleSave={handleToggleSave}
          />
        )}

        {route.page === "acquire" && <AcquireView />}

        {route.page === "guides" && <GuidesView navigate={navigate} />}

        {route.page === "for-agencies" && <ForAgenciesView navigate={navigate} />}

        {route.page === "about" && <AboutView navigate={navigate} />}

        {route.page === "legal" && <LegalView />}

        {route.page === "not-found" && <NotFoundView path={route.path} navigate={navigate} />}
      </div>

      <Footer navigate={navigate} />

      {/* Floating Compare Pill when agencies are saved */}
      {saved.length > 0 && !compareOpen && (
        <button
          type="button"
          onClick={() => setCompareOpen(true)}
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-teal-700 text-white px-4 py-3 rounded-full shadow-lg hover:bg-teal-800 transition text-sm font-semibold cursor-pointer"
        >
          <Scale className="w-4 h-4" />
          <span>Compare ({saved.length})</span>
        </button>
      )}

      {/* Subtle Toast */}
      {toastMsg && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg"
        >
          {toastMsg}
        </div>
      )}

      <CompareModal
        open={compareOpen}
        providers={saved}
        onClose={() => setCompareOpen(false)}
        onRemove={removeSaved}
        onClearAll={clearSaved}
        onSelectProvider={handleSelectProvider}
      />

      <ClaimModal
        open={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        navigate={navigate}
      />
    </div>
  );
}
