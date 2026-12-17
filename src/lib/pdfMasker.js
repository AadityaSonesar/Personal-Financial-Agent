import {
  extractCandidateRows,
  extractCandidateRowsFromPages,
  extractClosingBalanceFromStatement,
  maskPii,
} from './piiMasking.js';

function tokensToLinesText(tokens) {
  const rows = [];

  for (const t of tokens || []) {
    const str = String(t?.text ?? '').trim();
    if (!str) continue;
    const x = Number(t.x) || 0;
    const y = Number(t.y) || 0;
    const height = Number(t.height) || 10;
    const cy = y + height / 2;

    let target = rows.find((r) => Math.abs(r.cy - cy) <= Math.max(4, height * 0.6));
    if (!target) {
      target = { cy, parts: [] };
      rows.push(target);
    }
    target.parts.push({ x, str });
  }

  return rows
    .sort((a, b) => a.cy - b.cy)
    .map((r) =>
      r.parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean);
}

function extractWordsFromTsv(tsv) {
  if (!tsv || typeof tsv !== 'string') return [];
  const words = [];
  const lines = tsv.split(/\r?\n/);

  for (const line of lines) {
    if (!line || line.startsWith('level\t')) continue;
    const cols = line.split('\t');
    if (cols.length < 12) continue;
    const level = Number(cols[0]);
    if (level !== 5) continue;
    const text = cols.slice(11).join('\t').trim();
    if (!text) continue;
    const x = Number(cols[6]) || 0;
    const y = Number(cols[7]) || 0;
    const width = Number(cols[8]) || 0;
    const height = Number(cols[9]) || 12;
    words.push({ text, x, y, width, height });
  }

  return words;
}

function extractWordsFromRecognizeData(data) {
  const words = [];
  const blocks = data?.blocks;

  if (Array.isArray(blocks) && blocks.length > 0) {
    for (const block of blocks) {
      for (const para of block?.paragraphs || []) {
        for (const line of para?.lines || []) {
          for (const word of line?.words || []) {
            const text = String(word?.text ?? '').trim();
            if (!text) continue;
            const bbox = word?.bbox || {};
            const x0 = Number(bbox.x0) || 0;
            const y0 = Number(bbox.y0) || 0;
            const x1 = Number(bbox.x1) || x0;
            const y1 = Number(bbox.y1) || y0;
            words.push({
              text,
              x: x0,
              y: y0,
              width: Math.max(0, x1 - x0),
              height: Math.max(1, y1 - y0),
            });
          }
        }
      }
    }
  }

  if (words.length > 0) return words;
  return extractWordsFromTsv(data?.tsv);
}

function cleanCanvasForOcr(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = img.data;

  // Erase light/medium gray table grid lines while sharpening dark text
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);

    if (minC > 145) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else if (maxC < 100) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
    }
  }

  ctx.putImageData(img, 0, 0);
}

