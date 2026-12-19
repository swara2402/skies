import { useEffect, useRef, useState } from 'react';
import { Download, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { CHAPTERS } from '../data/defaultStory';
import { compressImageFile } from '../hooks/useStoryStore';
import type { ChapterId, SkiesStoryData } from '../types/story';

interface StoryEditorDrawerProps {
  open: boolean;
  initialChapter: ChapterId;
  story: SkiesStoryData;
  storageWarning: string | null;
  onClose: () => void;
  onUpdateStory: (updater: (prev: SkiesStoryData) => SkiesStoryData) => void;
  onResetStory: () => void;
  onImportJson: (text: string) => { ok: boolean; message: string };
}

export function StoryEditorDrawer({
  open,
  initialChapter,
  story,
  storageWarning,
  onClose,
  onUpdateStory,
  onResetStory,
  onImportJson,
}: StoryEditorDrawerProps) {
  const [tab, setTab] = useState<ChapterId>(initialChapter);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileImportRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialChapter);
      setConfirmReset(false);
    }
  }, [open, initialChapter]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3200);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(story, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skies-story-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded.');
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportJson(String(reader.result ?? ''));
      showToast(res.message);
    };
    reader.readAsText(file);
  };

  const handlePhotoUpload = async (starIdx: number, file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onUpdateStory((prev) => ({
        ...prev,
        chapter2: {
          ...prev.chapter2,
          stars: prev.chapter2.stars.map((s, i) => (i === starIdx ? { ...s, photoDataUrl: dataUrl } : s)),
        },
      }));
      showToast('Photo saved to memory star.');
    } catch {
      showToast('Could not process that image.');
    }
  };

  const handleChapter4PhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onUpdateStory((prev) => ({
        ...prev,
        chapter4: { ...prev.chapter4, photoDataUrl: dataUrl },
      }));
      showToast('Photo saved to How I See You.');
    } catch {
      showToast('Could not process that image.');
    }
  };

  const handleGenericPhotoUpload = async (
    file: File | undefined,
    onSaved: (dataUrl: string) => void,
    toastMsg: string,
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onSaved(dataUrl);
      showToast(toastMsg);
    } catch {
      showToast('Could not process that image.');
    }
  };

  const inputCls =
    'w-full rounded-lg border border-white/14 bg-[#080f22] px-3.5 py-2.5 text-sm text-[#eef4ff] placeholder:text-[#7f92b6] focus:border-[#c7baff]/55 focus:outline-none';
  const labelCls = 'block text-xs font-medium text-[#b9c8e6] mb-1.5';

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-black/58 animate-rise-fade"
      style={{ animationDuration: '240ms' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Story Editor"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col border-l border-white/12 bg-[#060c1d] text-[#eef4ff] shadow-[-24px_0_80px_rgba(0,0,0,0.65)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#f5f8ff]">Story Editor</h2>
            <p className="text-xs text-[#9cb0d4]">Changes save automatically on this device.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/14 text-[#d5e1f7] hover:bg-white/8 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Chapter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto quiet-scroll border-b border-white/10 px-5 py-3">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setTab(ch.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === ch.id
                  ? 'bg-[#c7baff]/20 text-white border border-[#c7baff]/45'
                  : 'text-[#9eb0d1] border border-transparent hover:text-white hover:bg-white/6'
              }`}
            >
              {ch.roman}. {ch.title}
            </button>
          ))}
        </div>

        {/* Feedback Banner */}
        {(storageWarning || feedback) && (
          <div className="border-b border-white/10 bg-[#0d1936] px-6 py-2.5 text-xs text-[#dce7ff]">
            {storageWarning ?? feedback}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto quiet-scroll px-6 py-6 space-y-6">
          {tab === 1 && (
            <>
              <div>
                <label className={labelCls}>Cover Subtitle</label>
                <input
                  className={inputCls}
                  value={story.chapter1.coverSubtitle}
                  onChange={(e) =>
                    onUpdateStory((p) => ({
                      ...p,
                      chapter1: { ...p.chapter1, coverSubtitle: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Opening Dedication</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={story.chapter1.dedication}
                  onChange={(e) =>
                    onUpdateStory((p) => ({
                      ...p,
                      chapter1: { ...p.chapter1, dedication: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-5">
                {story.chapter1.pages.map((pg, idx) => (
                  <div key={pg.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#e2d3b5]">{pg.momentLabel}</span>
                      {story.chapter1.pages.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStory((p) => ({
                              ...p,
                              chapter1: {
                                ...p.chapter1,
                                pages: p.chapter1.pages.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          aria-label="Remove page"
                          className="text-xs text-[#f0a8a8] hover:text-[#ffc6c6] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      className={inputCls}
                      placeholder="Page heading"
                      value={pg.heading}
                      onChange={(e) =>
                        onUpdateStory((p) => ({
                          ...p,
                          chapter1: {
                            ...p.chapter1,
                            pages: p.chapter1.pages.map((item, i) =>
                              i === idx ? { ...item, heading: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                    <textarea
                      rows={3}
                      className={inputCls}
                      placeholder="Page story text"
                      value={pg.body}
                      onChange={(e) =>
                        onUpdateStory((p) => ({
                          ...p,
                          chapter1: {
                            ...p.chapter1,
                            pages: p.chapter1.pages.map((item, i) =>
                              i === idx ? { ...item, body: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Footnote or date"
                      value={pg.footnote}
                      onChange={(e) =>
                        onUpdateStory((p) => ({
                          ...p,
                          chapter1: {
                            ...p.chapter1,
                            pages: p.chapter1.pages.map((item, i) =>
                              i === idx ? { ...item, footnote: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                    <div className="rounded-lg border border-white/10 bg-[#070d1e]/60 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#e2d3b5]">Page Photo (optional)</span>
                        <div className="flex items-center gap-2">
                          {pg.photoDataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateStory((p) => ({
                                  ...p,
                                  chapter1: {
                                    ...p.chapter1,
                                    pages: p.chapter1.pages.map((item, i) =>
                                      i === idx ? { ...item, photoDataUrl: undefined } : item,
                                    ),
                                  },
                                }))
                              }
                              className="text-[11px] text-[#f0a8a8] hover:text-white cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                          <label className="rounded-full border border-white/16 px-2.5 py-1 text-[11px] text-[#f0e2c6] hover:bg-white/8 cursor-pointer">
                            {pg.photoDataUrl ? 'Replace' : 'Upload Photo'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                void handleGenericPhotoUpload(
                                  e.target.files?.[0],
                                  (dataUrl) =>
                                    onUpdateStory((p) => ({
                                      ...p,
                                      chapter1: {
                                        ...p.chapter1,
                                        pages: p.chapter1.pages.map((item, i) =>
                                          i === idx ? { ...item, photoDataUrl: dataUrl } : item,
                                        ),
                                      },
                                    })),
                                  'Photo saved to storybook page.',
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>
                      {pg.photoDataUrl && (
                        <img src={pg.photoDataUrl} alt="" className="h-24 w-full rounded object-cover" />
                      )}
                      <input
                        className={inputCls}
                        placeholder="Photo description / caption"
                        value={pg.photoCaption ?? ''}
                        onChange={(e) =>
                          onUpdateStory((p) => ({
                            ...p,
                            chapter1: {
                              ...p.chapter1,
                              pages: p.chapter1.pages.map((item, i) =>
                                i === idx ? { ...item, photoCaption: e.target.value } : item,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStory((p) => ({
                      ...p,
                      chapter1: {
                        ...p.chapter1,
                        pages: [
                          ...p.chapter1.pages,
                          {
                            id: `p-${Date.now()}`,
                            heading: 'New Page',
                            momentLabel: `Page ${p.chapter1.pages.length + 1}`,
                            body: '',
                            footnote: '',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/16 px-4 py-2 text-xs font-medium text-[#e7eefc] hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Page
                </button>
              </div>
            </>
          )}

          {tab === 2 && (
            <div className="space-y-5">
              <div>
                <label className={labelCls}>Galaxy Intro</label>
                <input
                  className={inputCls}
                  value={story.chapter2.intro}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter2: { ...p.chapter2, intro: e.target.value } }))
                  }
                />
              </div>
              {story.chapter2.stars.map((star, idx) => (
                <div key={star.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#c7baff]">{star.label}</span>
                    <div className="flex items-center gap-2">
                      {star.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStory((p) => ({
                              ...p,
                              chapter2: {
                                ...p.chapter2,
                                stars: p.chapter2.stars.map((s, i) =>
                                  i === idx ? { ...s, photoDataUrl: undefined } : s,
                                ),
                              },
                            }))
                          }
                          className="text-xs text-[#f0a8a8] hover:text-white cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                      <label className="rounded-full border border-white/16 px-3 py-1 text-[11px] font-medium text-[#e6e0ff] hover:bg-white/8 cursor-pointer">
                        {star.photoDataUrl ? 'Replace Photo' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handlePhotoUpload(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Memory title"
                    value={star.title}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter2: {
                          ...p.chapter2,
                          stars: p.chapter2.stars.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)),
                        },
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Date or season"
                    value={star.whenLabel}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter2: {
                          ...p.chapter2,
                          stars: p.chapter2.stars.map((s, i) => (i === idx ? { ...s, whenLabel: e.target.value } : s)),
                        },
                      }))
                    }
                  />
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Memory note"
                    value={star.note}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter2: {
                          ...p.chapter2,
                          stars: p.chapter2.stars.map((s, i) => (i === idx ? { ...s, note: e.target.value } : s)),
                        },
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Short photo description / caption"
                    value={star.photoCaption ?? ''}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter2: {
                          ...p.chapter2,
                          stars: p.chapter2.stars.map((s, i) =>
                            i === idx ? { ...s, photoCaption: e.target.value } : s,
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 3 && (
            <div className="space-y-5">
              <div>
                <label className={labelCls}>Chapter Intro</label>
                <input
                  className={inputCls}
                  value={story.chapter3.intro}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter3: { ...p.chapter3, intro: e.target.value } }))
                  }
                />
              </div>
              {story.chapter3.constellations.map((c, idx) => (
                <div key={c.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <span className="text-xs font-medium text-[#7be8cb]">{c.caption}</span>
                  <input
                    className={inputCls}
                    value={c.title}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter3: {
                          ...p.chapter3,
                          constellations: p.chapter3.constellations.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={c.reflection}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter3: {
                          ...p.chapter3,
                          constellations: p.chapter3.constellations.map((item, i) =>
                            i === idx ? { ...item, reflection: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <div className="rounded-lg border border-white/10 bg-[#070d1e]/60 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#7be8cb]">Constellation Photo (optional)</span>
                      <div className="flex items-center gap-2">
                        {c.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStory((p) => ({
                                ...p,
                                chapter3: {
                                  ...p.chapter3,
                                  constellations: p.chapter3.constellations.map((item, i) =>
                                    i === idx ? { ...item, photoDataUrl: undefined } : item,
                                  ),
                                },
                              }))
                            }
                            className="text-[11px] text-[#f0a8a8] hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                        <label className="rounded-full border border-white/16 px-2.5 py-1 text-[11px] text-[#dffaf2] hover:bg-white/8 cursor-pointer">
                          {c.photoDataUrl ? 'Replace' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleGenericPhotoUpload(
                                e.target.files?.[0],
                                (dataUrl) =>
                                  onUpdateStory((p) => ({
                                    ...p,
                                    chapter3: {
                                      ...p.chapter3,
                                      constellations: p.chapter3.constellations.map((item, i) =>
                                        i === idx ? { ...item, photoDataUrl: dataUrl } : item,
                                      ),
                                    },
                                  })),
                                'Photo saved to constellation.',
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                    {c.photoDataUrl && (
                      <img src={c.photoDataUrl} alt="" className="h-24 w-full rounded object-cover" />
                    )}
                    <input
                      className={inputCls}
                      placeholder="Photo description / caption"
                      value={c.photoCaption ?? ''}
                      onChange={(e) =>
                        onUpdateStory((p) => ({
                          ...p,
                          chapter3: {
                            ...p.chapter3,
                            constellations: p.chapter3.constellations.map((item, i) =>
                              i === idx ? { ...item, photoCaption: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 4 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#dce6fa]">Portrait Photo</span>
                  <div className="flex items-center gap-2">
                    {story.chapter4.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStory((p) => ({
                            ...p,
                            chapter4: { ...p.chapter4, photoDataUrl: undefined },
                          }))
                        }
                        className="text-xs text-[#f0a8a8] hover:text-white cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                    <label className="rounded-full border border-white/16 px-3 py-1 text-[11px] font-medium text-[#e6eeff] hover:bg-white/8 cursor-pointer">
                      {story.chapter4.photoDataUrl ? 'Replace Photo' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handleChapter4PhotoUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
                {story.chapter4.photoDataUrl && (
                  <img
                    src={story.chapter4.photoDataUrl}
                    alt="Uploaded portrait preview"
                    className="h-32 w-full rounded-lg object-cover border border-white/10"
                  />
                )}
                <input
                  className={inputCls}
                  placeholder="Optional caption under photo (e.g. place or moment)"
                  value={story.chapter4.photoCaption ?? ''}
                  onChange={(e) =>
                    onUpdateStory((p) => ({
                      ...p,
                      chapter4: { ...p.chapter4, photoCaption: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Opening Line</label>
                <input
                  className={inputCls}
                  value={story.chapter4.salutation}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter4: { ...p.chapter4, salutation: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Lead Sentence</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={story.chapter4.leadLine}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter4: { ...p.chapter4, leadLine: e.target.value } }))
                  }
                />
              </div>
              {story.chapter4.paragraphs.map((para, idx) => (
                <div key={idx}>
                  <label className={labelCls}>Paragraph {idx + 1}</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={para}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter4: {
                          ...p.chapter4,
                          paragraphs: p.chapter4.paragraphs.map((x, i) => (i === idx ? e.target.value : x)),
                        },
                      }))
                    }
                  />
                </div>
              ))}
              <div>
                <label className={labelCls}>Closing Line</label>
                <input
                  className={inputCls}
                  value={story.chapter4.closing}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter4: { ...p.chapter4, closing: e.target.value } }))
                  }
                />
              </div>
            </div>
          )}

          {tab === 5 && (
            <div className="space-y-5">
              <div>
                <label className={labelCls}>Intro</label>
                <input
                  className={inputCls}
                  value={story.chapter5.intro}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter5: { ...p.chapter5, intro: e.target.value } }))
                  }
                />
              </div>
              {story.chapter5.phases.map((ph, idx) => (
                <div key={ph.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <span className="text-xs font-medium text-[#f0b88f]">{ph.phaseName}</span>
                  <input
                    className={inputCls}
                    value={ph.heading}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter5: {
                          ...p.chapter5,
                          phases: p.chapter5.phases.map((item, i) =>
                            i === idx ? { ...item, heading: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={ph.body}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter5: {
                          ...p.chapter5,
                          phases: p.chapter5.phases.map((item, i) =>
                            i === idx ? { ...item, body: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <div className="rounded-lg border border-white/10 bg-[#070d1e]/60 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#f0b88f]">Phase Photo (optional)</span>
                      <div className="flex items-center gap-2">
                        {ph.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStory((p) => ({
                                ...p,
                                chapter5: {
                                  ...p.chapter5,
                                  phases: p.chapter5.phases.map((item, i) =>
                                    i === idx ? { ...item, photoDataUrl: undefined } : item,
                                  ),
                                },
                              }))
                            }
                            className="text-[11px] text-[#f0a8a8] hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                        <label className="rounded-full border border-white/16 px-2.5 py-1 text-[11px] text-[#ffebd9] hover:bg-white/8 cursor-pointer">
                          {ph.photoDataUrl ? 'Replace' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleGenericPhotoUpload(
                                e.target.files?.[0],
                                (dataUrl) =>
                                  onUpdateStory((p) => ({
                                    ...p,
                                    chapter5: {
                                      ...p.chapter5,
                                      phases: p.chapter5.phases.map((item, i) =>
                                        i === idx ? { ...item, photoDataUrl: dataUrl } : item,
                                      ),
                                    },
                                  })),
                                'Photo saved to eclipse phase.',
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                    {ph.photoDataUrl && (
                      <img src={ph.photoDataUrl} alt="" className="h-24 w-full rounded object-cover" />
                    )}
                    <input
                      className={inputCls}
                      placeholder="Photo description / caption"
                      value={ph.photoCaption ?? ''}
                      onChange={(e) =>
                        onUpdateStory((p) => ({
                          ...p,
                          chapter5: {
                            ...p.chapter5,
                            phases: p.chapter5.phases.map((item, i) =>
                              i === idx ? { ...item, photoCaption: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 6 && (
            <div className="space-y-5">
              <div>
                <label className={labelCls}>Intro</label>
                <input
                  className={inputCls}
                  value={story.chapter6.intro}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter6: { ...p.chapter6, intro: e.target.value } }))
                  }
                />
              </div>
              {story.chapter6.promises.map((pr, idx) => (
                <div key={pr.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <span className="text-xs font-medium text-[#b6e2ff]">{pr.label}</span>
                  <input
                    className={inputCls}
                    value={pr.title}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter6: {
                          ...p.chapter6,
                          promises: p.chapter6.promises.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={pr.body}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter6: {
                          ...p.chapter6,
                          promises: p.chapter6.promises.map((item, i) =>
                            i === idx ? { ...item, body: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                  />
                  <div className="rounded-lg border border-white/10 bg-[#070d1e]/60 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#b6e2ff]">Promise Photo (optional)</span>
                      <div className="flex items-center gap-2">
                        {pr.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStory((p) => ({
                                ...p,
                                chapter6: {
                                  ...p.chapter6,
                                  promises: p.chapter6.promises.map((item, i) =>
                                    i === idx ? { ...item, photoDataUrl: undefined } : item,
                                  ),
                                },
                              }))
                            }
                            className="text-[11px] text-[#f0a8a8] hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                        <label className="rounded-full border border-white/16 px-2.5 py-1 text-[11px] text-[#e6f4ff] hover:bg-white/8 cursor-pointer">
                          {pr.photoDataUrl ? 'Replace' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleGenericPhotoUpload(
                                e.target.files?.[0],
                                (dataUrl) =>
                                  onUpdateStory((p) => ({
                                    ...p,
                                    chapter6: {
                                      ...p.chapter6,
                                      promises: p.chapter6.promises.map((item, i) =>
                                        i === idx ? { ...item, photoDataUrl: dataUrl } : item,
                                      ),
                                    },
                                  })),
                                'Photo saved to promise star.',
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                    {pr.photoDataUrl && (
                      <img src={pr.photoDataUrl} alt="" className="h-24 w-full rounded object-cover" />
                    )}
                    <input
                      className={inputCls}
                      placeholder="Photo description / caption"
                      value={pr.photoCaption ?? ''}
                      onChange={(e) =>
                        onUpdateStory((p) => ({
                          ...p,
                          chapter6: {
                            ...p.chapter6,
                            promises: p.chapter6.promises.map((item, i) =>
                              i === idx ? { ...item, photoCaption: e.target.value } : item,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 7 && (
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Greeting</label>
                <input
                  className={inputCls}
                  value={story.chapter7.greeting}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter7: { ...p.chapter7, greeting: e.target.value } }))
                  }
                />
              </div>
              {story.chapter7.paragraphs.map((para, idx) => (
                <div key={idx}>
                  <label className={labelCls}>Letter Paragraph {idx + 1}</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={para}
                    onChange={(e) =>
                      onUpdateStory((p) => ({
                        ...p,
                        chapter7: {
                          ...p.chapter7,
                          paragraphs: p.chapter7.paragraphs.map((x, i) => (i === idx ? e.target.value : x)),
                        },
                      }))
                    }
                  />
                </div>
              ))}
              <div>
                <label className={labelCls}>Closing Line</label>
                <input
                  className={inputCls}
                  value={story.chapter7.closingLine}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter7: { ...p.chapter7, closingLine: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Gentle Reassurance Beneath Question</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={story.chapter7.reassurance}
                  onChange={(e) =>
                    onUpdateStory((p) => ({ ...p, chapter7: { ...p.chapter7, reassurance: e.target.value } }))
                  }
                />
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#d8ceff]">Tucked Letter Photo (optional)</span>
                  <div className="flex items-center gap-2">
                    {story.chapter7.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStory((p) => ({
                            ...p,
                            chapter7: { ...p.chapter7, photoDataUrl: undefined },
                          }))
                        }
                        className="text-xs text-[#f0a8a8] hover:text-white cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                    <label className="rounded-full border border-white/16 px-3 py-1 text-[11px] font-medium text-[#eee9ff] hover:bg-white/8 cursor-pointer">
                      {story.chapter7.photoDataUrl ? 'Replace Photo' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleGenericPhotoUpload(
                            e.target.files?.[0],
                            (dataUrl) =>
                              onUpdateStory((p) => ({
                                ...p,
                                chapter7: { ...p.chapter7, photoDataUrl: dataUrl },
                              })),
                            'Photo tucked inside final letter.',
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                {story.chapter7.photoDataUrl && (
                  <img
                    src={story.chapter7.photoDataUrl}
                    alt="Letter photo preview"
                    className="h-32 w-full rounded-lg object-cover border border-white/10"
                  />
                )}
                <input
                  className={inputCls}
                  placeholder="Optional caption under photo"
                  value={story.chapter7.photoCaption ?? ''}
                  onChange={(e) =>
                    onUpdateStory((p) => ({
                      ...p,
                      chapter7: { ...p.chapter7, photoCaption: e.target.value },
                    }))
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions: Export / Import / Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-6 py-4 bg-[#040814]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/14 px-3 py-1.5 text-xs text-[#d6e2f8] hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export
            </button>
            <button
              type="button"
              onClick={() => fileImportRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/14 px-3 py-1.5 text-xs text-[#d6e2f8] hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import
            </button>
            <input
              ref={fileImportRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-xs text-[#d9a9a9] hover:bg-white/6 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetStory();
                  setConfirmReset(false);
                  showToast('Restored default empty prompts.');
                }}
                className="rounded-full bg-[#e06c75]/25 border border-[#e06c75]/55 px-3 py-1.5 text-xs font-medium text-[#ffdede] cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-[#9fb1cf] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
