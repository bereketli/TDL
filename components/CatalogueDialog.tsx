import { useSubmission } from './useSubmission';
import type { RefObject } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { Copy, Language } from '@/lib/content';

const copy = {
  en: {
    title: 'A quick ', accent: 'hello', end: ' before you download.',
    intro: 'Complete the form to download the TDL catalogue.',
    phone: 'Phone', role: 'You are a…', download: 'Download PDF',
    roles: ['Architect', 'Designer', 'Client', 'Design enthusiast'],
  },
  am: {
    title: 'ከማውረድዎ በፊት ', accent: 'እንተዋወቅ', end: '።',
    intro: 'የTDL ካታሎግን ለማውረድ ቅጹን ይሙሉ።',
    phone: 'ስልክ', role: 'ሙያዎ', download: 'PDF ያውርዱ',
    roles: ['አርክቴክት', 'ዲዛይነር', 'ደንበኛ', 'የዲዛይን አድናቂ'],
  },
  om: {
    title: 'Osoo hin buufatin ', accent: 'wal haa barru', end: '.',
    intro: 'Kaataaloogii TDL buufachuuf unka kana guutaa.',
    phone: 'Bilbila', role: 'Ati eenyu?', download: 'PDF buufadhu',
    roles: ['Arkiteektii', 'Dizaayinara', 'Maamila', 'Jaallataa dizaayinii'],
  },
};

export function CatalogueDialog({ dialogRef, url, t, language }: {
  dialogRef: RefObject<HTMLDialogElement | null>; url: string; t: Copy; language: Language;
}) {
  const { submit, status, reset } = useSubmission('catalogue');
  const text = copy[language];
  return <dialog ref={dialogRef} className="catalogue-dialog" aria-labelledby="catalogue-title"
    onClose={event => { event.currentTarget.querySelector('form')?.reset(); reset(); }}
    onCancel={event => { if (status === 'sending') event.preventDefault(); }}
    onClick={event => { if (status !== 'sending' && event.target === event.currentTarget) event.currentTarget.close(); }}>
    <form method="dialog" onSubmit={async event => {
      event.preventDefault();
      if (status === 'partial') return;
      const outcome = await submit(event.currentTarget);
      if (!outcome) return;
      const link = document.createElement('a');
      link.href = url;
      link.download = 'TDL-Catalogue.pdf';
      link.click();
      if (outcome === 'sent') dialogRef.current?.close();
    }}>
      <span className="eyebrow">– {t.catalogue}</span>
      <h2 id="catalogue-title">{text.title}<em>{text.accent}</em>{text.end}</h2>
      <p>{text.intro}</p>
      <label className="eyebrow">{t.name}<input disabled={status === 'sending'} name="name" maxLength={150} autoComplete="name" required pattern=".*\S.*" /></label>
      <label className="eyebrow">{t.email}<input disabled={status === 'sending'} name="email" maxLength={254} type="email" autoComplete="email" required /></label>
      <label className="eyebrow">{text.phone}<input disabled={status === 'sending'} name="phone" maxLength={40} type="tel" autoComplete="tel" required
        pattern="(?:[+ .\(\)\-]*[0-9]){7,15}[ .\(\)\-]*" /></label>
      <fieldset>
        <legend className="eyebrow">{text.role}</legend>
        {text.roles.map((role, index) => <label key={role}><input disabled={status === 'sending'} type="radio" name="role" value={copy.en.roles[index]} required />{role}</label>)}
      </fieldset>
      <button className="button" type="submit" disabled={status === 'sending' || status === 'partial'}>{status === 'sending' ? t.sending : text.download}<ArrowRight size={16} /></button>
      <small role="status">{status === 'partial' || status === 'error' || status === 'invalid' ? t[status] : t.catalogueNote}</small>
      <button disabled={status === 'sending'} className="modal-close icon" type="button" aria-label={t.close} onClick={() => dialogRef.current?.close()}><X size={19} /></button>
    </form>
  </dialog>;
}
