# Indian Auto Archive Creative Studio

Open `/studio` in the running application. The studio renders downloadable PNG artwork on the server.

## Editorial workflow

1. Enter a topic and select **Research online**. Curated editions include source records and dated facts. Other topics return candidate links from approved publishers when online search is reachable. Use **Read source** to inspect available numeric passages and open the original for verification.
2. Review the source material, model year, market, trim and price basis. For a new topic, enter reviewed facts and a source URL in **Create an edition from reviewed research**. Select three matching images from the library or upload licensed photography with credit.
3. Choose Cinematic, Atelier or Technical. Select Portrait (1080 × 1350), Square (1080 × 1080) or Story (1080 × 1920).
4. Edit headlines, copy, image selection and chart data. Recompose individual slides and inspect the resulting previews.
5. Confirm the research and image rights, then mark each slide as inspected. Export a slide PNG or an edition ZIP with numbered PNGs, caption, hashtags and research records.

The image and text checks flag low-resolution inputs and text overflow. Human review remains necessary for crop quality, vehicle identity, accuracy and publication rights. Uploaded images remain in the current studio session. Custom drafts use editor-reviewed facts and do not automatically verify those facts.

## Website CTA

Set `NEXT_PUBLIC_ARCHIVE_URL` to the public website URL in `.env.local` before starting or building the app. Without it, the studio uses the current browser origin. Offline sample exports display a configuration reminder until a URL is supplied.

## Samples and checks

Run `node scripts/export-premium-studio.cjs` to render the curated examples into `creative-exports/premium`. The script reads the same environment configuration as Next.js. Run `node scripts/check-premium-studio.cjs` to check dimensions and make contact sheets under `.qa/studio-research`.

Run `node scripts/check-studio-layouts.cjs` to check layout warnings across all directions and sizes. The bundled images are ready to use. To recreate the new Virtus brochure crops, install PyMuPDF and run `python scripts/fetch-studio-research.py`, `python scripts/crop-virtus-brochure.py` and `node scripts/import-new-virtus.cjs`.

The curated library is composed in `src/lib/studio-editions.ts` and `src/data/studio-editions.json`. The rendering system is in `src/lib/studio-svg.ts` and `src/app/api/studio/render/route.ts`. Image sources and credits are in `src/data/studio-assets.json`. Manrope is distributed under the SIL Open Font License in `src/assets/fonts/OFL.txt`.

## Rights and freshness

Manufacturer promotional imagery can include CGI. Source links and attribution do not grant publication rights. Confirm the appropriate licence before posting. Prices are dated references and should be checked again for the intended market and publication date. Online searches depend on server network access and may return no suitable candidates. The studio does not publish to Instagram.
