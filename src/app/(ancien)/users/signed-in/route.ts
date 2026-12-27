// End of a sign-in opened in its own window while music plays (see player-provider.tsx): tells the site's tabs, then closes.
const PAGE = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Connecté | Rap Gospel</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#141414;color:#fff;font-family:system-ui,sans-serif">
<p>Tu es connecté. Tu peux fermer cette fenêtre.</p><p><a href="/" style="color:#a4ee22">Aller sur Rap Gospel</a></p>
<script>new BroadcastChannel("rg-auth").postMessage("signed-in"); window.close();</script></body></html>`;

export const GET = () => new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
