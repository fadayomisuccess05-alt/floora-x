"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { adminCreateProperty, adminGetUploadUrls, adminFinalizeListing } from "../admin-actions";
import { adminSaveListing, adminGetEditUploadUrls } from "../admin-edit-actions";
import { propertySchema, TRANSACTION_OPTIONS } from "@/lib/properties/schema";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { useLocationSelectors } from "@/lib/places-hooks";
import { compressImage } from "@/lib/verification/image";
import { createClient } from "@/lib/supabase/client";

type Category = { id: string; name: string; group: string; hasRooms: boolean };
type Amenity = { id: string; name: string };
type Photo = { key: string; url: string; file: File; kind: "IMAGE" | "VIDEO"; duration?: number; thumbnail?: string };
type ExistingMedia = { id: string; url: string; kind: "IMAGE" | "VIDEO"; duration?: number; thumbnail?: string };

const input = "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";
const GROUPS: Record<string, string> = { RESIDENTIAL: "Residential", COMMERCIAL: "Commercial", LAND: "Land" };
const FURNISHING = [
  { value: "", label: "Not stated" },
  { value: "UNFURNISHED", label: "Unfurnished" },
  { value: "SEMI_FURNISHED", label: "Semi-furnished" },
  { value: "FURNISHED", label: "Furnished" },
];

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

const int = (s: string) => {
  const t = s.replace(/[^\d]/g, "");
  return t ? parseInt(t, 10) : null;
};
const dec = (s: string) => {
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : null;
};

type FormInitial = {
  title: string;
  description: string;
  categoryId: string;
  transactionType: string;
  state: string;
  lga: string;
  city: string;
  neighbourhood: string;
  streetAddress: string;
  hideExactAddress: boolean;
  bedrooms: string;
  bathrooms: string;
  toilets: string;
  parkingSpaces: string;
  sizeSqm: string;
  furnishing: string;
  yearBuilt: string;
  price: string;
  pricePeriod: string;
  negotiable: boolean;
  additionalCharges: { label: string; amount: string }[];
  amenityIds: string[];
};

const EMPTY: FormInitial = {
  title: "", description: "", categoryId: "", transactionType: "FOR_RENT",
  state: "", lga: "", city: "", neighbourhood: "", streetAddress: "", hideExactAddress: true,
  bedrooms: "", bathrooms: "", toilets: "", parkingSpaces: "", sizeSqm: "", furnishing: "", yearBuilt: "",
  price: "", pricePeriod: "YEAR", negotiable: false,
  additionalCharges: [{ label: "", amount: "" }],
  amenityIds: [],
};

