// "Deel deze app" on Meer: the address of the app itself with one sentence, through the share sheet or else the clipboard.
// Not counted and not logged: no badge, no XP, no row in In & uit.
import { useState } from 'preact/hooks';
import { buildAppShareMessage } from '@/domain/message';
import { lang, t } from '@/i18n';
import { shareOrCopy } from '@/share-actions';
import { appInfo } from './AppInfo';

export function AppShareButton() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  /** The clipboard refused as well: the text to copy by hand. */
  const [showRaw, setShowRaw] = useState(false);
  const message = buildAppShareMessage({ url: appInfo.inviteUrl, lang: lang.value });

  function share() {
    setBusy(true);
    setStatus('');
    setShowRaw(false);
    // navigator.share runs before the first await inside shareOrCopy: still within the tap.
    void shareOrCopy(message)
      .then((outcome) => {
        if (outcome === 'shared') setStatus(t('send.done'));
        else if (outcome === 'copied') setStatus(t('send.copied'));
        else if (outcome === 'failed') {
          setStatus(t('share.copyError'));
          setShowRaw(true);
        }
      })
      .finally(() => setBusy(false));
  }

  return (
    <div class="share-app">
      <button type="button" class="btn" disabled={busy} onClick={share}>
        {t('more.shareApp')}
      </button>
      {showRaw && <textarea class="input member-card-raw" readOnly rows={4} value={message} aria-label={t('more.shareApp')} onFocus={(e) => (e.currentTarget as HTMLTextAreaElement).select()} />}
      <p class="muted small" role="status">
        {status}
      </p>
    </div>
  );
}
