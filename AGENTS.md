<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Stack is TanStack Start (not the Next.js + headless WordPress named in the client brief). Why: it is the only web stack this project supports.
- The intro camera is built on three.js with the `3d-game` skill. Before any change to the 3D scene, its rendering or its performance, small fixes included, read that skill when it is in your skill list. Why: flicker, freezes and lag in a three.js scene have causes that the obvious fix misses.
- The intro three.js scenes load after mount from `src/components/intro/`; Selected Work uses a library-free WebGL2 renderer dynamically imported from `src/lib/print-ring-renderer.ts`, with pure rules in `src/lib/print-ring.ts`. Read the `3d-game` skill before rendering or performance changes. Why: the homepage remains server-rendered, galleries stay isolated and have a non-WebGL fallback.
- Intro timing lives in `src/lib/intro-timeline.ts` as plain TypeScript, tested in `src/test/`. Why: the scene and the overlay both read one timeline.
- The hero opening is a GSAP timeline in `src/routes/index.tsx` over plain images and CSS, with no WebGL; its click times and play-once rule live in `src/lib/hero-capture.ts`. Why: the brief asks for a light, image-based camera animation and the rules stay testable.

- Contact enquiries are validated in shared schemas, inserted only by server functions into private Lovable Cloud tables, then notified to the owner. Why: visitors must not read submissions or receive false delivery success.
