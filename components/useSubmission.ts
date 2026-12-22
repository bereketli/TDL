import { useState } from 'react';

export function useSubmission(kind: 'catalogue' | 'inquiry') {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'invalid' | 'error'>('idle');
  async function submit(form: HTMLFormElement) {
    if (status === 'sending') return false;
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), kind }),
      });
      if (response.ok && (await response.json()).ok) {
        setStatus('sent');
        return true;
      }
      setStatus(response.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus('error');
    }
    return false;
  }
  return { status, submit, reset: () => setStatus('idle') };
}
