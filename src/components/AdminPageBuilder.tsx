import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  FileText,
  Image as ImageIcon,
  LayoutTemplate,
  ListChecks,
  Monitor,
  MousePointerClick,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  buildBlogTemplateBlocks,
  CATEGORY_OPTIONS,
  createBlockId,
  createNewBlock,
  formatRupiah,
  ManagedProduct,
  PageBlock,
  PageBlockType,
  PageTemplateType,
  ProductStatus,
} from '../data/productTypes';
import { generateLandingPageContent } from '../services/generateLandingPageContent';
import { ScalevPageRenderer } from './ScalevPageRenderer';

interface AdminPageBuilderProps {
  product: ManagedProduct;
  whatsappNumber: string;
  onSaveProduct: (updated: ManagedProduct) => void;
  onBack: () => void;
  onPreviewInStorefront: (product: ManagedProduct) => void;
}

const BLOCK_TYPE_LABELS: Record<PageBlockType, string> = {
  'scalev-hero': 'Hero Section (Scalev)',
  'scalev-problems': 'Masalah & Emosi',
  'scalev-cta-bar': 'Tombol CTA Kontras',
  'scalev-benefits': 'Apa yang Didapatkan',
  'scalev-bonuses': 'Bonus Eksklusif',
  'scalev-testimonials': 'Bukti & Testimoni',
  'scalev-pricing': 'Box Harga & Urgensi',
  heading: 'Heading / Judul',
  text: 'Paragraf Teks',
  image: 'Gambar / Mockup',
  checklist: 'Daftar Bullet / Checklist',
  cta: 'Tombol CTA Custom',
  divider: 'Spacer / Divider',
};

