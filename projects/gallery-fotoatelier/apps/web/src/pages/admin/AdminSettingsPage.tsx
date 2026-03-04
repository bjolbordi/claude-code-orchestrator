import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, RotateCcw, Globe, Share2, Type, DollarSign, Sparkles, ShoppingBag, Link2, Trash2, Plus, Ruler, Upload, Loader2, Home, X } from 'lucide-react';
import { useAdminStore } from '@/lib/admin-store';
import AdminBilingualInput from '@/components/admin/AdminBilingualInput';
import AdminConfirmDialog from '@/components/admin/AdminConfirmDialog';
import toast from 'react-hot-toast';
import { compressImage, formatBytes } from '@/lib/image-utils';
import type { SiteSettings, BilingualText, ShopSettings, ShareButtons } from '@/types';
import { detectPlatform } from '@/components/SocialSidebar';

const INPUT_CLS = "w-full px-4 py-3 bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-sm font-medium outline-none focus:border-black/20 dark:focus:border-white/20 transition-all placeholder:text-black/20 dark:placeholder:text-white/20";
const LABEL_CLS = "block text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2";

const SectionHeader: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
  <div className="flex items-center gap-2 mb-4 pt-2">
    <div className="w-8 h-8 rounded-lg bg-black/[0.03] dark:bg-white/[0.03] flex items-center justify-center">{icon}</div>
    <h3 className="text-[11px] font-bold uppercase tracking-[0.15em]">{title}</h3>
  </div>
);

const EMPTY_BIL: BilingualText = { en: '', ka: '' };

