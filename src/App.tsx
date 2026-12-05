import React from 'react';
import { AdminView } from './components/AdminView';
import { BuyerView } from './components/BuyerView';
import { CooperativeView } from './components/CooperativeView';
import { FarmerSmartphoneView } from './components/FarmerSmartphoneView';
import { GuidedDemoOverlay } from './components/GuidedDemoOverlay';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { IvrSimulatorView } from './components/IvrSimulatorView';
import { NotificationJournalModal } from './components/NotificationJournalModal';
import { TransporterView } from './components/TransporterView';
import { COPY } from './i18n/translations';
import { AgriLinkProvider, useAgriLink } from './store/AgriLinkContext';

const MainShell: React.FC = () => {
  const { activeRole, setActiveRole, lang } = useAgriLink();
  const t = COPY[lang];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6] text-[#0F1B3D]">
      <Header />

      <main className="flex-1 pb-24">
        {activeRole === 'home' && <HomeView />}
        {activeRole === 'buyer' && <BuyerView />}
        {activeRole === 'farmer_app' && <FarmerSmartphoneView />}
        {activeRole === 'farmer_ivr' && <IvrSimulatorView />}
        {activeRole === 'cooperative' && <CooperativeView />}
        {activeRole === 'transporter' && <TransporterView />}
        {activeRole === 'admin' && <AdminView />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6 text-sm text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>
            AgriLink · {t.regionFocus} · {t.prototypeBanner}
          </span>
          <button
            type="button"
            onClick={() => setActiveRole('admin')}
            className="text-slate-500 hover:text-[#0F1B3D] underline underline-offset-4 cursor-pointer"
          >
            {t.navAdmin}
          </button>
        </div>
      </footer>

      <NotificationJournalModal />
      <GuidedDemoOverlay />
    </div>
  );
};

export default function App() {
  return (
    <AgriLinkProvider>
      <MainShell />
    </AgriLinkProvider>
  );
}
