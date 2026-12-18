'use client';
import dimensions from '@/data/image-dimensions.json';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { projectPhotoLabels, type Copy, type Language } from '@/lib/content';
import { Media } from './Media';
export type ModalState =
  | { kind: 'project'; projectId?: string; title: string; photos: string[]; index: number }
  | { kind: 'inquiry'; text: string }
  | null;

const viewerSizes = '(max-width: 720px) 96vw, min(96vw, 1320px)';

const photoMotion = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 36, scale: 1.025 }),
  visible: { opacity: 1, x: 0, scale: 1 },
  leave: (direction: number) => ({ opacity: 0, x: -direction * 28, scale: .99 }),
};

function ViewerPhoto({ src, alt, reduceMotion, direction }: {
  src: string; alt: string; reduceMotion: boolean; direction: number;
}) {
  const [displayed, setDisplayed] = useState({ src, alt });
  return <>
    {src !== displayed.src && <Media key={src} src={src} alt="" className="photo-viewer-loader"
      loading="eager" sizes={viewerSizes} quality={90}
      onLoad={event => { if (event.currentTarget.isConnected) setDisplayed({ src, alt }); }}
      onError={event => { if (event.currentTarget.isConnected) setDisplayed({ src, alt }); }} />}
    <AnimatePresence initial={false} custom={direction}>
      <motion.div key={displayed.src} className="photo-viewer-frame"
        variants={photoMotion} custom={direction}
        initial={reduceMotion ? false : 'enter'} animate="visible" exit="leave"
        transition={{ duration: reduceMotion ? 0 : .58, ease: [.22, .8, .26, 1] }}>
        <Media className="modal-image" src={displayed.src} alt={displayed.alt} sizes={viewerSizes} loading="eager" quality={90} />
      </motion.div>
    </AnimatePresence>
  </>;
}

export function ViewerDialog({ t, language, modal, projects, onSelectProject, onClose, onNavigate }: {
  t: Copy; language: Language; modal: ModalState; onClose: () => void; onNavigate: (direction: number) => void;
  projects: { id: string; title: string }[];
  onSelectProject: (id: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);
  const [closing, setClosing] = useState(false);
  const reduceMotion = useReducedMotion();
  const closeTimer = useRef<number | undefined>(undefined);
  const [direction, setDirection] = useState(1);
  function navigate(step: number) {
    setDirection(step);
    onNavigate(step);
  }
  const isOpen = modal !== null;
  const labels = projectPhotoLabels[language];
  const view = modal?.kind === 'project' ? {
    projectId: modal.projectId,
    src: modal.photos[modal.index], title: modal.title, count: modal.photos.length,
    alt: `${modal.title}: ${labels.photo} ${modal.index + 1}`,
    caption: `${labels.photo} ${modal.index + 1} / ${modal.photos.length}`,
    previous: labels.previous, next: labels.next,
  } : null;

  const size = view && dimensions[view.src as keyof typeof dimensions];

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function closeViewer() {
    if (closing) return;
    if (reduceMotion) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      onClose();
      setClosing(false);
    }, 200);
  }
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    const focused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = previousOverflow; focused?.focus(); };
  }, [isOpen]);
  return <dialog ref={dialogRef} className={view ? 'photo-viewer' : undefined} data-closing={closing || undefined}
    style={view ? { '--photo-ratio': size ? size.width / size.height : 16 / 10 } as CSSProperties : undefined}
    aria-labelledby="viewer-title"
    onCancel={event => { event.preventDefault(); closeViewer(); }}
    onClick={event => { if (event.target === dialogRef.current) closeViewer(); }}
    onKeyDown={event => {
      if (closing || !view || view.count < 2 || event.target instanceof HTMLSelectElement) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <button className="modal-close icon" type="button" onClick={closeViewer} aria-label={t.close}><X /></button>
    {modal?.kind === 'inquiry' ? <div className="inquiry"><h2 id="viewer-title">{t.ready}</h2><textarea ref={textareaRef} readOnly value={modal.text} rows={8} aria-label={t.ready} />
      <button className="button" onClick={async () => { try { await navigator.clipboard.writeText(modal.text); setCopied(true); } catch { textareaRef.current?.focus(); textareaRef.current?.select(); } }}>{copied && <Check size={18} />}{copied ? t.copied : t.copy}</button>
    </div> : view ? <>
      <div className="photo-viewer-stage">
        <ViewerPhoto direction={direction} src={view.src} alt={view.alt} reduceMotion={Boolean(reduceMotion)} />
        {view.count > 1 && <>
          <button type="button" className="circle photo-viewer-arrow photo-viewer-previous"
            aria-label={view.previous} disabled={closing} onClick={() => navigate(-1)}><ArrowLeft /></button>
          <button type="button" className="circle photo-viewer-arrow photo-viewer-next"
            aria-label={view.next} disabled={closing} onClick={() => navigate(1)}><ArrowRight /></button>
        </>}
      </div>
      <div className="modal-caption">
        <div aria-live="polite"><h3 id="viewer-title">{view.title}</h3><p>{view.caption}</p></div>
        {view.projectId && projects.length > 1 && <select aria-label={t.chooseProject} disabled={closing}
          value={view.projectId} onChange={event => onSelectProject(event.target.value)}>
          {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
        </select>}
      </div>
    </> : null}
  </dialog>;
}
