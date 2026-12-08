import { useRef, useState } from 'react';
import { resizeAvatarFile } from '../lib/image.js';

export default function AvatarPicker({ value, name = '', onChange }) {
  const fileInputRef = useRef(null);
  const [urlOpen, setUrlOpen] = useState(false);
  const [error, setError] = useState('');

  const initials = (name || 'T').trim().charAt(0).toUpperCase() || 'T';

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await resizeAvatarFile(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div>
      <span className="block text-xs font-medium text-gray-700 dark:text-zinc-300">
        Profile photo (optional)
      </span>

      <div className="mt-2 flex items-center gap-4">
        {value ? (
          <img
            src={value}
            alt="Profile preview"
            className="size-14 rounded-full border border-gray-200 object-cover bg-gray-100 dark:border-zinc-700 dark:bg-zinc-800"
          />
        ) : (
          <div className="flex size-14 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-base font-semibold text-gray-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            {initials}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {value ? 'Change photo' : 'Upload photo'}
          </button>

          <button
            type="button"
            onClick={() => setUrlOpen((prev) => !prev)}
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            {urlOpen ? 'Hide URL' : 'Use image URL'}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {urlOpen && (
        <div className="mt-2.5">
          <label htmlFor="avatar-url-input" className="sr-only">
            Profile photo URL
          </label>
          <input
            id="avatar-url-input"
            type="url"
            value={value?.startsWith('data:') ? '' : value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/your-photo.jpg"
            className="w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
