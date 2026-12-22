import { useState } from 'react';

export function useSubmission(kind: 'catalogue' | 'inquiry') {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'partial' | 'invalid' | 'error'>('idle');
  async function submit(form: HTMLFormElement) {
    if (status === 'sending') return false;
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), kind }),
      });
      const result = response.ok && await response.json();
      if (result.ok) {
        const outcome = result.confirmationSent ? 'sent' : 'partial';
        setStatus(outcome);
        return outcome;
      }
      setStatus(response.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus('error');
    }
    return false;
  }
  return { status, submit, reset: () => setStatus('idle') };
}
