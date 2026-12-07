import { useCallback, useEffect, useRef, useState } from 'react';
import { BundleProvider, useBundle } from './state/BundleContext.jsx';
import Builder from './components/Builder.jsx';
import ReviewPanel from './components/ReviewPanel.jsx';
import CheckoutDialog from './components/CheckoutDialog.jsx';
import Toast from './components/Toast.jsx';

function BundlePage() {
  const { state, save, reset } = useBundle();
  const reviewRef = useRef(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Tell returning shoppers their saved system was restored.
  useEffect(() => {
    if (state.restored) {
      setToast({ message: 'Welcome back! We restored the system you saved.', action: 'Start over' });
    }
    // Runs once on first load; `state.restored` never changes back to true.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = useCallback(() => {
    const ok = save();
    setToast({
      message: ok
        ? 'Your system is saved. It will be here when you come back.'
        : 'Sorry, your browser blocked saving. Please check your privacy settings.',
    });
  }, [save]);

  const dismissToast = useCallback(() => setToast(null), []);
  const startOver = useCallback(() => {
    reset();
    setToast({ message: 'Started over with the recommended system.' });
  }, [reset]);

  const handleFinish = useCallback(() => {
    reviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    reviewRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <main className="page">
        <h1 className="page__title">Let’s get started!</h1>
        <h1 className="visually-hidden">Build your security system</h1>
        <Builder onFinish={handleFinish} />
        <ReviewPanel ref={reviewRef} onCheckout={() => setCheckoutOpen(true)} onSave={handleSave} />
      </main>
      <CheckoutDialog open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <Toast toast={toast} onDismiss={dismissToast} onAction={startOver} />
    </>
  );
}

export default function App() {
  return (
    <BundleProvider>
      <BundlePage />
    </BundleProvider>
  );
}
