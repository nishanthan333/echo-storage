import { Component, StrictMode, Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-mono/400.css';
import './styles.css';
import App from './App.jsx';
import { gate, isPhone, safeStorage } from './onboarding/state.js';

// First-time phone visitors see the onboarding journey before the site. Everyone else never downloads it.
const Onboarding = lazy(() => import('./onboarding/Onboarding.jsx'));
const storage = safeStorage();

// If the onboarding chunk fails to load or onboarding throws, show the site instead of a blank page
class OnboardingGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <App /> : this.props.children; }
}

function Root() {
  const [onboarding, setOnboarding] = useState(() => gate({ search: location.search, hash: location.hash, phone: isPhone(), storage }) === 'onboarding');
  if (!onboarding) return <App />;
  return (
    <OnboardingGuard>
      <Suspense fallback={null}>
        <Onboarding storage={storage} onDone={() => { setOnboarding(false); scrollTo(0, 0); }} />
      </Suspense>
    </OnboardingGuard>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><Root /></StrictMode>);
