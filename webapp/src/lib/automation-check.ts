import { collect, detect, detectors, sources } from '@fingerprintjs/botd';

/**
 * Tells whether software is driving this browser (Selenium, Puppeteer, Playwright and similar).
 *
 * BotD's own load() is avoided on purpose: it sometimes sends a statistics request to its maker, and it reads
 * far more than this needs. Its other detectors also misjudge real people, for example Chrome users who turned
 * off the built-in PDF viewer.
 */
export async function isBrowserAutomated(): Promise<boolean> {
  const components = await collect({
    webDriver: sources.webDriver,
    documentElementKeys: sources.documentElementKeys,
    distinctiveProps: sources.distinctiveProps,
  });
  const [, result] = detect(components as Parameters<typeof detect>[0], {
    webDriver: detectors.detectWebDriver,
    documentAttributes: detectors.detectDocumentAttributes,
    distinctiveProperties: detectors.detectDistinctiveProperties,
  });
  return result.bot;
}
