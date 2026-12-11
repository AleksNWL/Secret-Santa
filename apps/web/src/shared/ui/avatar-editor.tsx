import { useId, useRef, useState } from 'react';
import { initialsFromName, resolveAvatarUrl } from '@/shared/lib/avatar';

type AvatarEditorProps = {
  displayName: string;
  avatarUrl: string | null | undefined;
  busy?: boolean;
  onUpload: (file: File) => void | Promise<void>;
  onRemove?: () => void | Promise<void>;
};

export function AvatarEditor({
  displayName,
  avatarUrl,
  busy = false,
  onUpload,
  onRemove,
}: AvatarEditorProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const src = resolveAvatarUrl(avatarUrl);
  const initials = initialsFromName(displayName || 'Участник');

  const pick = () => {
    setLocalError(null);
    inputRef.current?.click();
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      setLocalError('Нужен JPEG, PNG или WebP');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLocalError('Максимум 2 МБ');
      return;
    }
    setLocalError(null);
    await onUpload(file);
  };

  return (
    <div className="avatar-editor">
      <div className="avatar-editor-frame" aria-hidden={!src}>
        {src ? (
          <img className="avatar-editor-img" src={src} alt="" />
        ) : (
          <span className="avatar-editor-fallback">{initials}</span>
        )}
        <button
          type="button"
          className="avatar-editor-camera"
          onClick={pick}
          disabled={busy}
          aria-label="Выбрать фото"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
            <path
              fill="currentColor"
              d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z"
            />
          </svg>
        </button>
      </div>

      <div className="avatar-editor-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={pick}
          disabled={busy}
        >
          {src ? 'Сменить фото' : 'Добавить фото'}
        </button>
        {src && onRemove ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => void onRemove()}
            disabled={busy}
          >
            Убрать
          </button>
        ) : null}
      </div>

      <input
        id={inputId}
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          void onFile(file);
        }}
      />

      <p className="muted avatar-editor-hint">JPEG, PNG или WebP · до 2 МБ</p>
      {localError ? <p className="field-error">{localError}</p> : null}
    </div>
  );
}
