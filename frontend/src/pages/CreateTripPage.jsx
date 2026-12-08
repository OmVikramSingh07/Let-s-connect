import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { SEASON_OPTIONS } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { resizePlacePhotoFile } from '../lib/image.js';

const PHOTO_PRESETS = [
  {
    label: 'Spiti mountains',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/1000_Year_loop.jpg/1280px-1000_Year_loop.jpg',
  },
  {
    label: 'Goa coastline',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Palolem_Beach%2C_South_Goa.jpg/1280px-Palolem_Beach%2C_South_Goa.jpg',
  },
  {
    label: 'Munnar hills',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/1280px-Munnar_Overview.jpg',
  },
  {
    label: 'Udaipur lakes',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Udaipur_Lake_India.JPG/1280px-Udaipur_Lake_India.JPG',
  },
];

export default function CreateTripPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    destination: '',
    summary: '',
    description: '',
    category: 'Backpacking',
    season: '3-season',
    startDate: '',
    endDate: '',
    budgetEstimate: '8000',
    maxCompanions: '4',
    coverImage: PHOTO_PRESETS[0].url,
    tagsText: '',
  });
  const [itinerary, setItinerary] = useState([
    { day: 1, title: 'Arrival & meet-up', details: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [previewBroken, setPreviewBroken] = useState(false);
  const [resolvingPhoto, setResolvingPhoto] = useState(false);
  const photoInputRef = useRef(null);
  const attemptedResolveRef = useRef(new Set());

  if (!user) {
    return (
      <main id="main-content" className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-100">
          Sign in to post an itinerary
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
          Create a free traveler profile to publish your route and review incoming requests.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login"
            className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Create account
          </Link>
        </div>
      </main>
    );
  }

  const updateItinerary = (index, field, value) => {
    setItinerary((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const addDay = () => {
    setItinerary((prev) => [...prev, { day: prev.length + 1, title: '', details: '' }]);
  };

  const removeDay = (index) => {
    setItinerary((prev) =>
      prev.filter((_, idx) => idx !== index).map((item, idx) => ({ ...item, day: idx + 1 }))
    );
  };

  const handlePlacePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    setPreviewBroken(false);
    try {
      const dataUrl = await resizePlacePhotoFile(file);
      setForm((prev) => ({ ...prev, coverImage: dataUrl }));
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handlePreviewError = async () => {
    const currentUrl = (form.coverImage || '').trim();
    if (
      /^https?:\/\//i.test(currentUrl) &&
      !attemptedResolveRef.current.has(currentUrl)
    ) {
      attemptedResolveRef.current.add(currentUrl);
      setResolvingPhoto(true);
      setPhotoError('');
      try {
        const data = await apiRequest(
          `/trips/resolve-image?url=${encodeURIComponent(currentUrl)}`
        );
        if (data?.imageUrl) {
          attemptedResolveRef.current.add(data.imageUrl);
          setPreviewBroken(false);
          setForm((prev) => ({ ...prev, coverImage: data.imageUrl }));
          return;
        }
      } catch {
        // Fall through to broken preview guidance
      } finally {
        setResolvingPhoto(false);
      }
    }
    setPreviewBroken(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const cleanItinerary = itinerary.filter((item) => item.title.trim());
      const tags = form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const data = await apiRequest('/trips', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          budgetEstimate: Number(form.budgetEstimate),
          maxCompanions: Number(form.maxCompanions),
          itinerary: cleanItinerary,
          tags,
        }),
      });

      navigate(`/trips/${data.trip._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-md border-gray-300 text-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500';
  const labelClass = 'block text-xs font-medium text-gray-700 dark:text-zinc-300';

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1 text-xs text-gray-500 dark:text-zinc-400">
          <li>
            <Link to="/" className="hover:text-gray-800 dark:hover:text-zinc-200">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-gray-800 dark:text-zinc-200">
            Plan a trip
          </li>
        </ol>
      </nav>

      <h1 className="mt-4 text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-zinc-100">
        Publish a trip itinerary
      </h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
        Share your dates, rough cost split, and travel pace so compatible travelers can ask to join.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="title" className={labelClass}>
              Trip title
            </label>
            <input
              id="title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Spiti Valley Loop & Homestays"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="destination" className={labelClass}>
              Destination
            </label>
            <input
              id="destination"
              type="text"
              required
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              placeholder="e.g. Kaza, Himachal Pradesh"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="summary" className={labelClass}>
            One-line summary
          </label>
          <input
            id="summary"
            type="text"
            required
            maxLength={240}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            placeholder="Shared SUV road loop with family homestays and early starts."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Details &amp; expectations
          </label>
          <textarea
            id="description"
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe what costs are shared, accommodation style, and what kind of pace you enjoy..."
            className={inputClass}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className={labelClass}>
              Travel style
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option value="Backpacking">Backpacking</option>
              <option value="Road trip">Road trip</option>
              <option value="Cultural">Cultural</option>
              <option value="Trekking">Trekking</option>
            </select>
          </div>

          <div>
            <label htmlFor="season" className={labelClass}>
              Best season
            </label>
            <select
              id="season"
              value={form.season}
              onChange={(e) => setForm({ ...form, season: e.target.value })}
              className={inputClass}
            >
              {SEASON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-4">
          <div>
            <label htmlFor="startDate" className={labelClass}>
              Start date
            </label>
            <input
              id="startDate"
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="endDate" className={labelClass}>
              End date
            </label>
            <input
              id="endDate"
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="budgetEstimate" className={labelClass}>
              Est. cost (INR ₹)
            </label>
            <input
              id="budgetEstimate"
              type="number"
              min="0"
              required
              value={form.budgetEstimate}
              onChange={(e) => setForm({ ...form, budgetEstimate: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="maxCompanions" className={labelClass}>
              Max group size
            </label>
            <input
              id="maxCompanions"
              type="number"
              min="2"
              max="20"
              required
              value={form.maxCompanions}
              onChange={(e) => setForm({ ...form, maxCompanions: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <fieldset className="border-t border-gray-200 pt-6 dark:border-zinc-800">
          <legend className={labelClass}>Picture of the place you&apos;re visiting</legend>
          <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
            Upload a photo from your device, paste an image URL, or pick one of the presets below.
          </p>

          <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900">
            {resolvingPhoto ? (
              <div className="flex aspect-[16/9] items-center justify-center px-4 text-center text-xs text-gray-500 dark:text-zinc-400">
                Finding photo from that webpage...
              </div>
            ) : form.coverImage && !previewBroken ? (
              <img
                src={form.coverImage}
                alt="Selected destination preview"
                onError={handlePreviewError}
                className="aspect-[16/9] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/9] items-center justify-center px-6 text-center text-xs text-gray-500 dark:text-zinc-400">
                {previewBroken
                  ? "Could not load an image from that link (webpages often block previews). Right-click an image -> 'Copy image address', or upload a photo from your device."
                  : 'No photo selected yet — upload one or paste an image URL below.'}
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePlacePhotoUpload}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="rounded-md border border-gray-300 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Upload photo from device
            </button>

            {form.coverImage && (
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, coverImage: '' }));
                  setPreviewBroken(false);
                  setPhotoError('');
                }}
                className="rounded-md px-2.5 py-2 text-xs font-medium text-gray-500 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Clear photo
              </button>
            )}
          </div>

          {photoError && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">{photoError}</p>
          )}

          <label htmlFor="coverImage" className="mt-3 block text-xs text-gray-500 dark:text-zinc-400">
            Or paste a photo URL of the place
          </label>
          <input
            id="coverImage"
            type="text"
            inputMode="url"
            value={form.coverImage?.startsWith('data:') ? '' : form.coverImage}
            onChange={(e) => {
              setPreviewBroken(false);
              setPhotoError('');
              setForm({ ...form, coverImage: e.target.value });
            }}
            placeholder="https://example.com/place-photo.jpg"
            className={inputClass}
          />

          <p className="mt-4 text-xs font-medium text-gray-600 dark:text-zinc-400">
            Or choose a quick destination preset:
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PHOTO_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setPreviewBroken(false);
                  setPhotoError('');
                  setForm({ ...form, coverImage: preset.url });
                }}
                className={`overflow-hidden rounded-lg border text-start transition ${
                  form.coverImage === preset.url
                    ? 'border-emerald-700 ring-2 ring-emerald-700'
                    : 'border-gray-200 hover:border-gray-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="aspect-square w-full object-cover"
                />
                <span className="block px-2 py-1.5 text-xs font-medium text-gray-700 dark:text-zinc-300">
                  {preset.label}
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="border-t border-gray-200 pt-6 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <legend className={labelClass}>Day-by-day outline (optional)</legend>
            <button
              type="button"
              onClick={addDay}
              className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              + Add day
            </button>
          </div>
          <div className="mt-3 space-y-3">
            {itinerary.map((item, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 sm:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-gray-600 dark:text-zinc-400">
                    Day {item.day} title
                  </label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateItinerary(idx, 'title', e.target.value)}
                    placeholder="e.g. Basecamp check-in"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-7">
                  <label className="block text-[11px] font-medium text-gray-600 dark:text-zinc-400">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={item.details}
                    onChange={(e) => updateItinerary(idx, 'details', e.target.value)}
                    placeholder="Logistics, transit, or highlights"
                    className={inputClass}
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  {itinerary.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDay(idx)}
                      className="text-xs text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="tags" className={labelClass}>
            Tags (comma separated)
          </label>
          <input
            id="tags"
            type="text"
            value={form.tagsText}
            onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
            placeholder="Himalayas, Shared SUV, Photography"
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-zinc-800">
          <Link
            to="/"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-emerald-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:opacity-50"
          >
            {submitting ? 'Publishing...' : 'Publish trip'}
          </button>
        </div>
      </form>
    </main>
  );
}
