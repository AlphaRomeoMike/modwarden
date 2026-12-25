import { useEffect, useRef, useState } from 'preact/hooks';
import { getLocale, t } from '@/lib/i18n';
import { loadTurnstile } from '@/lib/turnstile';

interface TurnstileWidgetProps {
  siteKey: string;
  /** Receives each new token, and an empty string when the last one can no longer be used. */
  onToken: (token: string) => void;
}

/** Tokens work once. Give the component a new `key` after each attempt to get a fresh challenge. */
export default function TurnstileWidget({ siteKey, onToken }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let removeWidget: (() => void) | null = null;
    let unmounted = false;
    const clearToken = () => onToken('');

    clearToken();
    loadTurnstile()
      .then((turnstile) => {
        if (unmounted || !containerRef.current) return;
        const container = containerRef.current;
        const widgetId = turnstile.render(container, {
          sitekey: siteKey,
          action: 'register',
          size: container.clientWidth < 300 ? 'compact' : 'flexible', // The flexible size is at least 300px wide.
          theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
          language: getLocale(),
          'response-field': false,
          callback: (token: string) => {
            setFailed(false);
            onToken(token);
          },
          'expired-callback': clearToken,
          'timeout-callback': clearToken,
          'error-callback': () => {
            clearToken();
            setFailed(true);
          },
          'unsupported-callback': () => setFailed(true),
        });
        if (widgetId) removeWidget = () => turnstile.remove(widgetId);
      })
      .catch(() => {
        if (!unmounted) setFailed(true);
      });

    return () => {
      unmounted = true;
      removeWidget?.();
      clearToken();
    };
  }, [siteKey]);

  return (
    <div className="field">
      <div ref={containerRef} className="turnstile-widget" />
      {failed ? <div className="field-help" role="alert">{t('txt_server_error_turnstile')}</div> : null}
    </div>
  );
}