const QUICK_ADD_BLOCKS: { type: PageBlockType; label: string; icon: React.ReactNode }[] = [
  { type: 'heading', label: 'Heading', icon: <Type className="h-3.5 w-3.5" /> },
  { type: 'text', label: 'Teks', icon: <FileText className="h-3.5 w-3.5" /> },
  { type: 'image', label: 'Gambar', icon: <ImageIcon className="h-3.5 w-3.5" /> },
  { type: 'checklist', label: 'Checklist', icon: <ListChecks className="h-3.5 w-3.5" /> },
  { type: 'cta', label: 'Tombol CTA', icon: <MousePointerClick className="h-3.5 w-3.5" /> },
  { type: 'divider', label: 'Spacer / Garis', icon: <LayoutTemplate className="h-3.5 w-3.5" /> },
];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminPageBuilder: React.FC<AdminPageBuilderProps> = ({
  product,
  whatsappNumber,
  onSaveProduct,
  onBack,
  onPreviewInStorefront,
}) => {
  const [draft, setDraft] = useState<ManagedProduct>(product);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(
    product.blocks[0]?.id ?? null
  );
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [metaExpanded, setMetaExpanded] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [templateSwitching, setTemplateSwitching] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(product);
    setActiveBlockId(product.blocks[0]?.id ?? null);
  }, [product.id]);

  const commitDraft = (next: ManagedProduct) => {
    const stamped: ManagedProduct = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    setDraft(stamped);
    onSaveProduct(stamped);
  };

  const handleManualSave = () => {
    commitDraft(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const updateMeta = <K extends keyof ManagedProduct>(key: K, value: ManagedProduct[K]) => {
    const next = { ...draft, [key]: value };
    // Keep pricing block synced when main price or checkoutUrl changes
    if (key === 'pricePromo' || key === 'priceOriginal' || key === 'checkoutUrl') {
      next.blocks = next.blocks.map((b) =>
        b.type === 'scalev-pricing'
          ? {
              ...b,
              pricePromo: key === 'pricePromo' ? (value as number) : b.pricePromo,
              priceOriginal: key === 'priceOriginal' ? (value as number) : b.priceOriginal,
              ctaUrl: key === 'checkoutUrl' ? (value as string) : b.ctaUrl,
            }
          : b
      );
    }
    commitDraft(next);
  };

  const updateBlock = (blockId: string, updater: (block: PageBlock) => PageBlock) => {
    const nextBlocks = draft.blocks.map((b) => (b.id === blockId ? updater(b) : b));
    const nextDraft: ManagedProduct = { ...draft, blocks: nextBlocks };
    // Sync top-level promo price when pricing block is edited
    const pricingBlock = nextBlocks.find((b) => b.type === 'scalev-pricing');
    if (pricingBlock) {
      if (typeof pricingBlock.pricePromo === 'number') {
        nextDraft.pricePromo = pricingBlock.pricePromo;
      }
      if (typeof pricingBlock.priceOriginal === 'number') {
        nextDraft.priceOriginal = pricingBlock.priceOriginal;
      }
      if (pricingBlock.ctaUrl) {
        nextDraft.checkoutUrl = pricingBlock.ctaUrl;
      }
    }
    commitDraft(nextDraft);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.blocks.length) return;
    const copy = [...draft.blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    commitDraft({ ...draft, blocks: copy });
  };

  const duplicateBlock = (index: number) => {
    const source = draft.blocks[index];
    if (!source) return;
    const clone: PageBlock = {
      ...JSON.parse(JSON.stringify(source)),
      id: createBlockId(source.type),
    };
    const copy = [...draft.blocks];
    copy.splice(index + 1, 0, clone);
    commitDraft({ ...draft, blocks: copy });
    setActiveBlockId(clone.id);
  };

  const deleteBlock = (blockId: string) => {
    const remaining = draft.blocks.filter((b) => b.id !== blockId);
    commitDraft({ ...draft, blocks: remaining });
    if (activeBlockId === blockId) {
      setActiveBlockId(remaining[0]?.id ?? null);
    }
  };

  const addBlock = (type: PageBlockType) => {
    const created = createNewBlock(type, draft.checkoutUrl);
    const nextBlocks = [...draft.blocks, created];
    commitDraft({ ...draft, blocks: nextBlocks });
    setActiveBlockId(created.id);
  };

  const handleSwitchTemplate = async (targetTemplate: PageTemplateType) => {
    if (targetTemplate === draft.pageTemplate || templateSwitching) return;
    setTemplateSwitching(true);
    try {
      if (targetTemplate === 'blog') {
        const blogBlocks = buildBlogTemplateBlocks({
          title: draft.title,
          tagline: draft.tagline,
          fullDescription: draft.fullDescription,
          imageUrl: draft.darkImage || draft.imageUrl,
          checkoutUrl: draft.checkoutUrl,
          benefits: draft.benefits,
          pricePromo: draft.pricePromo,
        });
        commitDraft({
          ...draft,
          pageTemplate: 'blog',
          blocks: blogBlocks,
        });
        setActiveBlockId(blogBlocks[0]?.id ?? null);
      } else {
        const generated = await generateLandingPageContent({
          lynkUrl: draft.checkoutUrl,
          title: draft.title,
          shortDescription: draft.fullDescription || draft.summary,
          pricePromo: draft.pricePromo,
          priceOriginal: draft.priceOriginal,
          category: draft.category,
          imageUrl: draft.darkImage || draft.imageUrl,
          template: 'scalev',
        });
        commitDraft({
          ...draft,
          pageTemplate: 'scalev',
          blocks: generated.product.blocks,
        });
        setActiveBlockId(generated.product.blocks[0]?.id ?? null);
      }
    } finally {
      setTemplateSwitching(false);
    }
  };

  const handleFileUpload = async (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file);
      onLoaded(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    }
  };

  const renderBlockInspector = (block: PageBlock) => {
    switch (block.type) {
      case 'scalev-hero':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Kicker / Eyebrow</label>
              <input
                type="text"
                value={block.eyebrow ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, eyebrow: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Headline Utama</label>
              <textarea
                rows={2}
                style={{ minHeight: '64px' }}
                value={block.headline ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, headline: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Subheadline</label>
              <textarea
                rows={3}
                style={{ minHeight: '76px' }}
                value={block.subheadline ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, subheadline: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Pain Points Hero (1 poin per baris)</label>
              <textarea
                rows={4}
                style={{ minHeight: '96px' }}
                value={(block.painBullets ?? []).join('\n')}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({
                    ...b,
                    painBullets: e.target.value.split('\n'),
                  }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Gambar Mockup Hero (URL atau Upload)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://... atau /src/assets/..."
                  value={block.heroImageUrl ?? ''}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({ ...b, heroImageUrl: e.target.value }))
                  }
                />
                <label className="btn btn-ghost py-2 px-3 text-xs shrink-0 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e.target.files?.[0], (dataUrl) =>
                        updateBlock(block.id, (b) => ({ ...b, heroImageUrl: dataUrl }))
                      )
                    }
                  />
                </label>
              </div>
            </div>
            <div className="field m-0">
              <label>Teks Tombol Hero</label>
              <input
                type="text"
                value={block.heroCtaText ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, heroCtaText: e.target.value }))
                }
              />
            </div>
          </div>
        );

      case 'scalev-problems': {
        const problems = block.problems ?? [];
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Judul Section Masalah</label>
              <input
                type="text"
                value={block.sectionTitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionTitle: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Subjudul</label>
              <textarea
                rows={2}
                style={{ minHeight: '60px' }}
                value={block.sectionSubtitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionSubtitle: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Daftar Masalah ({problems.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      problems: [
                        ...(b.problems ?? []),
                        {
                          id: createBlockId('prob'),
                          title: 'Kendala Baru',
                          detail: 'Jelaskan kendala spesifik yang sering dialami audiens.',
                        },
                      ],
                    }))
                  }
                  className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer"
                >
                  + Tambah Masalah
                </button>
              </div>
              {problems.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="rounded-lg border border-white/10 bg-white/[0.02] p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      className="flex-1 text-xs"
                      value={p.title}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          problems: (b.problems ?? []).map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          problems: (b.problems ?? []).filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Hapus masalah"
                      className="text-rose-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    style={{ minHeight: '50px' }}
                    value={p.detail}
                    onChange={(e) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        problems: (b.problems ?? []).map((item, i) =>
                          i === idx ? { ...item, detail: e.target.value } : item
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'scalev-cta-bar':
      case 'cta':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Teks Tombol CTA</label>
              <input
                type="text"
                value={block.ctaLabel ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, ctaLabel: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Catatan Singkat di Bawah Tombol</label>
              <input
                type="text"
                value={block.ctaSubtext ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, ctaSubtext: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="field m-0">
                <label>Aksi Tombol</label>
                <select
                  value={block.ctaAction ?? 'scroll-pricing'}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      ctaAction: e.target.value as PageBlock['ctaAction'],
                    }))
                  }
                >
                  <option value="scroll-pricing">Scroll ke Box Harga</option>
                  <option value="external">Link URL (Lynk.id)</option>
                  <option value="whatsapp">Chat WhatsApp</option>
                </select>
              </div>
              <div className="field m-0">
                <label>Gaya Warna</label>
                <select
                  value={block.ctaStyle ?? 'red'}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      ctaStyle: e.target.value as PageBlock['ctaStyle'],
                    }))
                  }
                >
                  <option value="red">Merah Kontras (Scalev)</option>
                  <option value="primary">Gradien Tema Utama</option>
                  <option value="whatsapp">Hijau WhatsApp</option>
                  <option value="outline">Garis Tipis (Outline)</option>
                </select>
              </div>
            </div>
            {(block.ctaAction ?? 'scroll-pricing') === 'external' && (
              <div className="field m-0">
                <label>URL Tujuan</label>
                <input
                  type="url"
                  placeholder="https://lynk.id/nymousex/..."
                  value={block.ctaUrl ?? draft.checkoutUrl}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({ ...b, ctaUrl: e.target.value }))
                  }
                />
              </div>
            )}
          </div>
        );

      case 'scalev-benefits': {
        const benefits = block.benefits ?? [];
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Judul Section</label>
              <input
                type="text"
                value={block.sectionTitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionTitle: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Subjudul</label>
              <input
                type="text"
                value={block.sectionSubtitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionSubtitle: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Daftar Modul / Benefit ({benefits.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      benefits: [
                        ...(b.benefits ?? []),
                        {
                          id: createBlockId('ben'),
                          title: 'Benefit / Modul Baru',
                          detail: 'Ringkasan manfaat yang didapat pembeli.',
                        },
                      ],
                    }))
                  }
                  className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer"
                >
                  + Tambah Benefit
                </button>
              </div>
              {benefits.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="rounded-lg border border-white/10 bg-white/[0.02] p-2.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          benefits: (b.benefits ?? []).map((x, i) =>
                            i === idx ? { ...x, title: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          benefits: (b.benefits ?? []).filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Hapus benefit"
                      className="text-rose-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    style={{ minHeight: '48px' }}
                    value={item.detail}
                    onChange={(e) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        benefits: (b.benefits ?? []).map((x, i) =>
                          i === idx ? { ...x, detail: e.target.value } : x
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'scalev-bonuses': {
        const bonuses = block.bonuses ?? [];
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Judul Bonus</label>
              <input
                type="text"
                value={block.sectionTitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionTitle: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Kartu Bonus ({bonuses.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      bonuses: [
                        ...(b.bonuses ?? []),
                        {
                          id: createBlockId('bonus'),
                          title: 'Bonus Eksklusif Baru',
                          description: 'Deskripsi singkat manfaat bonus ini.',
                          valueAmount: 149000,
                          badgeLabel: `BONUS #${(b.bonuses?.length ?? 0) + 1}`,
                        },
                      ],
                    }))
                  }
                  className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer"
                >
                  + Tambah Bonus
                </button>
              </div>
              {bonuses.map((bonus, idx) => (
                <div
                  key={bonus.id || idx}
                  className="rounded-lg border border-white/10 bg-white/[0.02] p-2.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Judul bonus"
                      value={bonus.title}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          bonuses: (b.bonuses ?? []).map((x, i) =>
                            i === idx ? { ...x, title: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          bonuses: (b.bonuses ?? []).filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Hapus bonus"
                      className="text-rose-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Label (BONUS #1)"
                      value={bonus.badgeLabel ?? ''}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          bonuses: (b.bonuses ?? []).map((x, i) =>
                            i === idx ? { ...x, badgeLabel: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <input
                      type="number"
                      placeholder="Nilai Rp"
                      value={bonus.valueAmount}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          bonuses: (b.bonuses ?? []).map((x, i) =>
                            i === idx ? { ...x, valueAmount: Number(e.target.value) || 0 } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    style={{ minHeight: '48px' }}
                    value={bonus.description}
                    onChange={(e) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        bonuses: (b.bonuses ?? []).map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="URL gambar bonus (opsional)"
                      value={bonus.imageUrl ?? ''}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          bonuses: (b.bonuses ?? []).map((x, i) =>
                            i === idx ? { ...x, imageUrl: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <label className="btn btn-ghost py-2 px-3 text-xs shrink-0 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], (dataUrl) =>
                            updateBlock(block.id, (b) => ({
                              ...b,
                              bonuses: (b.bonuses ?? []).map((x, i) =>
                                i === idx ? { ...x, imageUrl: dataUrl } : x
                              ),
                            }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'scalev-testimonials': {
        const testimonials = block.testimonials ?? [];
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Judul Testimoni</label>
              <input
                type="text"
                value={block.sectionTitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionTitle: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Catatan Total Nilai Produk</label>
              <textarea
                rows={2}
                style={{ minHeight: '56px' }}
                value={block.totalValueNote ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, totalValueNote: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Testimoni ({testimonials.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      testimonials: [
                        ...(b.testimonials ?? []),
                        {
                          id: createBlockId('testi'),
                          name: 'Nama Pembeli',
                          role: 'Kreator Digital',
                          quote: 'Materi sangat jelas dan langsung bisa dipraktikkan.',
                          resultTag: 'Pembeli Terverifikasi',
                          rating: 5,
                        },
                      ],
                    }))
                  }
                  className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer"
                >
                  + Tambah Testimoni
                </button>
              </div>
              {testimonials.map((t, idx) => (
                <div
                  key={t.id || idx}
                  className="rounded-lg border border-white/10 bg-white/[0.02] p-2.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Nama"
                      value={t.name}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          testimonials: (b.testimonials ?? []).map((x, i) =>
                            i === idx ? { ...x, name: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      placeholder="Profesi"
                      value={t.role}
                      onChange={(e) =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          testimonials: (b.testimonials ?? []).map((x, i) =>
                            i === idx ? { ...x, role: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, (b) => ({
                          ...b,
                          testimonials: (b.testimonials ?? []).filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Hapus testimoni"
                      className="text-rose-300 p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    style={{ minHeight: '52px' }}
                    value={t.quote}
                    onChange={(e) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        testimonials: (b.testimonials ?? []).map((x, i) =>
                          i === idx ? { ...x, quote: e.target.value } : x
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'scalev-pricing':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Judul Box Harga</label>
              <input
                type="text"
                value={block.sectionTitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionTitle: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="field m-0">
                <label>Total Nilai (Rp)</label>
                <input
                  type="number"
                  value={block.totalValueAmount ?? 599000}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      totalValueAmount: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="field m-0">
                <label>Harga Coret (Rp)</label>
                <input
                  type="number"
                  value={block.priceOriginal ?? draft.priceOriginal}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      priceOriginal: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="field m-0">
                <label>Harga Promo (Rp)</label>
                <input
                  type="number"
                  value={block.pricePromo ?? draft.pricePromo}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      pricePromo: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            </div>
            <div className="field m-0">
              <label>Teks Urgensi</label>
              <textarea
                rows={2}
                style={{ minHeight: '54px' }}
                value={block.urgencyText ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, urgencyText: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Label Tombol Beli Utama</label>
              <input
                type="text"
                value={block.primaryCtaLabel ?? 'DAPATKAN DISKONNYA SEKARANG'}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, primaryCtaLabel: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Link Checkout Lynk.id</label>
              <input
                type="url"
                value={block.ctaUrl ?? draft.checkoutUrl}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, ctaUrl: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Label Tombol WhatsApp</label>
              <input
                type="text"
                value={block.whatsappCtaLabel ?? 'TANYA LEWAT WHATSAPP'}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, whatsappCtaLabel: e.target.value }))
                }
              />
            </div>
          </div>
        );

      case 'heading':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Eyebrow (Opsional)</label>
              <input
                type="text"
                value={block.eyebrow ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, eyebrow: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Teks Heading</label>
              <input
                type="text"
                value={block.text ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, text: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="field m-0">
                <label>Ukuran</label>
                <select
                  value={block.headingLevel ?? 'h2'}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      headingLevel: e.target.value as 'h2' | 'h3',
                    }))
                  }
                >
                  <option value="h2">Besar (H2)</option>
                  <option value="h3">Sedang (H3)</option>
                </select>
              </div>
              <div className="field m-0">
                <label>Perataan</label>
                <select
                  value={block.align ?? 'left'}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      align: e.target.value as 'left' | 'center',
                    }))
                  }
                >
                  <option value="left">Rata Kiri</option>
                  <option value="center">Rata Tengah</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 'text':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Isi Paragraf (pisahkan paragraf dengan Enter)</label>
              <textarea
                rows={4}
                style={{ minHeight: '96px' }}
                value={block.text ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, text: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Perataan</label>
              <select
                value={block.align ?? 'left'}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({
                    ...b,
                    align: e.target.value as 'left' | 'center',
                  }))
                }
              >
                <option value="left">Rata Kiri</option>
                <option value="center">Rata Tengah</option>
              </select>
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>URL Gambar atau Upload dari Perangkat</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://... atau upload"
                  value={block.imageUrl ?? ''}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({ ...b, imageUrl: e.target.value }))
                  }
                />
                <label className="btn btn-ghost py-2 px-3 text-xs shrink-0 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e.target.files?.[0], (dataUrl) =>
                        updateBlock(block.id, (b) => ({ ...b, imageUrl: dataUrl }))
                      )
                    }
                  />
                </label>
              </div>
            </div>
            <div className="field m-0">
              <label>Caption Gambar</label>
              <input
                type="text"
                value={block.imageCaption ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, imageCaption: e.target.value }))
                }
              />
            </div>
          </div>
        );

      case 'checklist':
        return (
          <div className="space-y-3">
            <div className="field m-0">
              <label>Judul Daftar</label>
              <input
                type="text"
                value={block.sectionTitle ?? ''}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({ ...b, sectionTitle: e.target.value }))
                }
              />
            </div>
            <div className="field m-0">
              <label>Gaya Ikon</label>
              <select
                value={block.bulletStyle ?? 'check'}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({
                    ...b,
                    bulletStyle: e.target.value as 'check' | 'dot',
                  }))
                }
              >
                <option value="check">Centang Hijau</option>
                <option value="dot">Bullet Titik</option>
              </select>
            </div>
            <div className="field m-0">
              <label>Isi Daftar (1 item per baris)</label>
              <textarea
                rows={4}
                style={{ minHeight: '92px' }}
                value={(block.items ?? []).join('\n')}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({
                    ...b,
                    items: e.target.value.split('\n'),
                  }))
                }
              />
            </div>
          </div>
        );

      case 'divider':
        return (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="field m-0">
              <label>Tinggi Spacer</label>
              <select
                value={block.dividerSize ?? 'md'}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({
                    ...b,
                    dividerSize: e.target.value as 'sm' | 'md' | 'lg',
                  }))
                }
              >
                <option value="sm">Kecil</option>
                <option value="md">Sedang</option>
                <option value="lg">Besar</option>
              </select>
            </div>
            <div className="field m-0">
              <label>Tampilkan Garis</label>
              <select
                value={block.showLine === false ? 'no' : 'yes'}
                onChange={(e) =>
                  updateBlock(block.id, (b) => ({
                    ...b,
                    showLine: e.target.value === 'yes',
                  }))
                }
              >
                <option value="yes">Ya, Garis Tipis</option>
                <option value="no">Spacer Kosong Saja</option>
              </select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      {/* Builder Top Action Bar */}
      <div className="admin-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="btn btn-ghost py-2 px-3.5 text-xs whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-slate-400">
              Page Builder · {draft.pageTemplate === 'scalev' ? 'Template Scalev' : 'Template Blog'}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              {draft.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Draft / Published */}
          <select
            aria-label="Status publikasi produk"
            value={draft.status}
            onChange={(e) => updateMeta('status', e.target.value as ProductStatus)}
            className="admin-compact-select text-xs font-semibold"
          >
            <option value="published">Published (Tayang)</option>
            <option value="draft">Draft (Disembunyikan)</option>
          </select>

          {/* Preview Device Toggle */}
          <div className="inline-flex rounded-lg border border-white/15 bg-white/[0.03] p-0.5">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                previewDevice === 'desktop'
                  ? 'bg-violet-400/20 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                previewDevice === 'mobile'
                  ? 'bg-violet-400/20 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onPreviewInStorefront(draft)}
            className="btn btn-ghost py-2 px-3.5 text-xs whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lihat di Toko</span>
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            className="btn btn-primary py-2 px-4 text-xs whitespace-nowrap"
          >
            {savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tersimpan</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simpan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Left Block Editor | Right Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL: Template, Product Meta & Ordered Blocks */}
        <div className="xl:col-span-5 space-y-4">
          {/* Template Switcher */}
          <div className="admin-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">Template Halaman</span>
              <span className="text-[11px] text-slate-400">Otomatis tersimpan</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={templateSwitching}
                onClick={() => handleSwitchTemplate('scalev')}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  draft.pageTemplate === 'scalev'
                    ? 'border-violet-400/60 bg-violet-400/15 text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">Landing Page (Scalev)</div>
                <div className="text-[10px] opacity-80 mt-0.5">
                  Hero, Masalah, Bonus, Harga
                </div>
              </button>
              <button
                type="button"
                disabled={templateSwitching}
                onClick={() => handleSwitchTemplate('blog')}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  draft.pageTemplate === 'blog'
                    ? 'border-violet-400/60 bg-violet-400/15 text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">Artikel / Blog Ringkas</div>
                <div className="text-[10px] opacity-80 mt-0.5">
                  Editorial bersih &amp; CTA
                </div>
              </button>
            </div>
          </div>

          {/* Collapsible Product Info & Dual-Theme Image Settings */}
          <div className="admin-surface overflow-hidden">
            <button
              type="button"
              onClick={() => setMetaExpanded((prev) => !prev)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-white">Info Produk &amp; Gambar Dual-Theme</div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {draft.category} · {formatRupiah(draft.pricePromo)}
                </div>
              </div>
              {metaExpanded ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {metaExpanded && (
              <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-3">
                <div className="field m-0">
                  <label>Judul Produk (Katalog)</label>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) => updateMeta('title', e.target.value)}
                  />
                </div>
                <div className="field m-0">
                  <label>Link Checkout Lynk.id</label>
                  <input
                    type="url"
                    value={draft.checkoutUrl}
                    onChange={(e) => updateMeta('checkoutUrl', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="field m-0">
                    <label>Kategori</label>
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        updateMeta('category', e.target.value as ManagedProduct['category'])
                      }
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field m-0">
                    <label>Harga Promo</label>
                    <input
                      type="number"
                      value={draft.pricePromo}
                      onChange={(e) => updateMeta('pricePromo', Number(e.target.value) || 0)}
                    />
                  </div>
                  <div className="field m-0">
                    <label>Harga Coret</label>
                    <input
                      type="number"
                      value={draft.priceOriginal}
                      onChange={(e) => updateMeta('priceOriginal', Number(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <div className="field m-0">
                  <label>Gambar Utama / Dark Mode (URL atau Upload)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={draft.darkImage ?? draft.imageUrl ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        commitDraft({ ...draft, imageUrl: val, darkImage: val });
                      }}
                    />
                    <label className="btn btn-ghost py-2 px-3 text-xs shrink-0 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], (dataUrl) =>
                            commitDraft({ ...draft, imageUrl: dataUrl, darkImage: dataUrl })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="field m-0">
                  <label>Gambar Khusus Light Mode (Opsional — Auto Crossfade)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Kosongkan untuk adaptasi filter matahari otomatis"
                      value={draft.lightImage ?? ''}
                      onChange={(e) => updateMeta('lightImage', e.target.value || undefined)}
                    />
                    <label className="btn btn-ghost py-2 px-3 text-xs shrink-0 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], (dataUrl) =>
                            updateMeta('lightImage', dataUrl)
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {uploadError}
            </div>
          )}

          {/* Ordered Block Stack */}
          <div className="admin-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                Susunan Blok Halaman ({draft.blocks.length})
              </span>
              <span className="text-[11px] text-slate-400">Klik blok untuk mengedit</span>
            </div>

            <div className="space-y-2">
              {draft.blocks.map((block, index) => {
                const isOpen = activeBlockId === block.id;
                return (
                  <div
                    key={block.id}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? 'border-violet-400/55 bg-violet-400/[0.07]'
                        : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveBlockId(isOpen ? null : block.id)}
                        className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                      >
                        <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-semibold text-white truncate">
                          {block.label || BLOCK_TYPE_LABELS[block.type]}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveBlock(index, -1)}
                          aria-label="Geser ke atas"
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === draft.blocks.length - 1}
                          onClick={() => moveBlock(index, 1)}
                          aria-label="Geser ke bawah"
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateBlock(index)}
                          aria-label="Duplikat blok"
                          className="p-1 text-slate-400 hover:text-cyan-300 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlock(block.id)}
                          aria-label="Hapus blok"
                          className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="px-3 pb-3.5 pt-2.5 border-t border-white/10">
                        {renderBlockInspector(block)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add New Block Toolbar */}
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah Blok Baru</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {QUICK_ADD_BLOCKS.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => addBlock(item.type)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] px-2.5 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Real-Time Live Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-6">
          <div className="admin-surface overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                Live Preview ({previewDevice === 'mobile' ? 'Mobile 390px' : 'Desktop'})
              </span>
              <span className="text-[11px] text-slate-400">
                Klik bagian mana saja untuk mengedit bloknya
              </span>
            </div>

            <div className="p-4 sm:p-5 max-h-[80vh] overflow-y-auto admin-preview-canvas">
              <div
                className={
                  previewDevice === 'mobile'
                    ? 'mx-auto w-full max-w-[390px] rounded-[28px] border-4 border-white/15 overflow-hidden shadow-2xl admin-mobile-frame'
                    : 'w-full'
                }
              >
                <ScalevPageRenderer
                  product={draft}
                  whatsappNumber={whatsappNumber}
                  previewDevice={previewDevice}
                  isEditorPreview
                  activeBlockId={activeBlockId}
                  onSelectBlock={(id) => setActiveBlockId(id)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
