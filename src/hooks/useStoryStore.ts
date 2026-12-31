import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_STORY } from '../data/defaultStory';
import type { SkiesStoryData } from '../types/story';

const STORAGE_KEY = 'skies_story_data_v2';

function mergeWithDefaults(parsed: Partial<SkiesStoryData>): SkiesStoryData {
  return {
    chapter1: {
      ...DEFAULT_STORY.chapter1,
      ...parsed.chapter1,
      pages:
        Array.isArray(parsed.chapter1?.pages) && parsed.chapter1.pages.length > 0
          ? parsed.chapter1.pages
          : DEFAULT_STORY.chapter1.pages,
    },
    chapter2: {
      ...DEFAULT_STORY.chapter2,
      ...parsed.chapter2,
      stars:
        Array.isArray(parsed.chapter2?.stars) && parsed.chapter2.stars.length >= 8
          ? DEFAULT_STORY.chapter2.stars.map((defStar, idx) => {
              const saved = parsed.chapter2?.stars[idx];
              if (!saved) return defStar;
              const photoSourceIndex = idx === 8 ? 9 : idx === 9 ? 8 : idx;
              const savedPhoto = parsed.chapter2?.stars[photoSourceIndex]?.photoDataUrl;
              return {
                ...defStar,
                ...saved,
                // The April photos were swapped after the first save. Swap saved
                // uploads too, otherwise localStorage silently restores the old order.
                photoDataUrl:
                  (idx === 8 || idx === 9) &&
                  typeof savedPhoto === 'string' &&
                  savedPhoto.startsWith('data:image/')
                    ? savedPhoto
                    : defStar.photoDataUrl,
              };
            })
          : DEFAULT_STORY.chapter2.stars,
    },
    chapter3: {
      ...DEFAULT_STORY.chapter3,
      ...parsed.chapter3,
      constellations:
        Array.isArray(parsed.chapter3?.constellations) && parsed.chapter3.constellations.length > 0
          ? parsed.chapter3.constellations.map((c, idx) => ({
              ...DEFAULT_STORY.chapter3.constellations[idx % DEFAULT_STORY.chapter3.constellations.length],
              ...c,
              // Preserve static star positions so compositions never break
              stars: DEFAULT_STORY.chapter3.constellations[idx]?.stars ?? c.stars,
              links: DEFAULT_STORY.chapter3.constellations[idx]?.links ?? c.links,
            }))
          : DEFAULT_STORY.chapter3.constellations,
    },
    chapter4: {
      ...DEFAULT_STORY.chapter4,
      ...parsed.chapter4,
      // Chapter IV's approved letter is canonical; do not let older browser
      // storage overwrite the updated six-paragraph version.
      paragraphs: DEFAULT_STORY.chapter4.paragraphs,
    },
    chapter5: {
      ...DEFAULT_STORY.chapter5,
      ...parsed.chapter5,
      phases:
        Array.isArray(parsed.chapter5?.phases) && parsed.chapter5.phases.length === 4
          ? parsed.chapter5.phases.map((p, idx) => ({
              ...DEFAULT_STORY.chapter5.phases[idx],
              ...p,
            }))
          : DEFAULT_STORY.chapter5.phases,
    },
    chapter6: {
      ...DEFAULT_STORY.chapter6,
      ...parsed.chapter6,
      promises:
        Array.isArray(parsed.chapter6?.promises) && parsed.chapter6.promises.length > 0
          ? parsed.chapter6.promises.map((p, idx) => ({
              ...DEFAULT_STORY.chapter6.promises[idx % DEFAULT_STORY.chapter6.promises.length],
              ...p,
            }))
          : DEFAULT_STORY.chapter6.promises,
    },
    chapter7: {
      ...DEFAULT_STORY.chapter7,
      ...parsed.chapter7,
      // Chapter VII's New Year letter is canonical site copy. Older localStorage
      // versions must not restore the previous relationship-focused ending.
      greeting: DEFAULT_STORY.chapter7.greeting,
      paragraphs: DEFAULT_STORY.chapter7.paragraphs,
      closingLine: DEFAULT_STORY.chapter7.closingLine,
      question: DEFAULT_STORY.chapter7.question,
      reassurance: DEFAULT_STORY.chapter7.reassurance,
      photoGallery: DEFAULT_STORY.chapter7.photoGallery,
    },
  };
}

export function useStoryStore() {
  const [story, setStory] = useState<SkiesStoryData>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STORY;
      const parsed = JSON.parse(raw) as Partial<SkiesStoryData>;
      return mergeWithDefaults(parsed);
    } catch {
      return DEFAULT_STORY;
    }
  });

  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(story));
      setStorageWarning(null);
    } catch {
      setStorageWarning('Browser storage is full. Try smaller photos or export a backup.');
    }
  }, [story]);

  const updateStory = useCallback((updater: (prev: SkiesStoryData) => SkiesStoryData) => {
    setStory((prev) => updater(prev));
  }, []);

  const resetStory = useCallback(() => {
    setStory(DEFAULT_STORY);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }, []);

  const importStoryJson = useCallback((jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SkiesStoryData>;
      setStory(mergeWithDefaults(parsed));
      return { ok: true, message: 'Story imported and saved.' };
    } catch {
      return { ok: false, message: 'Could not read that JSON file.' };
    }
  }, []);

  return {
    story,
    updateStory,
    resetStory,
    importStoryJson,
    storageWarning,
  };
}

/** Resize uploaded photos client-side to keep localStorage responsive & safe */
export function compressImageFile(file: File, maxEdge = 1100, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
