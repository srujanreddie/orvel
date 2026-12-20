import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Download, FileJson, Plus, Trash2, Upload, X } from 'lucide-react';
import { STANDARD_METAL_VARIANTS } from '../../data/catalog';
import { useStoreData } from '../../context/StoreDataContext';
import type { GeometryPreset, Product } from '../../types/store';

interface AtelierDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AtelierDataModal({ isOpen, onClose }: AtelierDataModalProps) {
  const { products, addProduct, importCatalogJson, clearCatalog } = useStoreData();
  const [tab, setTab] = useState<'form' | 'json'>('form');

  // Form state (strictly empty initial inputs—zero fake product defaults)
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [hallmark, setHallmark] = useState('925 Sterling Silver');
  const [weightGrams, setWeightGrams] = useState('');
  const [shortSpec, setShortSpec] = useState('');
  const [description, setDescription] = useState('');
  const [sizesInput, setSizesInput] = useState('42cm, 45cm, 50cm');
  const [geometryPreset, setGeometryPreset] =
    useState<GeometryPreset>('carabiner-chain');
  const [engravable, setEngravable] = useState(true);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [formFeedback, setFormFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  // JSON Importer state
  const [jsonText, setJsonText] = useState('');
  const [jsonFeedback, setJsonFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleImageFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 2);
    if (files.length === 0) return;
    Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ''));
            reader.readAsDataURL(file);
          }),
      ),
    ).then((urls) => {
      setUploadedImages(urls.filter(Boolean));
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(basePrice);
    const parsedSizes = sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (
      !name.trim() ||
      !sku.trim() ||
      !category.trim() ||
      !hallmark.trim() ||
      !shortSpec.trim() ||
      !description.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      parsedSizes.length === 0
    ) {
      setFormFeedback({
        type: 'error',
        message: 'Complete all required fields with a valid numeric base price and at least one size.',
      });
      return;
    }

    const newProduct: Product = {
      id: `${sku.trim().toLowerCase()}-${Date.now()}`,
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category: category.trim(),
      basePrice: numericPrice,
      hallmark: hallmark.trim(),
      weightGrams: weightGrams.trim() ? Number(weightGrams) : undefined,
      shortSpec: shortSpec.trim(),
      description: description.trim(),
      sizes: parsedSizes,
      metalVariants: STANDARD_METAL_VARIANTS,
      engravable,
      geometryPreset,
      images: uploadedImages,
    };

    addProduct(newProduct);
    setFormFeedback({
      type: 'success',
      message: `Registered "${newProduct.name}" (${newProduct.sku}) into live catalog.`,
    });
    setName('');
    setSku('');
    setCategory('');
    setBasePrice('');
    setWeightGrams('');
    setShortSpec('');
    setDescription('');
    setUploadedImages([]);
  };

  const handleJsonImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonText.trim()) {
      setJsonFeedback({ type: 'error', message: 'Paste a Product[] JSON array first.' });
      return;
    }
    const res = importCatalogJson(jsonText);
    if (res.ok) {
      setJsonFeedback({
        type: 'success',
        message: `Loaded ${res.count} validated ${res.count === 1 ? 'edition' : 'editions'}.`,
      });
    } else {
      setJsonFeedback({ type: 'error', message: res.error });
    }
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setJsonText(content);
      const res = importCatalogJson(content);
      if (res.ok) {
        setJsonFeedback({
          type: 'success',
          message: `Imported ${res.count} validated ${res.count === 1 ? 'edition' : 'editions'} from ${file.name}.`,
        });
      } else {
        setJsonFeedback({ type: 'error', message: res.error });
      }
    };
    reader.readAsText(file);
  };

  const downloadSchemaSkeleton = () => {
    const skeleton = [
      {
        id: '',
        sku: '',
        name: '',
        category: '',
        basePrice: 0,
        hallmark: '925 Sterling Silver',
        weightGrams: 0,
        shortSpec: '',
        description: '',
        sizes: ['45cm'],
        metalVariants: STANDARD_METAL_VARIANTS,
        engravable: true,
        geometryPreset: 'carabiner-chain',
        images: [],
      },
    ];
    const blob = new Blob([JSON.stringify(skeleton, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orvel-catalog-schema.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="importer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[88] bg-[#14121B]/48 backdrop-blur-[6px] flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="atelier-importer-title"
            data-testid="atelier-importer-modal"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl liquid-glass-modal text-[#14121B] overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#14121B]/12 flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#5B566B]">
                  ATELIER DATA STUDIO · {products.length} ACTIVE
                </p>
                <h2 id="atelier-importer-title" className="font-display text-2xl font-normal">
                  Catalog Registry Importer
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Atelier Importer"
                className="w-9 h-9 rounded-full glass-subtle-inner flex items-center justify-center hover:bg-[#14121B] hover:text-[#F8F6FC] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 pt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-full liquid-glass-inner">
                <button
                  type="button"
                  onClick={() => setTab('form')}
                  data-testid="importer-tab-form"
                  className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    tab === 'form'
                      ? 'bg-[#14121B] text-[#F8F6FC]'
                      : 'text-[#5B566B]'
                  }`}
                >
                  Register Edition
                </button>
                <button
                  type="button"
                  onClick={() => setTab('json')}
                  data-testid="importer-tab-json"
                  className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    tab === 'json'
                      ? 'bg-[#14121B] text-[#F8F6FC]'
                      : 'text-[#5B566B]'
                  }`}
                >
                  Import JSON Array
                </button>
              </div>

              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearCatalog();
                    setFormFeedback(null);
                    setJsonFeedback(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#5B566B] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset to Empty</span>
                </button>
              )}
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {tab === 'form' ? (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="imp-name" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Edition Name *
                      </label>
                      <input
                        id="imp-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter edition title"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                    <div>
                      <label htmlFor="imp-sku" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        SKU *
                      </label>
                      <input
                        id="imp-sku"
                        type="text"
                        required
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        placeholder="e.g. ORV-01"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm uppercase focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="imp-category" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Category *
                      </label>
                      <input
                        id="imp-category"
                        type="text"
                        required
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Chains / Rings"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                    <div>
                      <label htmlFor="imp-price" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Base Price (INR) *
                      </label>
                      <input
                        id="imp-price"
                        type="number"
                        min="0"
                        required
                        value={basePrice}
                        onChange={(e) => setBasePrice(e.target.value)}
                        placeholder="0"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm tabular-nums focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                    <div>
                      <label htmlFor="imp-weight" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Weight (g)
                      </label>
                      <input
                        id="imp-weight"
                        type="number"
                        min="0"
                        step="0.1"
                        value={weightGrams}
                        onChange={(e) => setWeightGrams(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm tabular-nums focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="imp-hallmark" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Hallmark *
                      </label>
                      <input
                        id="imp-hallmark"
                        type="text"
                        required
                        value={hallmark}
                        onChange={(e) => setHallmark(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                    <div>
                      <label htmlFor="imp-preset" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        3D Geometry Preset *
                      </label>
                      <select
                        id="imp-preset"
                        value={geometryPreset}
                        onChange={(e) => setGeometryPreset(e.target.value as GeometryPreset)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                      >
                        <option value="carabiner-chain">carabiner-chain</option>
                        <option value="crystal-cube">crystal-cube</option>
                        <option value="orbit-ring">orbit-ring</option>
                        <option value="facet-stud">facet-stud</option>
                        <option value="brushed-cuff">brushed-cuff</option>
                        <option value="chain-ring-set">chain-ring-set</option>
                        <option value="watch-dress">watch-dress</option>
                        <option value="watch-chrono">watch-chrono</option>
                        <option value="watch-tank">watch-tank</option>
                        <option value="watch-skeleton">watch-skeleton</option>
                        <option value="gold-herringbone">gold-herringbone</option>
                        <option value="gold-huggies">gold-huggies</option>
                        <option value="gold-signet">gold-signet</option>
                        <option value="gold-rope-bracelet">gold-rope-bracelet</option>
                        <option value="gold-medallion">gold-medallion</option>
                        <option value="gold-croissant-ring">gold-croissant-ring</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="imp-spec" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Short Spec *
                      </label>
                      <input
                        id="imp-spec"
                        type="text"
                        required
                        value={shortSpec}
                        onChange={(e) => setShortSpec(e.target.value)}
                        placeholder="Concise structural spec"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                    <div>
                      <label htmlFor="imp-sizes" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                        Sizes (comma separated) *
                      </label>
                      <input
                        id="imp-sizes"
                        type="text"
                        required
                        value={sizesInput}
                        onChange={(e) => setSizesInput(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="imp-desc" className="block text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                      Description *
                    </label>
                    <textarea
                      id="imp-desc"
                      rows={2}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Architectural material notes"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#14121B]/18 text-sm focus:outline-none focus:border-[#14121B]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-[#14121B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={engravable}
                        onChange={(e) => setEngravable(e.target.checked)}
                        className="accent-[#14121B] w-4 h-4"
                      />
                      <span>Enable Live 3D Clasp Engraving</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs text-[#5B566B] hover:text-[#14121B] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {uploadedImages.length > 0
                          ? `${uploadedImages.length} photo(s) attached`
                          : 'Attach Optional Photos'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageFiles}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {formFeedback && (
                    <p
                      className={`text-xs rounded-xl px-3.5 py-2.5 flex items-center gap-2 ${
                        formFeedback.type === 'error'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-[#ECE6F5] text-[#14121B] border border-[#14121B]/15'
                      }`}
                    >
                      {formFeedback.type === 'success' && (
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{formFeedback.message}</span>
                    </p>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="submit"
                      data-testid="submit-product-form-btn"
                      className="metallic-glint inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#272334] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Edition to Catalog</span>
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleJsonImport} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="glass-subtle-inner inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium cursor-pointer">
                      <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload .json File</span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleJsonFileUpload}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={downloadSchemaSkeleton}
                      className="inline-flex items-center gap-1.5 text-xs text-[#5B566B] hover:text-[#14121B] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download Schema Skeleton</span>
                    </button>
                  </div>

                  <div>
                    <label htmlFor="imp-json-textarea" className="sr-only">
                      Paste Product JSON array
                    </label>
                    <textarea
                      id="imp-json-textarea"
                      rows={9}
                      value={jsonText}
                      onChange={(e) => setJsonText(e.target.value)}
                      placeholder="Paste a validated Product[] JSON array..."
                      className="w-full p-4 rounded-2xl bg-white border border-[#14121B]/18 text-xs font-mono text-[#14121B] focus:outline-none focus:border-[#14121B]"
                    />
                  </div>

                  {jsonFeedback && (
                    <p
                      className={`text-xs rounded-xl px-3.5 py-2.5 ${
                        jsonFeedback.type === 'error'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-[#ECE6F5] text-[#14121B] border border-[#14121B]/15'
                      }`}
                    >
                      {jsonFeedback.message}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      data-testid="submit-json-import-btn"
                      className="metallic-glint px-6 py-3 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#272334] transition-colors cursor-pointer"
                    >
                      Validate & Load Catalog
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
