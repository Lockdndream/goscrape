# Universal PDF Extractor

A versatile full-stack web application designed to extract and download public PDF documents from any website or document portal. This tool is particularly effective for portals that use table-based layouts or custom download handlers.

## 🚀 Features

- **Automated Extraction:** Scrapes any public URL to find all linked PDF files.
- **Support for Download Handlers:** Correctly identifies and resolves links using `download.cfm` or similar server-side handlers.
- **Intelligent Title Extraction:** Automatically pulls document titles from surrounding context (like table rows) when links are unlabeled.
- **Pagination Support:** Detects and allows navigation through multiple pages of results, appending new findings to your current list.
- **Download All:** Triggers a sequential download of all discovered documents with built-in delays to prevent browser blocking.
- **Duplicate Prevention:** Ensures a clean list of unique documents by filtering out duplicate URLs.
- **Modern UI:** Responsive interface built with React, Tailwind CSS, and Framer Motion.

## 🛠 Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Lucide Icons, Framer Motion.
- **Backend:** Node.js, Express.
- **Scraping:** Axios, Cheerio.
- **Development:** TypeScript, tsx.

## 📦 Installation

1. **Clone the repository or download the source code.**
2. **Install dependencies:**
   ```bash
   npm install
   ```

## 🚦 Getting Started

### Local Development

To start the full-stack development server (Express + Vite):

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production Build

To build the application for production:

```bash
npm run build
```

## 📖 How to Use

1. **Enter URL:** Paste the URL of the website or document portal you wish to scrape into the search bar.
2. **Find PDFs:** Click the "Find PDFs" button. The tool will fetch the page and list all discovered PDF documents.
3. **Pagination:** If the tool detects additional pages (e.g., "Page 2", "Page 3"), buttons will appear at the bottom. Click them to append more results.
4. **Download:**
   - Click **"View"** to open the PDF in a new tab.
   - Click **"Download"** to save an individual file.
   - Click **"Download All"** to download every document in the current list.

## ⚠️ Disclaimer

This tool is intended for extracting **publicly accessible** documents. Always ensure you have the right to download and use the documents from the target website and respect the site's `robots.txt` and terms of service.

---

Built for efficient document management and extraction.
