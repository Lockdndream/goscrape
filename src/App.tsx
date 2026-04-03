import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Download, 
  ExternalLink, 
  Search, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  ArrowRight,
  Globe,
  FileDown
} from "lucide-react";

interface PDFItem {
  title: string;
  url: string;
}

interface PageItem {
  label: string;
  url: string;
}

export default function App() {
  const [url, setUrl] = useState("");
  const [pdfs, setPdfs] = useState<PDFItem[]>([]);
  const [nextPages, setNextPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const handleScrape = async (e?: FormEvent, targetUrl?: string, append = false) => {
    if (e) e.preventDefault();
    const scrapeUrl = targetUrl || url;
    
    setLoading(true);
    setError(null);
    if (!append) {
      setSuccess(false);
      setPdfs([]);
      setNextPages([]);
    }

    try {
      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: scrapeUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to scrape the website");
      }

      if (append) {
        // Merge and remove duplicates
        const newPdfs = [...pdfs, ...data.pdfs];
        const uniquePdfs = Array.from(new Set(newPdfs.map(p => p.url)))
          .map(u => newPdfs.find(p => p.url === u)!);
        setPdfs(uniquePdfs);
      } else {
        setPdfs(data.pdfs);
      }

      setNextPages(data.nextPages || []);
      setSuccess(true);
      
      if (data.pdfs.length === 0 && !append) {
        setError("No PDF files found on this page.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAll = async () => {
    if (pdfs.length === 0) return;
    setDownloadingAll(true);
    
    // Browsers block multiple downloads if triggered too fast
    // We'll trigger them with a small delay
    for (let i = 0; i < pdfs.length; i++) {
      const pdf = pdfs[i];
      const link = document.createElement("a");
      link.href = pdf.url;
      link.download = pdf.title || "document.pdf";
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Small delay to prevent browser blocking
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    setDownloadingAll(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg shadow-blue-200 shadow-lg">
              <FileDown className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
            PDF<span className="text-blue-600">Extractor</span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-blue-600 transition-colors">Documentation</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Support</a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight"
          >
            Extract Public PDFs with Ease
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto"
          >
            Enter a URL from any public portal or website to automatically find and download all PDF documents.
          </motion.p>
        </div>

        {/* Search Input */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200 border border-slate-100 mb-12"
        >
          <form onSubmit={(e) => handleScrape(e)} className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Globe className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/portal"
                required
                className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-slate-700 font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 min-w-[160px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Scraping...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Find PDFs
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3 mb-8"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}

          {success && pdfs.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <CheckCircle2 className="text-green-500 w-6 h-6" />
                  Found {pdfs.length} PDF Documents
                </h3>
                
                <button
                  onClick={handleDownloadAll}
                  disabled={downloadingAll}
                  className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold py-2 px-6 rounded-xl shadow-lg transition-all flex items-center gap-2"
                >
                  {downloadingAll ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Downloading...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Download All
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pdfs.map((pdf, index) => (
                  <motion.div
                    key={pdf.url + index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.01 }}
                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-red-50 p-3 rounded-lg group-hover:bg-red-100 transition-colors">
                        <FileText className="text-red-500 w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 truncate mb-1" title={pdf.title}>
                          {pdf.title}
                        </h4>
                        <p className="text-xs text-slate-400 truncate mb-3">
                          {new URL(pdf.url).hostname}
                        </p>
                        <div className="flex gap-2">
                          <a
                            href={pdf.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View
                          </a>
                          <a
                            href={pdf.url}
                            download
                            className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 text-sm font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination Section */}
              {nextPages.length > 0 && (
                <div className="mt-12 p-8 bg-blue-50 rounded-3xl border border-blue-100">
                  <h4 className="text-lg font-bold text-blue-900 mb-6 flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Additional Pages Detected
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {nextPages.map((page, idx) => (
                      <button
                        key={page.url + idx}
                        onClick={() => handleScrape(undefined, page.url, true)}
                        disabled={loading}
                        className="bg-white hover:bg-blue-600 hover:text-white disabled:bg-slate-200 disabled:text-slate-400 text-blue-600 font-bold py-2 px-4 rounded-xl border border-blue-200 transition-all shadow-sm flex items-center gap-2"
                      >
                        Page {page.label}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-blue-600 font-medium">
                    Click a page to extract more PDFs and add them to the current list.
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {!loading && !success && !error && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 border-2 border-dashed border-slate-200 rounded-3xl"
            >
              <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ArrowRight className="text-slate-400 w-8 h-8" />
              </div>
              <p className="text-slate-500 font-medium">
                Enter a URL and click "Find PDFs" to start extraction.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <FileDown className="text-blue-600 w-5 h-5" />
            <span className="font-bold text-slate-800">PDFExtractor</span>
          </div>
          <p className="text-slate-500 text-sm">
            &copy; 2026 PDFExtractor Tool. Built for efficient document management.
          </p>
        </div>
      </footer>
    </div>
  );
}
