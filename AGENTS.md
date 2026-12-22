<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep remote MCP tools under `src/lib/mcp/` and browser-local WebMCP tools in the component owning the visible controls; their permissions and transports are separate.
- Public MCP database reads use the lazy `supabaseAnon()` factory and existing anonymous RLS, never privileged credentials, to preserve public-data boundaries.