const AdminSettingsPage: React.FC = () => {
  const settings = useAdminStore((s) => s.settings);
  const updateSettings = useAdminStore((s) => s.updateSettings);
  const resetToMockData = useAdminStore((s) => s.resetToMockData);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Defensive: all nested accesses use optional chaining + fallbacks
  const s = settings ?? {} as SiteSettings;
  const social = s.socialLinks ?? { instagram: '', facebook: '', behance: '', pinterest: '' };
  const frame = s.frameMultipliers ?? { black: 1.15, white: 1.15, custom: 1.0 };
  const hero = s.heroContent ?? { title: 'FOTOATELIER', subtitle: EMPTY_BIL };
  const shop = s.shopSettings ?? { visibleFilters: { category: true, size: true, rarity: true, priceRange: true }, defaultSort: 'recommended' as const, defaultGridColumns: 3 as const };
  const filters = shop.visibleFilters ?? { category: true, size: true, rarity: true, priceRange: true };
  const banner = shop.saleBanner;
  const share = s.shareButtons;
  const limits = s.fieldLimits ?? { title: 80, shortDescription: 200, description: 2000, excerpt: 300 };

  const [galleryName, setGalleryName] = useState<BilingualText>(s.galleryName ?? EMPTY_BIL);
  const [galleryDescription, setGalleryDescription] = useState<BilingualText>(s.galleryDescription ?? EMPTY_BIL);
  const [instagram, setInstagram] = useState(social.instagram ?? '');
  const [facebook, setFacebook] = useState(social.facebook ?? '');
  const [behance, setBehance] = useState(social.behance ?? '');
  const [pinterest, setPinterest] = useState(social.pinterest ?? '');
  const [footerText, setFooterText] = useState<BilingualText>(s.footerText ?? EMPTY_BIL);
  const [shippingThreshold, setShippingThreshold] = useState<number | string>(s.shippingThreshold ?? 50000);
  const [taxPercentage, setTaxPercentage] = useState<number | string>(s.taxPercentage ?? 18);
  const [blackMultiplier, setBlackMultiplier] = useState<number | string>(frame.black ?? 1.15);
  const [whiteMultiplier, setWhiteMultiplier] = useState<number | string>(frame.white ?? 1.15);
  const [customMultiplier, setCustomMultiplier] = useState<number | string>(frame.custom ?? 1.0);
  const [heroTitle, setHeroTitle] = useState(hero.title ?? 'FOTOATELIER');
  const [heroSubtitle, setHeroSubtitle] = useState<BilingualText>(hero.subtitle ?? EMPTY_BIL);

  // Shop settings
  const [filterCategory, setFilterCategory] = useState(filters.category ?? true);
  const [filterSize, setFilterSize] = useState(filters.size ?? true);
  const [filterRarity, setFilterRarity] = useState(filters.rarity ?? true);
  const [filterPrice, setFilterPrice] = useState(filters.priceRange ?? true);
  const [defaultSort, setDefaultSort] = useState(shop.defaultSort ?? 'recommended');
  const [defaultGrid, setDefaultGrid] = useState<2 | 3 | 4>(shop.defaultGridColumns ?? 3);
  const [saleBannerEnabled, setSaleBannerEnabled] = useState(banner?.enabled ?? false);
  const [saleBannerTextEn, setSaleBannerTextEn] = useState(banner?.text?.en ?? '');
  const [saleBannerTextKa, setSaleBannerTextKa] = useState(banner?.text?.ka ?? '');
  const [saleBannerBg, setSaleBannerBg] = useState(banner?.backgroundColor ?? '#000000');
  const [saleBannerColor, setSaleBannerColor] = useState(banner?.textColor ?? '#ffffff');

  // Share button visibility
  const [shareFacebook, setShareFacebook] = useState(share?.facebook ?? true);
  const [shareTwitter, setShareTwitter] = useState(share?.twitter ?? true);
  const [sharePinterest, setSharePinterest] = useState(share?.pinterest ?? true);
  const [shareWhatsapp, setShareWhatsapp] = useState(share?.whatsapp ?? true);
  const [shareTelegram, setShareTelegram] = useState(share?.telegram ?? true);
  const [shareCopyLink, setShareCopyLink] = useState(share?.copyLink ?? true);

  // Field limits
  const [limitTitle, setLimitTitle] = useState<number | string>(limits.title);
  const [limitShortDesc, setLimitShortDesc] = useState<number | string>(limits.shortDescription);
  const [limitDesc, setLimitDesc] = useState<number | string>(limits.description);
  const [limitExcerpt, setLimitExcerpt] = useState<number | string>(limits.excerpt);

  // Home About Section
  const about = s.homeAboutSection ?? { label: EMPTY_BIL, title: EMPTY_BIL, description: EMPTY_BIL, image: '' };
  const [aboutLabel, setAboutLabel] = useState<BilingualText>(about.label);
  const [aboutTitle, setAboutTitle] = useState<BilingualText>(about.title);
  const [aboutDescription, setAboutDescription] = useState<BilingualText>(about.description);
  const [aboutImage, setAboutImage] = useState(about.image);
  const [aboutImageLoading, setAboutImageLoading] = useState(false);
  const aboutFileRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sc = settings?.socialLinks ?? { instagram: '', facebook: '', behance: '', pinterest: '' };
    const fr = settings?.frameMultipliers ?? { black: 1.15, white: 1.15, custom: 1.0 };
    const hr = settings?.heroContent ?? { title: 'FOTOATELIER', subtitle: EMPTY_BIL };
    const sh = settings?.shopSettings ?? { visibleFilters: { category: true, size: true, rarity: true, priceRange: true }, defaultSort: 'recommended' as const, defaultGridColumns: 3 as const };
    const fl = sh.visibleFilters ?? { category: true, size: true, rarity: true, priceRange: true };
    const bn = sh.saleBanner;
    const sb = settings?.shareButtons;

    setGalleryName(settings?.galleryName ?? EMPTY_BIL);
    setGalleryDescription(settings?.galleryDescription ?? EMPTY_BIL);
    setInstagram(sc.instagram ?? '');
    setFacebook(sc.facebook ?? '');
    setBehance(sc.behance ?? '');
    setPinterest(sc.pinterest ?? '');
    setFooterText(settings?.footerText ?? EMPTY_BIL);
    setShippingThreshold(settings?.shippingThreshold ?? 50000);
    setTaxPercentage(settings?.taxPercentage ?? 18);
    setBlackMultiplier(fr.black ?? 1.15);
    setWhiteMultiplier(fr.white ?? 1.15);
    setCustomMultiplier(fr.custom ?? 1.0);
    setHeroTitle(hr.title ?? 'FOTOATELIER');
    setHeroSubtitle(hr.subtitle ?? EMPTY_BIL);
    setFilterCategory(fl.category ?? true);
    setFilterSize(fl.size ?? true);
    setFilterRarity(fl.rarity ?? true);
    setFilterPrice(fl.priceRange ?? true);
    setDefaultSort(sh.defaultSort ?? 'recommended');
    setDefaultGrid(sh.defaultGridColumns ?? 3);
    setSaleBannerEnabled(bn?.enabled ?? false);
    setSaleBannerTextEn(bn?.text?.en ?? '');
    setSaleBannerTextKa(bn?.text?.ka ?? '');
    setSaleBannerBg(bn?.backgroundColor ?? '#000000');
    setSaleBannerColor(bn?.textColor ?? '#ffffff');
    setShareFacebook(sb?.facebook ?? true);
    setShareTwitter(sb?.twitter ?? true);
    setSharePinterest(sb?.pinterest ?? true);
    setShareWhatsapp(sb?.whatsapp ?? true);
    setShareTelegram(sb?.telegram ?? true);
    setShareCopyLink(sb?.copyLink ?? true);
    const lm = settings?.fieldLimits ?? { title: 80, shortDescription: 200, description: 2000, excerpt: 300 };
    setLimitTitle(lm.title);
    setLimitShortDesc(lm.shortDescription);
    setLimitDesc(lm.description);
    setLimitExcerpt(lm.excerpt);
    const ab = settings?.homeAboutSection ?? { label: EMPTY_BIL, title: EMPTY_BIL, description: EMPTY_BIL, image: '' };
    setAboutLabel(ab.label);
    setAboutTitle(ab.title);
    setAboutDescription(ab.description);
    setAboutImage(ab.image);
  }, [settings]);

  const handleSave = (): void => {
    const shopSettings: ShopSettings = {
      visibleFilters: { category: filterCategory, size: filterSize, rarity: filterRarity, priceRange: filterPrice },
      defaultSort,
      defaultGridColumns: defaultGrid,
      saleBanner: {
        enabled: saleBannerEnabled,
        text: { en: saleBannerTextEn, ka: saleBannerTextKa || saleBannerTextEn },
        backgroundColor: saleBannerBg,
        textColor: saleBannerColor,
      },
    };
    const shareButtonsConfig: ShareButtons = {
      facebook: shareFacebook,
      twitter: shareTwitter,
      pinterest: sharePinterest,
      whatsapp: shareWhatsapp,
      telegram: shareTelegram,
      copyLink: shareCopyLink,
    };
    const updated: SiteSettings = {
      galleryName, galleryDescription,
      socialLinks: { instagram, facebook, behance, pinterest },
      footerText, shippingThreshold: Number(shippingThreshold || 0), taxPercentage: Number(taxPercentage || 0),
      frameMultipliers: { black: Number(blackMultiplier || 0), white: Number(whiteMultiplier || 0), custom: Number(customMultiplier || 0) },
      heroContent: { title: heroTitle, subtitle: heroSubtitle },
      homeAboutSection: { label: aboutLabel, title: aboutTitle, description: aboutDescription, image: aboutImage },
      shareButtons: shareButtonsConfig,
      shopSettings,
      fieldLimits: {
        title: Number(limitTitle) || 80,
        shortDescription: Number(limitShortDesc) || 200,
        description: Number(limitDesc) || 2000,
        excerpt: Number(limitExcerpt) || 300,
      },
    };
    updateSettings(updated);
    toast.success('Settings saved');
  };

  const handleReset = (): void => {
    resetToMockData();
    toast.success('All data reset to defaults');
    setShowResetConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-syncopate font-bold tracking-tighter">Settings</h1>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-black/20 dark:text-white/20">Site configuration</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="bg-white dark:bg-black border border-black/[0.04] dark:border-white/[0.04] rounded-2xl p-6 space-y-6">
        <div>
          <SectionHeader icon={<Globe size={14} className="text-black/40 dark:text-white/40" />} title="Gallery Information" />
          <div className="space-y-4">
            <AdminBilingualInput label="Gallery Name" value={galleryName} onChange={setGalleryName} placeholder="Gallery name" />
            <AdminBilingualInput label="Gallery Description" value={galleryDescription} onChange={setGalleryDescription} textarea placeholder="Short gallery description" />
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<Share2 size={14} className="text-black/40 dark:text-white/40" />} title="Social Links" />
          <p className="text-[9px] text-black/25 dark:text-white/25 mb-3 -mt-2">Paste any social media URL — the platform icon is auto-detected</p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: instagram, setter: setInstagram, idx: 1 },
              { value: facebook, setter: setFacebook, idx: 2 },
              { value: behance, setter: setBehance, idx: 3 },
              { value: pinterest, setter: setPinterest, idx: 4 },
            ].map((slot) => {
              const detected = slot.value.trim() ? detectPlatform(slot.value) : null;
              return (
                <div key={slot.idx}>
                  <label className={LABEL_CLS}>
                    <span className="flex items-center gap-2">
                      Social Link {slot.idx}
                      {detected && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/[0.08] text-[8px] font-bold text-black/60 dark:text-white/60 normal-case tracking-normal">
                          <span className="w-3 h-3 flex-shrink-0 [&>svg]:w-3 [&>svg]:h-3">{detected.icon}</span>
                          {detected.name}
                        </span>
                      )}
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      value={slot.value}
                      onChange={(e) => slot.setter(e.target.value)}
                      placeholder="https://..."
                      className={INPUT_CLS}
                    />
                    {slot.value.trim() && (
                      <button
                        type="button"
                        onClick={() => slot.setter('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-black/20 dark:text-white/20 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<Link2 size={14} className="text-black/40 dark:text-white/40" />} title="Share Buttons (Product Page)" />
          <p className="text-[9px] text-black/25 dark:text-white/25 mb-3 -mt-2">Control which social share buttons appear on artwork detail pages</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Facebook', value: shareFacebook, setter: setShareFacebook },
              { label: 'X (Twitter)', value: shareTwitter, setter: setShareTwitter },
              { label: 'Pinterest', value: sharePinterest, setter: setSharePinterest },
              { label: 'WhatsApp', value: shareWhatsapp, setter: setShareWhatsapp },
              { label: 'Telegram', value: shareTelegram, setter: setShareTelegram },
              { label: 'Copy Link', value: shareCopyLink, setter: setShareCopyLink },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between px-4 py-3 bg-black/[0.02] dark:bg-white/[0.02] rounded-xl">
                <span className="text-[11px] font-medium">{s.label}</span>
                <button
                  type="button"
                  onClick={() => s.setter(!s.value)}
                  className={`relative w-10 rounded-full transition-all ${s.value ? 'bg-black dark:bg-white' : 'bg-black/[0.08] dark:bg-white/[0.1]'}`}
                  style={{ height: 22 }}
                >
                  <span className={`absolute top-0.5 rounded-full transition-all ${s.value ? 'left-[18px] bg-white dark:bg-black' : 'left-0.5 bg-white dark:bg-black'}`} style={{ width: 18, height: 18 }} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<Type size={14} className="text-black/40 dark:text-white/40" />} title="Footer Text" />
          <AdminBilingualInput label="Footer Text" value={footerText} onChange={setFooterText} placeholder="Footer copyright text" />
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<DollarSign size={14} className="text-black/40 dark:text-white/40" />} title="Pricing" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Free Shipping Threshold (cents)</label>
              <input type="number" value={shippingThreshold} onChange={(e) => setShippingThreshold(e.target.value === '' ? '' : Number(e.target.value))} className={INPUT_CLS} />
              <p className="text-[9px] text-black/25 dark:text-white/25 mt-1">Currently: {(Number(shippingThreshold || 0) / 100).toLocaleString()} USD</p>
            </div>
            <div>
              <label className={LABEL_CLS}>Tax Percentage (%)</label>
              <input type="number" value={taxPercentage} onChange={(e) => setTaxPercentage(e.target.value === '' ? '' : Number(e.target.value))} step="0.1" className={INPUT_CLS} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div><label className={LABEL_CLS}>Black Frame Multiplier</label><input type="number" value={blackMultiplier} onChange={(e) => setBlackMultiplier(e.target.value === '' ? '' : Number(e.target.value))} step="0.01" className={INPUT_CLS} /></div>
            <div><label className={LABEL_CLS}>White Frame Multiplier</label><input type="number" value={whiteMultiplier} onChange={(e) => setWhiteMultiplier(e.target.value === '' ? '' : Number(e.target.value))} step="0.01" className={INPUT_CLS} /></div>
            <div><label className={LABEL_CLS}>Custom Frame Multiplier</label><input type="number" value={customMultiplier} onChange={(e) => setCustomMultiplier(e.target.value === '' ? '' : Number(e.target.value))} step="0.01" className={INPUT_CLS} /></div>
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<Sparkles size={14} className="text-black/40 dark:text-white/40" />} title="Hero Content" />
          <div className="space-y-4">
            <div><label className={LABEL_CLS}>Hero Title</label><input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} placeholder="e.g. FOTOATELIER" className={INPUT_CLS} /></div>
            <AdminBilingualInput label="Hero Subtitle" value={heroSubtitle} onChange={setHeroSubtitle} placeholder="Gallery tagline" />
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<Home size={14} className="text-black/40 dark:text-white/40" />} title="Home — About Section" />
          <p className="text-[9px] text-black/25 dark:text-white/25 mb-3 -mt-2">The &ldquo;Fine Art Photography&rdquo; block on the homepage</p>
          <div className="space-y-4">
            <AdminBilingualInput label="Label (small text)" value={aboutLabel} onChange={setAboutLabel} placeholder="e.g. Gallery Fotoatelier" />
            <AdminBilingualInput label="Title" value={aboutTitle} onChange={setAboutTitle} placeholder="e.g. FINE ART PHOTOGRAPHY" />
            <AdminBilingualInput label="Description" value={aboutDescription} onChange={setAboutDescription} textarea placeholder="Gallery description paragraph" />

            {/* Image upload */}
            <div>
              <label className={LABEL_CLS}>Section Image</label>
              <div className="flex items-start gap-4">
                <div
                  onClick={() => !aboutImageLoading && aboutFileRef.current?.click()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files[0];
                    if (f) {
                      setAboutImageLoading(true);
                      compressImage(f).then(({ dataUrl, originalSize, compressedSize }) => {
                        setAboutImage(dataUrl);
                        toast.success(`Compressed: ${formatBytes(originalSize)} → ${formatBytes(compressedSize)}`);
                      }).catch(() => toast.error('Failed to process image')).finally(() => setAboutImageLoading(false));
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  className="w-28 h-28 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-dashed border-black/[0.1] dark:border-white/[0.1] flex-shrink-0 overflow-hidden flex items-center justify-center cursor-pointer hover:border-black/20 dark:hover:border-white/20 transition-all"
                >
                  {aboutImageLoading ? (
                    <Loader2 size={18} className="text-black/25 dark:text-white/25 animate-spin" />
                  ) : aboutImage ? (
                    <img src={aboutImage} alt="About section" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <Upload size={18} className="text-black/15 dark:text-white/15 mx-auto mb-1" />
                      <span className="text-[8px] font-bold uppercase tracking-wider text-black/20 dark:text-white/20">Upload</span>
                    </div>
                  )}
                  <input
                    ref={aboutFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setAboutImageLoading(true);
                        compressImage(f).then(({ dataUrl, originalSize, compressedSize }) => {
                          setAboutImage(dataUrl);
                          toast.success(`Compressed: ${formatBytes(originalSize)} → ${formatBytes(compressedSize)}`);
                        }).catch(() => toast.error('Failed to process image')).finally(() => setAboutImageLoading(false));
                      }
                      e.target.value = '';
                    }}
                  />
                </div>
                <div className="flex-1 space-y-2">
                  {aboutImage ? (
                    <div className="flex items-center gap-2">
                      <span className={INPUT_CLS + ' flex-1 text-black/40 dark:text-white/40 text-[11px] truncate'}>
                        {aboutImage.startsWith('data:') ? '(uploaded file)' : aboutImage}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAboutImage('')}
                        className="px-3 py-2 text-[8px] font-bold uppercase tracking-wider text-red-500 hover:bg-red-500/5 rounded-lg transition-all shrink-0"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={aboutImage}
                      onChange={(e) => setAboutImage(e.target.value)}
                      placeholder="https://... or click to upload"
                      className={INPUT_CLS}
                    />
                  )}
                  <p className="text-[8px] text-black/20 dark:text-white/20">Click or drag & drop an image. If empty, a decorative animation will be shown.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        <div>
          <SectionHeader icon={<Ruler size={14} className="text-black/40 dark:text-white/40" />} title="Field Character Limits" />
          <p className="text-[9px] text-black/25 dark:text-white/25 mb-3 -mt-2">Control maximum character counts for text fields across all admin editors</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className={LABEL_CLS}>Title</label>
              <input type="number" value={limitTitle} onChange={(e) => setLimitTitle(e.target.value === '' ? '' : Number(e.target.value))} min={10} max={500} className={INPUT_CLS} />
              <p className="text-[8px] text-black/20 dark:text-white/20 mt-1">Artwork, artist, exhibition names</p>
            </div>
            <div>
              <label className={LABEL_CLS}>Short Description</label>
              <input type="number" value={limitShortDesc} onChange={(e) => setLimitShortDesc(e.target.value === '' ? '' : Number(e.target.value))} min={50} max={1000} className={INPUT_CLS} />
              <p className="text-[8px] text-black/20 dark:text-white/20 mt-1">Preview texts, short bios</p>
            </div>
            <div>
              <label className={LABEL_CLS}>Description</label>
              <input type="number" value={limitDesc} onChange={(e) => setLimitDesc(e.target.value === '' ? '' : Number(e.target.value))} min={100} max={10000} className={INPUT_CLS} />
              <p className="text-[8px] text-black/20 dark:text-white/20 mt-1">Full descriptions, bios, content</p>
            </div>
            <div>
              <label className={LABEL_CLS}>Excerpt</label>
              <input type="number" value={limitExcerpt} onChange={(e) => setLimitExcerpt(e.target.value === '' ? '' : Number(e.target.value))} min={50} max={1000} className={INPUT_CLS} />
              <p className="text-[8px] text-black/20 dark:text-white/20 mt-1">News excerpts, summaries</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Shop Configuration */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="bg-white dark:bg-black border border-black/[0.04] dark:border-white/[0.04] rounded-2xl p-6 space-y-6">
        <SectionHeader icon={<ShoppingBag size={14} className="text-black/40 dark:text-white/40" />} title="Shop Configuration" />

        {/* Filter Visibility */}
        <div>
          <label className={LABEL_CLS}>Visible Filters</label>
          <p className="text-[9px] text-black/25 dark:text-white/25 mb-3 -mt-1">Toggle which filter sections appear in the shop sidebar</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Category', value: filterCategory, setter: setFilterCategory },
              { label: 'Size', value: filterSize, setter: setFilterSize },
              { label: 'Rarity', value: filterRarity, setter: setFilterRarity },
              { label: 'Price Range', value: filterPrice, setter: setFilterPrice },
            ].map((f) => (
              <div key={f.label} className="flex items-center justify-between px-4 py-3 bg-black/[0.02] dark:bg-white/[0.02] rounded-xl">
                <span className="text-[11px] font-medium">{f.label}</span>
                <button
                  type="button"
                  onClick={() => f.setter(!f.value)}
                  className={`relative w-10 h-5.5 rounded-full transition-all ${f.value ? 'bg-black dark:bg-white' : 'bg-black/[0.08] dark:bg-white/[0.1]'}`}
                >
                  <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full transition-all ${f.value ? 'left-[18px] bg-white dark:bg-black' : 'left-0.5 bg-white dark:bg-black'}`} style={{ width: 18, height: 18 }} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        {/* Default Sort & Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLS}>Default Sort</label>
            <select value={defaultSort} onChange={(e) => setDefaultSort(e.target.value as ShopSettings['defaultSort'])} className={INPUT_CLS}>
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Default Grid Columns</label>
            <div className="flex items-center gap-2 mt-1">
              {([2, 3, 4] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => setDefaultGrid(cols)}
                  className={`flex-1 py-3 text-[11px] font-bold rounded-xl transition-all ${
                    defaultGrid === cols
                      ? 'bg-black dark:bg-white text-white dark:text-black'
                      : 'bg-black/[0.03] dark:bg-white/[0.05] text-black/40 dark:text-white/40 hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                  }`}
                >
                  {cols}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-black/[0.04] dark:border-white/[0.04]" />

        {/* Sale Banner */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className={LABEL_CLS + ' mb-0'}>Sale Banner</label>
            <button
              type="button"
              onClick={() => setSaleBannerEnabled(!saleBannerEnabled)}
              className={`relative w-10 rounded-full transition-all ${saleBannerEnabled ? 'bg-black dark:bg-white' : 'bg-black/[0.08] dark:bg-white/[0.1]'}`}
              style={{ height: 22 }}
            >
              <span className={`absolute top-0.5 rounded-full transition-all ${saleBannerEnabled ? 'left-[18px] bg-white dark:bg-black' : 'left-0.5 bg-white dark:bg-black'}`} style={{ width: 18, height: 18 }} />
            </button>
          </div>
          {saleBannerEnabled && (
            <div className="space-y-3 p-4 bg-black/[0.02] dark:bg-white/[0.02] rounded-xl">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLS}>Banner Text (English)</label>
                  <input value={saleBannerTextEn} onChange={(e) => setSaleBannerTextEn(e.target.value)} placeholder="e.g. Summer Sale — 20% Off!" className={INPUT_CLS} />
                </div>
                <div>
                  <label className={LABEL_CLS}>Banner Text (Georgian)</label>
                  <input value={saleBannerTextKa} onChange={(e) => setSaleBannerTextKa(e.target.value)} placeholder="e.g. ზაფხულის ფასდაკლება" className={INPUT_CLS} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLS}>Background Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={saleBannerBg} onChange={(e) => setSaleBannerBg(e.target.value)} className="w-10 h-10 rounded-lg border border-black/10 dark:border-white/10 cursor-pointer" />
                    <input value={saleBannerBg} onChange={(e) => setSaleBannerBg(e.target.value)} className={INPUT_CLS} />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLS}>Text Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={saleBannerColor} onChange={(e) => setSaleBannerColor(e.target.value)} className="w-10 h-10 rounded-lg border border-black/10 dark:border-white/10 cursor-pointer" />
                    <input value={saleBannerColor} onChange={(e) => setSaleBannerColor(e.target.value)} className={INPUT_CLS} />
                  </div>
                </div>
              </div>
              {/* Preview */}
              <div className="mt-2">
                <label className={LABEL_CLS}>Preview</label>
                <div className="py-2.5 px-4 rounded-xl text-center text-[11px] font-bold uppercase tracking-[0.15em]" style={{ backgroundColor: saleBannerBg, color: saleBannerColor }}>
                  {saleBannerTextEn || 'Sale Banner Preview'}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <div className="flex items-center justify-between">
        <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 bg-black dark:bg-white text-white dark:text-black text-[10px] font-bold uppercase tracking-[0.15em] rounded-xl hover:opacity-90 transition-opacity">
          <Save size={14} /> Save Settings
        </button>
        <button onClick={() => setShowResetConfirm(true)} className="flex items-center gap-2 px-5 py-3 border border-red-500/20 text-red-500 text-[10px] font-bold uppercase tracking-[0.15em] rounded-xl hover:bg-red-500/5 transition-all">
          <RotateCcw size={14} /> Reset to Defaults
        </button>
      </div>

      <AdminConfirmDialog isOpen={showResetConfirm} onClose={() => setShowResetConfirm(false)} onConfirm={handleReset} title="Reset to Defaults" message="This will reset ALL data including artworks, artists, exhibitions, art fairs, team members, orders, and settings to their original defaults. This action cannot be undone." />
    </div>
  );
};

export default AdminSettingsPage;