export async function extractAndMaskPdf(file, { onProgress } = {}) {
  const buffer = await file.arrayBuffer();
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages = [];
  const pagesNeedingOcr = [];

  onProgress?.({
    stage: 'text',
    percent: 5,
    currentPage: 0,
    totalPages: pdf.numPages,
    message: `Reading PDF (${pdf.numPages} page${pdf.numPages === 1 ? '' : 's'}) locally in browser...`,
  });

  for (let p = 1; p <= pdf.numPages; p += 1) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();

    const tokens = [];
    let nonSpaceChars = 0;

    for (const item of content.items || []) {
      const text = String(item?.str ?? '').trim();
      if (!text) continue;
      nonSpaceChars += text.replace(/\s+/g, '').length;
      const x = item.transform?.[4] ?? 0;
      const y = viewport.height - (item.transform?.[5] ?? 0);
      const height = item.height || Math.abs(item.transform?.[3] ?? 0) || 10;
      const width = item.width || 0;
      tokens.push({ text, x, y, width, height });
    }

    const pageEntry = {
      pageNumber: p,
      width: viewport.width,
      height: viewport.height,
      tokens,
    };
    pages.push(pageEntry);

    if (nonSpaceChars < 15) {
      pagesNeedingOcr.push({ pageNumber: p, page, pageEntry });
    }

    onProgress?.({
      stage: 'text',
      percent: 5 + Math.round((p / Math.max(1, pdf.numPages)) * 20),
      currentPage: p,
      totalPages: pdf.numPages,
      message: `Scanning page ${p} of ${pdf.numPages} locally...`,
    });
  }

  const usedOcr = pagesNeedingOcr.length > 0;

  if (usedOcr) {
    if (typeof document === 'undefined') {
      throw new Error('Local OCR requires a browser canvas environment.');
    }

    onProgress?.({
      stage: 'ocr',
      percent: 25,
      currentPage: 0,
      totalPages: pagesNeedingOcr.length,
      message: `Initializing local OCR in browser (${pagesNeedingOcr.length} page${pagesNeedingOcr.length === 1 ? '' : 's'}) — nothing leaves your device...`,
    });

    const { createWorker, createScheduler } = await import('tesseract.js');
    const hwCores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 2 : 2;
    const workerCount = Math.min(3, Math.max(1, Math.min(pagesNeedingOcr.length, hwCores - 1)));
    const scheduler = createScheduler();

    try {
      const workers = await Promise.all(
        Array.from({ length: workerCount }, () => createWorker('eng')),
      );
      for (const worker of workers) {
        scheduler.addWorker(worker);
      }

      let completed = 0;
      let cursor = 0;

      const runNext = async () => {
        while (cursor < pagesNeedingOcr.length) {
          const item = pagesNeedingOcr[cursor];
          cursor += 1;

          const ocrViewport = item.page.getViewport({ scale: 2.5 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(ocrViewport.width);
          canvas.height = Math.ceil(ocrViewport.height);

          try {
            await item.page.render({
              canvas,
              viewport: ocrViewport,
              background: '#ffffff',
            }).promise;

            cleanCanvasForOcr(canvas);

            const result = await scheduler.addJob('recognize', canvas, {}, { blocks: true, tsv: true });
            const words = extractWordsFromRecognizeData(result?.data);

            item.pageEntry.width = canvas.width;
            item.pageEntry.height = canvas.height;
            item.pageEntry.tokens = words;
          } finally {
            canvas.width = 0;
            canvas.height = 0;
          }

          completed += 1;
          onProgress?.({
            stage: 'ocr',
            percent: 25 + Math.round((completed / Math.max(1, pagesNeedingOcr.length)) * 63),
            currentPage: completed,
            totalPages: pagesNeedingOcr.length,
            message: `Running local OCR in browser (page ${completed} of ${pagesNeedingOcr.length}) — nothing leaves your device...`,
          });
        }
      };

      await Promise.all(Array.from({ length: workerCount }, () => runNext()));
    } finally {
      await scheduler.terminate();
    }
  }

  onProgress?.({
    stage: 'mask',
    percent: 94,
    message: 'Masking sensitive PII & extracting transactions locally...',
  });

  const allLines = [];
  for (const pageEntry of pages) {
    allLines.push(...tokensToLinesText(pageEntry.tokens));
  }

  const rawText = allLines.join('\n');
  const { maskedText, counts, totalRedactions } = maskPii(rawText);

  let rows = extractCandidateRowsFromPages(pages);
  if (rows.length === 0 && maskedText.trim().length > 0) {
    rows = extractCandidateRows(maskedText);
  }

  const balanceInfo = extractClosingBalanceFromStatement({ maskedText, rows });

  onProgress?.({
    stage: 'mask',
    percent: 100,
    message: `Masked ${totalRedactions} PII items · Found ${rows.length} candidate transactions.`,
  });

  return {
    fileName: file.name,
    pageCount: pdf.numPages,
    extractionMode: usedOcr ? 'ocr' : 'text',
    maskedPreview: maskedText.split('\n').slice(0, 40).join('\n'),
    redactionCounts: counts,
    totalRedactions,
    rows,
    closingBalancePaise: balanceInfo.closingBalancePaise,
    closingBalanceSource: balanceInfo.source,
  };
}
