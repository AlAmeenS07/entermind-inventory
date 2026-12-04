/**
 * Notice
 *
 * The inline result of the last action ("Keyboard was added."), announced to screen readers.
 */

export type NoticeTone = 'success' | 'error';

export type NoticeMessage = {
  tone: NoticeTone;
  text: string;
};

type NoticeProps = {
  notice: NoticeMessage | null;
};

const TONE_CLASSES: Record<NoticeTone, string> = {
  success: 'border-sage text-ink',
  error: 'border-danger text-danger',
};

export function Notice({ notice }: NoticeProps): React.JSX.Element {
  return (
    <div aria-live="polite">
      {notice && (
        <p className={`${TONE_CLASSES[notice.tone]} bg-surface border-l-4 px-3 py-2 font-semibold`}>
          {notice.text}
        </p>
      )}
    </div>
  );
}
