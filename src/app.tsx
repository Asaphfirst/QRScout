import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PasscodeBox } from './components/PasscodeBox';
import { UpdateBanner } from './components/UpdateBanner';
import { Sections } from './components/Sections';
import { CommitAndResetSection } from './components/Sections/CommitAndResetSection/CommitAndResetSection';
import { useEffect, useState } from 'react';
import { CoachPage } from './components/coach/CoachPage';
import { ConfigSection } from './components/Sections/ConfigSection';
import { ThemeProvider } from './components/ThemeProvider';
import { useSenderState } from './store/send';
import { useQRScoutState } from './store/store';

import { FloatingFormValue } from './components/FloatingFormValue';

/** The coach page lives at the same address with #coach on the end. */
function useIsCoachPage(): boolean {
  const [isCoach, setIsCoach] = useState(
    () => window.location.hash === '#coach',
  );
  useEffect(() => {
    const onChange = () => setIsCoach(window.location.hash === '#coach');
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return isCoach;
}

export function App() {
  const isCoach = useIsCoachPage();
  const pageTitle = useQRScoutState(state => state.formData.page_title);
  const needPasscode = useSenderState(state => state.needPasscode);
  const alliance = useQRScoutState(
    state => state.fieldValues.find(f => f.code === 'alliance')?.value,
  );

  // Tell the page which alliance is chosen, so the colours follow (index.css).
  useEffect(() => {
    const root = document.documentElement;
    if (alliance === 'Red') root.dataset.alliance = 'red';
    else if (alliance === 'Blue') root.dataset.alliance = 'blue';
    // No alliance yet on the scouting form: black, as a reminder to pick one.
    else if (!isCoach) root.dataset.alliance = 'none';
    else delete root.dataset.alliance;
  }, [alliance, isCoach]);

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
        {isCoach ? (
          <main>
            <CoachPage />
          </main>
        ) : (
          <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <h1 className="font-sans text-6xl font-bold">
              <div className={`font-rhr text-primary`}>{pageTitle}</div>
            </h1>
            <FloatingFormValue />
            <form className="w-full px-4" onSubmit={e => e.preventDefault()}>
              <div className="mx-auto mt-4 grid max-w-md grid-cols-1 gap-4">
                <Sections />
                <CommitAndResetSection />
                <ConfigSection />
              </div>
            </form>
          </main>
        )}
        <Footer />
      </div>
    </ThemeProvider>
  );
}
