// Fake Gemini streamGenerateContent (SSE) for the advisor tests. Saves the last request body.
import http from 'node:http';
import fs from 'node:fs';
http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    fs.writeFileSync(new URL('./gemini-last.json', import.meta.url), JSON.stringify({ url: req.url, body: JSON.parse(body || '{}') }));
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    const parts = ['A probiotic chew is a gentle option for digestion. Try ', '[Probiotic Chews for Dogs](/products/dog-probiotic-chews) and ask your vet. ', 'Most healthy pets get what they need from a balanced diet ([AVMA](https://www.avma.org)).'];
    for (const t of parts) res.write(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: t }] } }] })}\n\n`);
    res.write(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: '' }] }, finishReason: 'STOP', groundingMetadata: { webSearchQueries: ['dog probiotic'], groundingChunks: [{ web: { uri: 'https://www.avma.org', title: 'avma.org' } }], searchEntryPoint: { renderedContent: '<style>.chip{font:14px sans-serif;border:1px solid #ddd;border-radius:16px;padding:6px 12px}</style><a class="chip" href="https://www.google.com/search?q=dog+probiotic" target="_blank">dog probiotic</a>' } } }], usageMetadata: { promptTokenCount: 1800, candidatesTokenCount: 80 } })}\n\n`);
    res.end();
  });
}).listen(4611, () => console.log('fake gemini on 4611'));