type Props = {
  categories: Category[];
  amenities: Amenity[];
  maxPhotos: number;
  initial?: FormInitial;
  initialCharges?: { label: string; amount: string }[];
  initialAmenityIds?: string[];
  existingPhotos?: ExistingMedia[];
  propertyId?: string;
  mode?: "create" | "admin-edit";
};

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-navy">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink/60">{hint}</p>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border border-navy/10 bg-white p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function AdminPropertyForm({ categories, amenities, maxPhotos, initial, existingPhotos = [], propertyId, mode = "create" }: Props) {
  const router = useRouter();
  const [f, setF] = useState<FormInitial>(initial ?? EMPTY);
  const [charges, setCharges] = useState<{ label: string; amount: string }[]>(
    initial?.additionalCharges ?? [{ label: "", amount: "" }]
  );
  const [amenityIds, setAmenityIds] = useState<string[]>(initial?.amenityIds ?? []);
  const [media, setMedia] = useState<Photo[]>([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);

  // Location selectors using Toneflix Places API
  const {
    states,
    loadingStates,
    statesError,
    refetchStates,
    lgas,
    loadingLgas,
    lgasError,
    handleStateChange,
    cities,
    loadingCities,
    citiesError,
    handleLGAChange,
  } = useLocationSelectors();

  // Initialize with existing media on mount
  useEffect(() => {
    if (existingPhotos.length > 0) {
      setMedia(existingPhotos.map(m => ({
        key: m.id,
        url: m.url,
        file: null as any, // Existing media doesn't have a File object
        kind: m.kind,
        duration: m.duration,
        thumbnail: m.thumbnail,
      })));
    }
  }, [existingPhotos]);

  const category = categories.find((c) => c.id === f.categoryId);
  const showRooms = category?.hasRooms ?? true;
  const isSale = f.transactionType === "FOR_SALE";
  const priceNum = int(f.price);

  const set = (field: keyof FormInitial, value: any) => setF((prev) => ({ ...prev, [field]: value } as FormInitial));

  function changeTransaction(v: string) {
    setF((prev) => ({
      ...prev,
      transactionType: v,
      pricePeriod: v === "FOR_SALE" ? "ONE_OFF" : v === "SHORT_TERM" ? "DAY" : "YEAR",
    }));
  }

  function addMedia(list: FileList | null) {
    if (!list) return;
    const room = Math.max(0, maxPhotos - media.length);
    const picked = Array.from(list).filter((x) => x.type.startsWith("image/") || x.type.startsWith("video/"));
    const next: Photo[] = picked.slice(0, room).map((file) => ({
      key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      url: URL.createObjectURL(file),
      file,
      kind: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
    }));
    setMedia((p) => [...p, ...next]);
    setError(picked.length > room ? `You can have up to ${maxPhotos} media items.` : "");
  }
  function removeMedia(i: number) {
    setMedia((p) => {
      if (p[i].url.startsWith("blob:")) URL.revokeObjectURL(p[i].url);
      return p.filter((_, k) => k !== i);
    });
  }
  function move(i: number, d: number) {
    setMedia((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const c = [...p];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  }

  function buildPayload() {
    return {
      title: f.title,
      description: f.description,
      categoryId: f.categoryId,
      transactionType: f.transactionType,
      state: f.state,
      lga: f.lga || undefined,
      city: f.city,
      neighbourhood: f.neighbourhood || undefined,
      streetAddress: f.streetAddress || undefined,
      hideExactAddress: f.hideExactAddress,
      bedrooms: showRooms ? int(f.bedrooms) : null,
      bathrooms: showRooms ? int(f.bathrooms) : null,
      toilets: showRooms ? int(f.toilets) : null,
      parkingSpaces: int(f.parkingSpaces),
      sizeSqm: dec(f.sizeSqm),
      furnishing: f.furnishing || null,
      yearBuilt: int(f.yearBuilt),
      priceNaira: int(f.price) ?? 0,
      pricePeriod: f.pricePeriod,
      negotiable: f.negotiable,
      additionalCharges: charges
        .filter((c) => c.label.trim())
        .map((c) => ({ label: c.label.trim(), amount: int(c.amount) ?? 0 })),
      amenityIds,
    };
  }

  // Grab a still frame from a video to use as its cover picture.
  // Tries several moments and keeps the first one that is not black, because a
  // frame drawn too early (or from a black intro) comes out as a black picture.
  function makeVideoThumbnail(file: File): Promise<{ blob: Blob; duration: number } | null> {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const v = document.createElement("video");
      let done = false;
      const finish = (r: { blob: Blob; duration: number } | null) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        URL.revokeObjectURL(url);
        resolve(r);
      };
      const timer = setTimeout(() => finish(null), 20000);
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      v.onerror = () => finish(null);

      // Wait until the browser has really painted the frame we seeked to
      const frameReady = () =>
        new Promise<void>((res) => {
          const rvfc = (v as HTMLVideoElement & {
            requestVideoFrameCallback?: (cb: () => void) => number;
          }).requestVideoFrameCallback;
          let called = false;
          const go = () => { if (!called) { called = true; res(); } };
          if (rvfc) {
            rvfc.call(v, go);
            // some browsers only deliver a frame callback while playing; nudge it
            v.play().then(() => v.pause()).catch(() => {});
          }
          setTimeout(go, 400);
        });

      const seekTo = (t: number) =>
        new Promise<void>((res) => {
          const onSeeked = () => { v.removeEventListener("seeked", onSeeked); res(); };
          v.addEventListener("seeked", onSeeked);
          v.currentTime = t;
        });

      v.onloadeddata = async () => {
        try {
          const dur = v.duration && isFinite(v.duration) ? v.duration : 0;
          const times = dur
            ? [Math.min(1, dur / 2), dur * 0.1, dur * 0.25, dur * 0.5, dur * 0.75].filter((t) => t >= 0 && t < dur)
            : [0];
          const w = Math.min(960, v.videoWidth || 960);
          const h = Math.round(w * ((v.videoHeight || 540) / (v.videoWidth || 960)));
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d", { willReadFrequently: true });
          if (!ctx) return finish(null);

          let best: { blob: Blob; light: number } | null = null;
          for (const t of times) {
            await seekTo(t);
            await frameReady();
            ctx.drawImage(v, 0, 0, w, h);
            // average brightness of a sample of pixels
            const px = ctx.getImageData(0, 0, w, h).data;
            let sum = 0, n = 0;
            for (let i = 0; i < px.length; i += 4 * 97) { sum += px[i] + px[i + 1] + px[i + 2]; n += 3; }
            const light = sum / Math.max(1, n);
            const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.8));
            if (!blob) continue;
            if (!best || light > best.light) best = { blob, light };
            if (light > 12) break; // clearly not black, good enough
          }
          finish(best ? { blob: best.blob, duration: Math.round(dur) } : null);
        } catch {
          finish(null);
        }
      };
      v.src = url;
      v.load();
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = propertySchema.safeParse(buildPayload());
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Please check the form.");
    if (media.length < 1) return setError("Add at least one photo or video.");

    setBusy(true);
    try {
      setProgress("Preparing media...");
      const mediaItems: { file: File; existingId?: string; kind?: "IMAGE" | "VIDEO"; thumbFile?: File; duration?: number }[] = [];

      for (const m of media) {
        if (m.file) {
          // New file - compress if image
          if (m.kind === "IMAGE" && m.file) {
            mediaItems.push({ file: await compressImage(m.file), kind: m.kind });
          } else if (m.kind === "VIDEO" && m.file) {
            const t = await makeVideoThumbnail(m.file);
            mediaItems.push({
              file: m.file,
              kind: m.kind,
              duration: t?.duration,
              thumbFile: t ? new File([t.blob], "thumb.jpg", { type: "image/jpeg" }) : undefined,
            });
          }
        } else {
          // Existing media - just pass the ID
          mediaItems.push({ file: new File([], "placeholder"), existingId: m.key, kind: m.kind });
        }
      }

      setProgress(mode === "create" ? "Creating property..." : "Saving changes...");

      let result;
      if (mode === "create") {
        // Create property draft
        const created = await adminCreateProperty(parsed.data);
        if (!created.ok) throw new Error(created.error);

        setProgress("Preparing upload...");

        // Get signed upload URLs for new files
        const newFiles = mediaItems.filter(m => m.file);
        let uploadedPaths: string[] = [];
        let thumbPaths: (string | undefined)[] = [];
        if (newFiles.length > 0) {
          // Thumbnails are uploaded alongside the media, after it in the same list
          const thumbSources = newFiles.filter((x) => x.thumbFile);
          const allUploads = [...newFiles.map((x) => x.file), ...thumbSources.map((x) => x.thumbFile!)];
          const urls = await adminGetUploadUrls(created.propertyId, allUploads.map((x) => ({ mime: x.type, size: x.size })));
          if (!urls.ok) throw new Error(urls.error);

          setProgress(`Uploading ${newFiles.length} file(s)...`);
          const supabase = createClient();
          for (let i = 0; i < allUploads.length; i++) {
            setProgress(`Uploading file ${i + 1} of ${allUploads.length}...`);
            const { error: upErr } = await supabase.storage
              .from(urls.bucket)
              .uploadToSignedUrl(urls.items[i].path, urls.items[i].token, allUploads[i], {
                contentType: allUploads[i].type,
              });
            if (upErr) throw new Error(upErr.message || "A file failed to upload. Check your connection and try again.");
          }
          uploadedPaths = urls.items.slice(0, newFiles.length).map((it) => it.path);
          let t = newFiles.length;
          thumbPaths = newFiles.map((x) => (x.thumbFile ? urls.items[t++].path : undefined));
        }

        setProgress("Finalizing listing...");

        // Build media items for finalize
        let uploadIdx = 0;
        const mediaItemsForFinalize = media.map((m) => {
          if (m.file) {
            // Use the exact path the server issued for this file, not a client-made one
            const idx = uploadIdx++;
            return {
              path: uploadedPaths[idx],
              kind: m.kind,
              duration: newFiles[idx]?.duration ?? m.duration,
              thumbnail: thumbPaths[idx] ?? m.thumbnail,
            };
          } else {
            return { path: m.key, kind: m.kind, duration: m.duration, thumbnail: m.thumbnail };
          }
        });

        const done = await adminFinalizeListing(created.propertyId, mediaItemsForFinalize);
        if (!done.ok) throw new Error(done.error);

        result = done;
      } else if (propertyId) {
        // Build order array for edit
        const order: ({ existingId: string } | { path: string; kind?: "IMAGE" | "VIDEO"; duration?: number; thumbnail?: string })[] = media.map((m, i) => {
          if (m.file) {
            const ext = EXT[m.file.type] || m.file.type.split('/')[1] || "bin";
            return { path: `${propertyId}/${m.key}.${ext}`, kind: m.kind, duration: m.duration, thumbnail: m.thumbnail };
          } else {
            return { existingId: m.key };
          }
        });
        result = await adminSaveListing(propertyId, parsed.data, order);
      }

      if (!result!.ok) throw new Error(result!.error);

      router.push("/dashboard/admin/listings?created=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  const groups = ["RESIDENTIAL", "COMMERCIAL", "LAND"];

  // Handle state change - clears LGA and city
  const onStateChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const stateName = e.target.value;
    set("state", stateName);
    set("lga", "");
    set("city", "");
    set("neighbourhood", "");
    handleStateChange(stateName);
  }, [handleStateChange]);

  // Handle LGA change - clears city
  const onLGAChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const lgaName = e.target.value;
    set("lga", lgaName);
    set("city", "");
    if (f.state && lgaName) {
      handleLGAChange(f.state, lgaName);
    }
  }, [f.state, handleLGAChange]);

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section title="Basics">
        <Field label="Title" hint="Example: Spacious 3-bedroom flat in Effurun, Warri">
          <input className={input} value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={120} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Property category">
            <select className={input} value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              <option value="">Choose a category</option>
              {groups.map((g) => (
                <optgroup key={g} label={GROUPS[g]}>
                  {categories.filter((c) => c.group === g).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
          <Field label="This property is">
            <select className={input} value={f.transactionType} onChange={(e) => changeTransaction(e.target.value)}>
              {TRANSACTION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Description" hint="Describe the property, its condition and what is nearby. At least 30 characters.">
          <textarea className={input} rows={5} value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={5000} />
        </Field>
      </Section>

      <Section title="Location">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="State">
            <select
              className={input}
              value={f.state}
              onChange={onStateChange}
              disabled={loadingStates}
            >
              <option value="">Choose a state</option>
              {states.length > 0 ? (
                states.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)
              ) : (
                NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)
              )}
            </select>
            {statesError && <p className="mt-1 text-xs text-red-600">{statesError}</p>}
            {loadingStates && <p className="mt-1 text-xs text-ink/50">Loading states...</p>}
          </Field>
          <Field
            label="Local Government Area (LGA)"
            hint={lgasError ? undefined : "Select from list or type manually"}
          >
            <select
              className={input}
              value={f.lga}
              onChange={onLGAChange}
              disabled={!f.state || loadingLgas}
            >
              <option value="">{loadingLgas ? "Loading LGAs..." : "Select LGA (optional)"}</option>
              {lgas.map((l) => (
                <option key={l.id} value={l.name}>{l.name}</option>
              ))}
            </select>
            {lgasError && <p className="mt-1 text-xs text-red-600">{lgasError}</p>}
            {lgas.length === 0 && f.state && !loadingLgas && (
              <p className="mt-1 text-xs text-ink/50">
                No LGAs found for this state. You can type the LGA name manually.
              </p>
            )}
          </Field>
          <Field label="City or Town" hint={citiesError ? undefined : "Select from list or type manually"}>
            <input
              className={input}
              value={f.city}
              onChange={(e) => set("city", e.target.value)}
              placeholder="e.g. Ikeja or Warri"
              list={cities.length > 0 ? "city-suggestions" : undefined}
            />
            {cities.length > 0 && (
              <datalist id="city-suggestions">
                {cities.map((c) => <option key={c.id} value={c.name} />)}
              </datalist>
            )}
            {citiesError && <p className="mt-1 text-xs text-red-600">{citiesError}</p>}
            {cities.length === 0 && f.state && f.lga && !loadingCities && (
              <p className="mt-1 text-xs text-ink/50">
                No towns found for this LGA. You can type the town name manually.
              </p>
            )}
          </Field>
          <Field label="Neighbourhood (optional)">
            <input className={input} value={f.neighbourhood} onChange={(e) => set("neighbourhood", e.target.value)} placeholder="e.g. GRA or Lekki Phase 1" />
          </Field>
        </div>
        <Field label="Street address (optional)">
          <input className={input} value={f.streetAddress} onChange={(e) => set("streetAddress", e.target.value)} />
        </Field>
        <label className="flex items-start gap-3 text-sm text-ink/80">
          <input type="checkbox" className="mt-1" checked={f.hideExactAddress} onChange={(e) => set("hideExactAddress", e.target.checked)} />
          Hide the exact street address from the public. Show only the area.
        </label>
      </Section>

      <Section title="Details">
        <div className="grid gap-5 sm:grid-cols-3">
          {showRooms && (
            <>
              <Field label="Bedrooms">
                <input className={input} inputMode="numeric" value={f.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} />
              </Field>
              <Field label="Bathrooms">
                <input className={input} inputMode="numeric" value={f.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} />
              </Field>
              <Field label="Toilets">
                <input className={input} inputMode="numeric" value={f.toilets} onChange={(e) => set("toilets", e.target.value)} />
              </Field>
            </>
          )}
          <Field label="Parking spaces">
            <input className={input} inputMode="numeric" value={f.parkingSpaces} onChange={(e) => set("parkingSpaces", e.target.value)} />
          </Field>
          <Field label={category?.group === "LAND" ? "Land size (sqm)" : "Size (sqm)"}>
            <input className={input} inputMode="decimal" value={f.sizeSqm} onChange={(e) => set("sizeSqm", e.target.value)} />
          </Field>
          {category?.group !== "LAND" && (
            <Field label="Year built">
              <input className={input} inputMode="numeric" maxLength={4} value={f.yearBuilt} onChange={(e) => set("yearBuilt", e.target.value)} />
            </Field>
          )}
        </div>
        {category?.group !== "LAND" && (
          <Field label="Furnishing">
            <select className={input} value={f.furnishing} onChange={(e) => set("furnishing", e.target.value)}>
              {FURNISHING.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
        )}
      </Section>

      <Section title="Price">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={isSale ? "Asking price (₦)" : "Price (₦)"} hint={priceNum ? `₦${priceNum.toLocaleString("en-NG")}` : undefined}>
            <input className={input} inputMode="numeric" value={f.price} onChange={(e) => set("price", e.target.value)} />
          </Field>
          {!isSale && (
            <Field label="Paid">
              <select className={input} value={f.pricePeriod} onChange={(e) => set("pricePeriod", e.target.value)}>
                <option value="YEAR">per year</option>
                <option value="MONTH">per month</option>
                <option value="DAY">per day</option>
              </select>
            </Field>
          )}
        </div>
        <label className="flex items-center gap-3 text-sm text-ink/80">
          <input type="checkbox" checked={f.negotiable} onChange={(e) => set("negotiable", e.target.checked)} />
          The price is negotiable
        </label>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-navy">Other charges (caution, agency, legal, agreement, service...)</p>
          {charges.map((c, i) => (
            <div key={i} className="flex gap-3">
              <input className={input} placeholder="Name, e.g. Caution fee" value={c.label}
                onChange={(e) => setCharges((p) => p.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
              <input className={input} placeholder="Amount (₦)" inputMode="numeric" value={c.amount}
                onChange={(e) => setCharges((p) => p.map((x, k) => (k === i ? { ...x, amount: e.target.value } : x)))} />
              <button type="button" onClick={() => setCharges((p) => p.filter((_, k) => k !== i))}
                className="shrink-0 rounded-xl border border-navy/15 px-4 text-sm font-semibold text-navy">
                Remove
              </button>
            </div>
          ))}
          {charges.length < 8 && (
            <button type="button" onClick={() => setCharges((p) => [...p, { label: "", amount: "" }])}
              className="rounded-full border border-teal px-4 py-2 text-sm font-semibold text-teal">
              + Add a charge
            </button>
          )}
        </div>
      </Section>

      <Section title="Amenities">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map((a) => (
            <label key={a.id} className="flex items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={amenityIds.includes(a.id)}
                onChange={(e) =>
                  setAmenityIds((p) => (e.target.checked ? [...p, a.id] : p.filter((x) => x !== a.id)))
                }
              />
              {a.name}
            </label>
          ))}
        </div>
      </Section>

      <Section title={`Media (up to ${maxPhotos} photos + videos)`}>
        <p className="text-sm text-ink/70">
          The first item is your cover. Use the arrows to reorder. Add photos (JPG, PNG, WebP) or videos (MP4, WebM, MOV up to 50MB, 90s+).
        </p>
        {media.length < maxPhotos && (
          <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple className={input}
            onChange={(e) => { addMedia(e.target.files); e.target.value = ""; }} />
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {media.map((m, i) => (
            <div key={m.key} className="relative overflow-hidden rounded-xl border border-navy/10 bg-white">
              {m.kind === "VIDEO" ? (
                <video
                  src={m.url}
                  className="aspect-[4/3] w-full object-cover"
                  muted
                  autoPlay
                  playsInline
                  loop
                />
              ) : (
                <img src={m.url} alt="" className="aspect-[4/3] w-full object-cover" />
              )}
              {i === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-navy">Cover</span>
              )}
              {m.kind === "VIDEO" && (
                <span className="absolute right-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">VIDEO</span>
              )}
              <div className="flex items-center justify-between gap-1 p-2 text-xs font-semibold text-navy">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="px-2 disabled:opacity-30">&larr;</button>
                <button type="button" onClick={() => removeMedia(i)} className="text-red-600">Remove</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === media.length - 1} className="px-2 disabled:opacity-30">&rarr;</button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {progress && <p className="text-sm font-semibold text-teal">{progress}</p>}

      <button type="submit" disabled={busy}
        className="w-full rounded-full bg-teal px-6 py-3.5 font-bold text-white transition hover:scale-[1.01] disabled:opacity-60">
        {busy ? "Publishing..." : "Publish property"}
      </button>
    </form>
  );
}