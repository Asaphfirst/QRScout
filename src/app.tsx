import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PasscodeBox } from './components/PasscodeBox';
import { UpdateBanner } from './components/UpdateBanner';
import { Sections } from './components/Sections';
import { CommitAndResetSection } from './components/Sections/CommitAndResetSection/CommitAndResetSection';
import { ConfigSection } from './components/Sections/ConfigSection';
import { ThemeProvider } from './components/ThemeProvider';
import { useSenderState } from './store/send';
import { useQRScoutState } from './store/store';

import { FloatingFormValue } from './components/FloatingFormValue';

export function App() {
  const pageTitle = useQRScoutState(state => state.formData.page_title);
  const needPasscode = useSenderState(state => state.needPasscode);

  return (
    <ThemeProvider>
      <div className="min-h-screen py-2">
        <Header />
        <UpdateBanner />
        {needPasscode && (
          <div className="mx-4 mb-2">
            <PasscodeBox />
          </div>
        )}
        <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          <h1 className="font-sans text-6xl font-bold">
            <div className={`font-rhr text-primary`}>{pageTitle}</div>
          </h1>
          <FloatingFormValue />
          <form className="w-full px-4" onSubmit={e => e.preventDefault()}>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              <Sections />
              <CommitAndResetSection />
              <ConfigSection />
            </div>
          </form>
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
