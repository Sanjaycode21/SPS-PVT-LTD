import React, { useEffect, useRef, useState, useMemo } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import productsData from '../data/products.json';
import { ProductItem } from '../types';
import { searchProducts } from '../utils/productSearch';
import { deliveryMessage, submitEnquiry } from '../utils/submitEnquiry';
import { reserveWhatsAppWindow, showWhatsAppDraft } from '../utils/whatsappDraft';

export const ProductsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [enquiryProduct, setEnquiryProduct] = useState<ProductItem | null>(null);
  const [previewStructure, setPreviewStructure] = useState<{ img: string; name: string; cas: string; item: ProductItem } | null>(null);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [sendingEnquiry, setSendingEnquiry] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [deliverySummary, setDeliverySummary] = useState('');
  const [whatsappUrl, setWhatsAppUrl] = useState('');
  const pendingWhatsApp = useRef<Window | null>(null);
  const enquiryRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    setEnquirySubmitted(false);
    setEnquiryError('');
    setSendingEnquiry(false);
    setWhatsAppUrl('');
    return () => {
      enquiryRequest.current?.abort();
      pendingWhatsApp.current?.close();
      pendingWhatsApp.current = null;
    };
  }, [enquiryProduct]);
  const isDialogOpen = Boolean(previewStructure || enquiryProduct);

  useEffect(() => {
    if (!isDialogOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setPreviewStructure(null);
      setEnquiryProduct(null);
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isDialogOpen]);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    quantity: '',
    message: ''
  });

  const categories = [
    'All',
    'Active Pharmaceutical Intermediates',
    'Speciality Molecules (OLEDs)',
    'Fine Chemicals & Cosmetic Intermediates',
    'Speciality Molecules & API Intermediates'
  ];

  const filteredProducts = useMemo(
    () => searchProducts(productsData as ProductItem[], searchQuery, selectedCategory),
    [searchQuery, selectedCategory],
  );

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryProduct || sendingEnquiry) return;
    const request = new AbortController();
    enquiryRequest.current = request;
    const timeout = window.setTimeout(() => request.abort(), 20000);
    setSendingEnquiry(true);
    setEnquiryError('');
    pendingWhatsApp.current = reserveWhatsAppWindow();
    try {
      const receipt = await submitEnquiry({
        source: 'product', ...formData, enquiryType: 'Product Quotation',
        product: { code: enquiryProduct.codeNo, name: enquiryProduct.name, cas: enquiryProduct.cas },
        website: String(new FormData(e.currentTarget as HTMLFormElement).get('website') || ''),
      }, request.signal);
      if (enquiryRequest.current !== request || request.signal.aborted) return;
      setEnquirySubmitted(true);
      setDeliverySummary(deliveryMessage(receipt));
      setWhatsAppUrl(receipt.whatsappUrl);
      showWhatsAppDraft(pendingWhatsApp.current, receipt.whatsappUrl);
      pendingWhatsApp.current = null;
      setFormData({ name: '', company: '', email: '', phone: '', quantity: '', message: '' });
    } catch {
      if (enquiryRequest.current === request) {
        pendingWhatsApp.current?.close();
        pendingWhatsApp.current = null;
        setEnquiryError('We could not send your enquiry. Please try again or contact us by phone or email.');
      }
    } finally {
      window.clearTimeout(timeout);
      if (enquiryRequest.current === request) {
        enquiryRequest.current = null;
        setSendingEnquiry(false);
      }
    }
  };

  return (
    <div className="w-full bg-[#F7F8F4]">
      {/* Horizontal catalogue overview */}
      <section aria-labelledby="catalogue-heading" className="py-10 lg:py-14 px-4 sm:px-8 lg:px-12 border-b border-[#123F32]/10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 bg-[#123F32] text-white">
          <div className="lg:col-span-4">
            <img
              src="/images/supplied/molecular-research.jpg"
              alt="Laboratory flask alongside molecular structure drawings"
              width={1024}
              height={491}
              className="w-full h-full aspect-[1024/491] lg:aspect-auto object-cover"
            />
          </div>
          <div className="lg:col-span-8 min-w-0 p-6 sm:p-8 lg:p-10">
            <h1 id="catalogue-heading" className="text-sm font-bold tracking-widest uppercase text-[#C5A65A] mb-3">
              Catalogue Specifications
            </h1>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-4">
              Custom Synthesis &amp; Intermediate Supply
            </h2>
            <p className="text-base text-white/80 leading-relaxed">
              Every product listed below includes its authentic chemical structure and is available for direct quotation, development batch reservation, or custom optimization under rigorous Quality by Design (QbD) control.
            </p>
            <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-white/80">
              <a href="mailto:info@shitalprathikshasciences.in" className="break-all hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C5A65A]">
                Inquiries: <strong className="text-white">info@shitalprathikshasciences.in</strong>
              </a>
              <span className="text-[#C5A65A] font-semibold">24h Turnaround</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SEARCH & FILTERING TOOLBAR (Asymmetrical Toolbar)
          ======================================================== */}
      <section className="py-4 sm:py-6 px-4 sm:px-8 lg:px-12 bg-white border-b border-[#123F32]/10 sticky top-[var(--site-header-height,97px)] z-30 shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
        <div className="max-w-[1440px] mx-auto space-y-4">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Search Input Field with Sharp Rectangular Geometry */}
            <div className="relative w-full flex-1 max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#123F32]/70 pointer-events-none" strokeWidth={1.75} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search products by code, name, CAS number, category, or application"
                aria-describedby="product-search-help"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by code, name, CAS number or application..."
                className="w-full pl-12 pr-16 py-3 bg-[#F7F8F4] border border-[#123F32]/25 text-[#26332E] text-xs sm:text-sm placeholder-[#26332E]/40 focus:outline-none focus:border-[#123F32] focus:ring-1 focus:ring-[#123F32] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs uppercase font-semibold text-[#26332E]/60 hover:text-[#123F32]"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Results count indicator */}
            <div className="text-xs text-[#26332E]/70 font-medium">
              Showing <span className="font-bold text-[#123F32]">{filteredProducts.length}</span> of {productsData.length} compounds
            </div>

          </div>

          <p id="product-search-help" className="text-sm text-[#26332E]/65">
            Search by product or application. Close spellings are included, with the closest matches first.
          </p>

          {/* Category Filter Pills (Sharp Rectangles) */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs uppercase font-bold tracking-wider text-[#26332E]/50 mr-2">
              Filter:
            </span>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold tracking-wide uppercase transition-colors ${
                    isSelected
                      ? 'bg-[#123F32] text-white border border-[#123F32]'
                      : 'bg-[#F7F8F4] text-[#26332E]/80 border border-[#123F32]/15 hover:border-[#123F32]/40'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* Product cards: structure, code, CAS, name, category, application, action */}
      <section aria-label="Product catalogue" className="py-10 lg:py-14 px-4 sm:px-8 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          {filteredProducts.length === 0 ? (
            <div className="p-8 sm:p-16 bg-white border border-[#123F32]/15 text-center space-y-4">
              <h3 className="text-xl font-bold text-[#123F32]">No matching products found</h3>
              <p className="text-base text-[#26332E]/70">Try another name, code, CAS number, or application.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                className="px-6 py-3 bg-[#123F32] text-white text-sm font-bold hover:bg-[#164431]"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              {filteredProducts.map((prod) => (
                <article key={prod.sno} className="min-w-0 flex flex-col bg-white border border-[#123F32]/15 shadow-sm">
                  <button
                    type="button"
                    onClick={() => prod.structureImage && setPreviewStructure({ img: prod.structureImage, name: prod.name, cas: prod.cas, item: prod })}
                    disabled={!prod.structureImage}
                    aria-label={`View chemical structure of ${prod.name}`}
                    className="w-full h-60 p-6 flex items-center justify-center border-b border-[#123F32]/10 hover:bg-[#F7F8F4] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#123F32] focus-visible:-outline-offset-2"
                  >
                    {prod.structureImage ? (
                      <img src={prod.structureImage} alt={`Chemical structure of ${prod.name}`} loading="lazy" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-sm text-[#26332E]/60">Structure available on enquiry</span>
                    )}
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <dl className="text-sm divide-y divide-[#123F32]/10 [overflow-wrap:anywhere]">
                      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 pb-3">
                        <dt className="text-[#26332E]/65">Code No.</dt>
                        <dd className="font-bold text-[#123F32] font-mono">{prod.codeNo}</dd>
                      </div>
                      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 py-3">
                        <dt className="text-[#26332E]/65">CAS</dt>
                        <dd className="font-mono text-[#123F32]">{prod.hasCas ? prod.cas : 'On enquiry'}</dd>
                      </div>
                      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 py-3">
                        <dt className="text-[#26332E]/65">Name</dt>
                        <dd className="font-semibold text-[#123F32] leading-relaxed">{prod.name}</dd>
                      </div>
                      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 py-3">
                        <dt className="text-[#26332E]/65">Category</dt>
                        <dd className="text-[#26332E]/85 leading-relaxed">{prod.category}</dd>
                      </div>
                      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 py-3">
                        <dt className="text-[#26332E]/65">Application</dt>
                        <dd className="text-[#26332E]/85 leading-relaxed">{prod.intermediateOf === 'Speciality Synthesis' ? 'Custom Synthesis Precursor' : prod.intermediateOf}</dd>
                      </div>
                    </dl>
                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        onClick={() => setEnquiryProduct(prod)}
                        aria-label={`Enquire about ${prod.name}`}
                        className="w-full py-3 px-4 bg-[#123F32] text-white text-sm font-bold uppercase tracking-wider hover:bg-[#164431] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123F32]"
                      >
                        Enquire
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================
          STRUCTURE PREVIEW ZOOM MODAL
          - Opens when clicking any molecule image
          ======================================================== */}
      {previewStructure && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123F32]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 border-2 border-[#123F32] shadow-2xl relative space-y-4">
            <button
              onClick={() => setPreviewStructure(null)}
              className="absolute top-4 right-4 text-[#26332E]/60 hover:text-[#123F32] text-sm uppercase font-bold tracking-widest p-2"
              aria-label="Close Preview"
            >
              ✕ Close
            </button>

            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A65A]">
                CHEMICAL STRUCTURE INSPECTION
              </span>
              <h3 className="text-xl font-bold text-[#123F32] font-mono mt-1">
                {previewStructure.name}
              </h3>
              <p className="text-xs text-[#26332E]/70 mt-1">
                CAS Registry Number: <strong className="font-mono text-[#123F32]">{previewStructure.cas}</strong>
              </p>
            </div>

            <div className="w-full h-64 bg-white border border-[#123F32]/15 p-4 flex items-center justify-center">
              <img
                src={previewStructure.img}
                alt={previewStructure.name}
                className="max-w-full max-h-full object-contain filter contrast-125"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => setPreviewStructure(null)}
                className="px-4 py-2 text-xs uppercase font-semibold text-[#26332E]/70 hover:text-[#123F32]"
              >
                Back to Catalogue
              </button>
              <button
                onClick={() => {
                  const item = previewStructure.item;
                  setPreviewStructure(null);
                  setEnquiryProduct(item);
                }}
                className="px-6 py-2.5 bg-[#123F32] text-white text-xs uppercase font-bold tracking-widest hover:bg-[#164431]"
              >
                Enquire About This Molecule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PRODUCT ENQUIRY MODAL / SLIDE-IN
          - Pre-populated with product name, CAS, and Structure Image
          ======================================================== */}
      {enquiryProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123F32]/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <div className="bg-white max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 sm:p-8 border-2 border-[#123F32] shadow-2xl relative">
            
            {/* Close button */}
            <button
              onClick={() => setEnquiryProduct(null)}
              className="absolute top-4 right-4 text-[#26332E]/60 hover:text-[#123F32] text-sm uppercase font-bold tracking-widest p-2"
              aria-label="Close Enquiry Dialog"
            >
              ✕ Close
            </button>

            {enquirySubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 bg-[#123F32] text-white flex items-center justify-center mx-auto text-xl font-bold">
                  <MessageCircle className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-[#123F32]">
                  Finish your WhatsApp enquiry
                </h3>
                <p className="text-sm text-[#26332E]/80 max-w-sm mx-auto">
                  {deliverySummary} Product: <strong>{enquiryProduct.name}</strong>.
                </p>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex justify-center px-6 py-3 bg-[#123F32] text-white text-sm font-bold hover:bg-[#164431] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123F32]">
                  Open WhatsApp draft
                </a>
                <p className="text-sm text-[#26332E]/70">If WhatsApp did not open, use this button. Tap Send in WhatsApp to send the message.</p>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A65A]">
                    PRODUCT ENQUIRY PATHWAY
                  </span>
                  <h3 id="enquiry-modal-title" className="text-xl font-bold text-[#123F32]">
                    Request Technical &amp; Commercial Quote
                  </h3>
                </div>

                {/* Pre-filled product summary banner with Structure Image */}
                <div className="p-3.5 bg-[#F7F8F4] border-l-2 border-[#C5A65A] flex items-center gap-4">
                  {enquiryProduct.structureImage && (
                    <div className="w-20 h-20 bg-white border border-[#123F32]/15 p-1 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={enquiryProduct.structureImage}
                        alt={enquiryProduct.name}
                        className="max-w-full max-h-full object-contain filter contrast-125"
                      />
                    </div>
                  )}
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-[#123F32]">
                      Product: <span className="font-mono">{enquiryProduct.name}</span>
                    </div>
                    <div className="text-[#26332E]/70 flex flex-wrap items-center gap-x-4 gap-y-0.5">
                      <span>Code: <strong className="font-mono">{enquiryProduct.codeNo}</strong></span>
                      <span>CAS: <strong className="font-mono">{enquiryProduct.cas}</strong></span>
                      <span>Application: <strong>{enquiryProduct.intermediateOf}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#26332E]/80 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-[#F7F8F4] border border-[#123F32]/25 text-xs focus:outline-none focus:border-[#123F32]"
                      placeholder="e.g. Dr. Rajesh Kumar"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#26332E]/80 mb-1">
                      Organization / Company *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-3 py-2 bg-[#F7F8F4] border border-[#123F32]/25 text-xs focus:outline-none focus:border-[#123F32]"
                      placeholder="e.g. Pharma Res Ltd"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#26332E]/80 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 bg-[#F7F8F4] border border-[#123F32]/25 text-xs focus:outline-none focus:border-[#123F32]"
                      placeholder="name@company.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="enquiry-quantity" className="block text-xs font-bold uppercase tracking-wider text-[#26332E]/80 mb-1">
                      Required Quantity
                    </label>
                    <input
                      id="enquiry-quantity"
                      type="text"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="e.g. 500 g, 25 kg or 1 tonne"
                      className="w-full px-3 py-2 bg-[#F7F8F4] border border-[#123F32]/25 text-sm focus:outline-none focus:border-[#123F32]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#26332E]/80 mb-1">
                    Technical Specifications / Message
                  </label>
                  <textarea
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3 py-2 bg-[#F7F8F4] border border-[#123F32]/25 text-xs focus:outline-none focus:border-[#123F32]"
                    placeholder="Specific purity specifications, chromatographic criteria, delivery target..."
                  />
                </div>

                <p className="text-sm text-[#26332E]/70">We’ll email your enquiry and open a WhatsApp draft. Tap Send in WhatsApp to finish.</p>
                {enquiryError && <p role="alert" className="text-sm text-red-700">{enquiryError}</p>}

                <div className="pt-2 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setEnquiryProduct(null)}
                    className="px-4 py-2 text-xs uppercase font-semibold text-[#26332E]/70 hover:text-[#123F32]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sendingEnquiry}
                    className="px-6 py-2.5 bg-[#123F32] text-white text-xs uppercase font-bold tracking-widest hover:bg-[#164431]"
                  >
                    {sendingEnquiry ? 'Preparing Enquiry…' : 'Email & Open WhatsApp'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </div>
  );
};
