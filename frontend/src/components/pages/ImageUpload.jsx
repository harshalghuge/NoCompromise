import { useState, useRef, useCallback } from 'react';

const ImageUpload = () => {
  const [image, setImage]       = useState(null);
  const [preview, setPreview]   = useState(null);
  const [message, setMessage]   = useState('');
  const [result, setResult]     = useState(null);
  const [listings, setListings] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging]   = useState(false);
  const inputRef = useRef(null);

  const processFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImage(file);
    setPreview(null);
    setMessage('');
    setResult(null);
    setListings([]);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleImage    = (e) => processFile(e.target.files[0]);
  const handleDrop     = useCallback((e) => { e.preventDefault(); setIsDragging(false); processFile(e.dataTransfer.files[0]); }, []);
  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = ()  => setIsDragging(false);

  const handleRemove = () => {
    setImage(null); setPreview(null);
    setMessage(''); setResult(null); setListings([]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!image) { setMessage('Please select an image first.'); return; }
    const formData = new FormData();
    formData.append('image', image);
    try {
      setIsUploading(true); setMessage(''); setResult(null); setListings([]);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Upload failed.');
      setMessage(data.message);
      setResult(data.productDetails);
      setListings(data.listings || []);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const formatSize = (b) =>
    b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;

  const isError = message && (
    message.toLowerCase().includes('fail') || message.toLowerCase().includes('error')
  );

  const steps = ['Upload Image', 'AI Identifies', 'Market Search', 'Results'];
  const currentStep = !image ? 0 : isUploading ? 2 : result ? 3 : 1;

  const detailFields = result ? [
    { label: 'Brand',    value: result.brand },
    { label: 'Product',  value: result.product },
    { label: 'Category', value: result.category },
    { label: 'Color',    value: result.color },
    { label: 'Query',    value: result.searchQuery },
  ] : [];

  return (
    <div className="min-h-screen w-full bg-white font-sans">

      {/* ── Top Nav ── */}
      <header className="border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </div>
          <span className="font-semibold text-gray-900 text-base tracking-tight">ProductLens</span>
        </div>
        <span className="text-xs text-gray-400 border border-gray-200 px-2.5 py-1 rounded-full">AI Powered</span>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-10">

        {/* ── Progress Bar ── */}
        <div className="flex items-center gap-0">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold border transition-all duration-300
                  ${i < currentStep  ? 'bg-orange-500 border-orange-500 text-white' : ''}
                  ${i === currentStep ? 'border-orange-500 text-orange-500 bg-white' : ''}
                  ${i > currentStep  ? 'border-gray-200 text-gray-300 bg-white' : ''}
                `}>
                  {i < currentStep ? (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  ) : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block
                  ${i <= currentStep ? 'text-orange-600' : 'text-gray-300'}`}>
                  {s}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-px mx-3 transition-all duration-500 ${i < currentStep ? 'bg-orange-500' : 'bg-gray-100'}`} />
              )}
            </div>
          ))}
        </div>

        {/* ── Main Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8 items-start">

          {/* ═══ LEFT — Upload ═══ */}
          <div className="flex flex-col gap-4">

            {/* Upload box */}
            <div className="border border-gray-200 rounded-2xl p-6 flex flex-col gap-5 bg-white">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">Upload Image</h2>
                <p className="text-xs text-gray-400 mt-0.5">Snap or upload any product photo</p>
              </div>

              {/* Drop zone */}
              {!image ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => inputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-all duration-200
                    ${isDragging ? 'border-gray-400 bg-gray-50' : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/40'}`}
                >
                  <input ref={inputRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
                  <div className={`w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center transition-all ${isDragging ? 'bg-gray-100' : 'bg-white'}`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-700">
                      {isDragging ? 'Drop to upload' : 'Drag & drop or click to browse'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 10 MB</p>
                  </div>
                </div>
              ) : (
                /* Preview */
                <div className="flex items-center gap-3 border border-gray-200 rounded-xl p-3 bg-gray-50/50">
                  <div className="w-14 h-14 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 bg-white">
                    {preview && <img src={preview} alt="preview" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{image.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wide">
                      {image.type.split('/')[1]} · {formatSize(image.size)}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-medium text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      Ready
                    </span>
                  </div>
                  <button onClick={handleRemove}
                    className="w-7 h-7 rounded-lg border border-gray-200 hover:border-gray-300 bg-white text-gray-400 hover:text-gray-600 flex items-center justify-center transition-colors flex-shrink-0 text-xs">
                    ✕
                  </button>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-2">
                {image && (
                  <button onClick={() => inputRef.current?.click()}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-700 text-sm font-medium transition-all bg-white">
                    <input ref={inputRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
                    Change
                  </button>
                )}
                <button onClick={handleUpload} disabled={!image || isUploading}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200
                    ${image && !isUploading
                      ? 'bg-orange-500 hover:bg-orange-600 text-white'
                      : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
                  {isUploading ? (
                    <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
                  ) : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                      </svg>
                      Search Product
                    </>
                  )}
                </button>
              </div>

              {/* Status */}
              {message && (
                <div className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium border
                  ${isError
                    ? 'bg-red-50 border-red-100 text-red-500'
                    : 'bg-orange-50 border-orange-100 text-orange-600'}`}>
                  {isError
                    ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  }
                  {message}
                </div>
              )}
            </div>

            {/* AI Details card */}
            {result && (
              <div className="border border-gray-200 rounded-2xl p-6 bg-white flex flex-col gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">Product Identified</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Detected by AI analysis</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  {detailFields.map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <span className="text-xs text-gray-400 font-medium">{label}</span>
                      <span className="text-xs text-gray-800 font-semibold text-right max-w-[60%] truncate">{value || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ═══ RIGHT — Listings ═══ */}
          <div className="flex flex-col gap-5">

            {/* Empty state */}
            {listings.length === 0 && !isUploading && (
              <div className="border border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-center p-16 gap-4 min-h-80">
                <div className="w-14 h-14 rounded-2xl border border-gray-200 bg-gray-50 flex items-center justify-center">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 01-8 0"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-700">No listings yet</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-xs">Upload a product image and search — the best marketplace listings will appear here.</p>
                </div>
              </div>
            )}

            {/* Skeleton */}
            {isUploading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="border border-gray-100 rounded-2xl p-4 flex flex-col gap-3 animate-pulse bg-white">
                    <div className="w-full h-40 rounded-xl bg-gray-100" />
                    <div className="h-3 bg-gray-100 rounded-full w-5/6" />
                    <div className="h-3 bg-gray-100 rounded-full w-3/6" />
                    <div className="flex gap-2 mt-1">
                      <div className="h-3 bg-gray-100 rounded-full w-1/4" />
                      <div className="h-3 bg-gray-100 rounded-full w-1/4" />
                    </div>
                    <div className="h-9 bg-gray-100 rounded-xl w-full mt-auto" />
                  </div>
                ))}
              </div>
            )}

            {/* Listing cards */}
            {listings.length > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900">Marketplace Listings</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{listings.length} results · sorted by relevance</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-3 gap-4">
                  {listings.map((item, index) => (
                    <div key={index}
                      className="group border border-gray-200 hover:border-gray-300 rounded-2xl overflow-hidden flex flex-col bg-white transition-all duration-200 hover:shadow-sm">

                      {/* Thumbnail */}
                      <div className="relative w-full h-44 bg-gray-50 overflow-hidden">
                        {item.thumbnail
                          ? <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          : <div className="w-full h-full flex items-center justify-center">
                              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e5e7eb" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                              </svg>
                            </div>
                        }
                        {item.source && (
                          <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur text-gray-500 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-gray-200 uppercase tracking-wide">
                            {item.source}
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex flex-col flex-1 p-4 gap-3">
                        <h3 className="text-sm text-gray-800 font-medium leading-snug line-clamp-2 group-hover:text-gray-900 transition-colors">
                          {item.title}
                        </h3>

                        <div className="flex items-center justify-between mt-auto">
                          <span className="text-base font-bold text-orange-500">
                            {item.price || 'N/A'}
                          </span>
                          {item.rating && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-lg">
                              ★ {item.rating}
                            </span>
                          )}
                        </div>

                        <a href={item.link} target="_blank" rel="noopener noreferrer"
                          className="w-full py-2 rounded-xl border border-gray-200 hover:border-orange-500 hover:bg-orange-500 text-gray-500 hover:text-white text-xs font-semibold text-center transition-all duration-200 flex items-center justify-center gap-1.5">
                          Buy Now
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
                          </svg>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;