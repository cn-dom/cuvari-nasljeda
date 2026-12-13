const htmlToText = (html) => {
  return String(html || "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<h[1-6][^>]*>/gi, "\n#### ")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/(p|div|li|section|article|tr|blockquote)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/cuvar-ai/github") {
      const json = (body, status = 200) => Response.json(body, {
        status,
        headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Vary": "Authorization, Origin" }
      });
      if (!["GET", "POST"].includes(request.method)) {
        return json({ error: "Dopuštene su samo GET i POST metode." }, 405);
      }
      if (!env.GITHUB_TOKEN || !env.SUPABASE_PUBLISHABLE_KEY) {
        return json({ error: "GitHub API nije potpuno konfiguriran. Nedostaje potrebna serverska tajna." }, 503);
      }
      if (request.method === "POST" && request.headers.get("Origin") !== url.origin) {
        return json({ error: "Zahtjev nije došao s portala." }, 403);
      }
      const authorization = request.headers.get("Authorization") || "";
      const accessToken = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
      if (!accessToken || accessToken.length > 8192) return json({ error: "Potrebna je prijava vlasnika." }, 401);

      try {
        const authResponse = await fetch("https://azerctpwfzdivydsxyex.supabase.co/auth/v1/user", {
          headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + accessToken }
        });
        if (!authResponse.ok) return json({ error: "Prijava je istekla ili nije valjana." }, 401);
        const user = await authResponse.json();
        if (String(user?.email || "").trim().toLowerCase() !== "patriasoul@protonmail.com" || !user?.email_confirmed_at) {
          return json({ error: "Samo potvrđeni vlasnički račun smije upravljati GitHub razvojem." }, 403);
        }
      } catch {
        return json({ error: "Provjera vlasničke prijave trenutačno nije dostupna." }, 503);
      }

      const repo = "cn-dom/cuvari-nasljeda";
      const githubHeaders = {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + env.GITHUB_TOKEN,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "PatriaSoul-CuvarAI"
      };
      const github = async (path, method = "GET", body) => {
        const response = await fetch("https://api.github.com" + path, {
          method, headers: { ...githubHeaders, ...(body ? { "Content-Type": "application/json" } : {}) },
          ...(body ? { body: JSON.stringify(body) } : {})
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error("GitHub API zahtjev nije uspio.");
          error.status = response.status;
          throw error;
        }
        return payload;
      };
      const validBranch = (value) => typeof value === "string" && /^cuvar-ai\/[a-z0-9][a-z0-9._/-]{2,70}$/.test(value) && !value.includes("..") && !value.endsWith("/");
      const validReadBranch = (value) => value === "main" || validBranch(value);
      const validReadPath = (value) => typeof value === "string" && value.length <= 180 &&
        !value.startsWith("/") && !value.includes("..") && !value.includes("\\") &&
        !/(^|\/)\.env(\.|$)/i.test(value) &&
        !/^(\.github\/|supabase\/|node_modules\/|dist\/|coverage\/)/i.test(value) &&
        !/(^|\/)(secrets?|credentials?)(\.|\/|$)/i.test(value) &&
        !/(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml)$/i.test(value);
      const validPath = (value) => typeof value === "string" && value.length <= 180 &&
        !value.startsWith("/") && !value.includes("..") && !value.includes("\\") &&
        !/(^|\/)\.env(\.|$)/i.test(value) &&
        !/^(\.github\/|supabase\/|wrangler\.|worker\.js$|package(-lock)?\.json$|npm-shrinkwrap\.json$)/i.test(value) &&
        !/(^|\/)(secrets?|credentials?)(\/|\.|$)/i.test(value);

      try {
        if (request.method === "GET") {
          const [repository, commits] = await Promise.all([
            github("/repos/" + repo),
            github("/repos/" + repo + "/commits?sha=main&per_page=1")
          ]);
          let runs = { workflow_runs: [] };
          let workflowsAvailable = true;
          try {
            runs = await github("/repos/" + repo + "/actions/runs?branch=main&per_page=5");
          } catch (error) {
            if (error.status === 403) workflowsAvailable = false;
            else throw error;
          }
          const latest = Array.isArray(commits) ? commits[0] : null;
          return json({
            connected: true, repository: repository.full_name, defaultBranch: repository.default_branch,
            openIssues: repository.open_issues_count,
            latestCommit: latest ? {
              sha: latest.sha,
              message: String(latest.commit?.message || "").split("\n")[0].slice(0, 180),
              date: latest.commit?.committer?.date || latest.commit?.author?.date || null,
              url: latest.html_url
            } : null,
            workflowsAvailable,
            workflowNotice: workflowsAvailable ? null : "Za pregled GitHub Actions rezultata dodaj dozvolu Actions: Read na GitHub token.",
            workflows: (runs.workflow_runs || []).map(run => ({
              name: run.name, status: run.status, conclusion: run.conclusion,
              updatedAt: run.updated_at, url: run.html_url
            })),
            checkedAt: new Date().toISOString()
          });
        }

        const body = await request.json();
        if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Neispravan zahtjev." }, 400);

        if (body.action === "create_branch") {
          if (!validBranch(body.branch)) return json({ error: "Naziv grane mora počinjati s cuvar-ai/." }, 400);
          const base = await github("/repos/" + repo + "/git/ref/heads/main");
          const created = await github("/repos/" + repo + "/git/refs", "POST", {
            ref: "refs/heads/" + body.branch, sha: base.object.sha
          });
          return json({ ok: true, branch: created.ref.replace("refs/heads/", ""), sha: created.object.sha }, 201);
        }

        if (body.action === "list_files") {
          if (!validReadBranch(body.branch)) return json({ error: "Dopuštena je samo main ili razvojna grana cuvar-ai/*." }, 400);
          const ref = await github("/repos/" + repo + "/git/ref/heads/" + body.branch.split("/").map(encodeURIComponent).join("/"));
          const tree = await github("/repos/" + repo + "/git/trees/" + ref.object.sha + "?recursive=1");
          if (tree.truncated) return json({ error: "GitHub je skratio popis datoteka. Pregledaj uži dio repozitorija." }, 413);
          const files = (tree.tree || []).filter(item =>
            item.type === "blob" && validReadPath(item.path) &&
            /\.(jsx?|tsx?|css|scss|jsonc?|md|html|ya?ml|sql)$/i.test(item.path) &&
            Number(item.size || 0) <= 120000
          ).slice(0, 800).map(item => ({ path: item.path, size: item.size || 0 }));
          return json({ branch: body.branch, total: files.length, files, truncated: (tree.tree || []).length > files.length });
        }

        if (body.action === "read_file") {
          if (!validReadBranch(body.branch) || !validReadPath(body.path)) return json({ error: "Nedopuštena grana ili putanja datoteke." }, 400);
          const file = await github("/repos/" + repo + "/contents/" + body.path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(body.branch));
          if (file.type !== "file" || !file.content || Number(file.size || 0) > 120000) return json({ error: "Datoteka nije podržana tekstualna datoteka ili je prevelika." }, 400);
          const binary = atob(file.content.replace(/\s/g, ""));
          const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
          return json({ path: body.path, content: new TextDecoder().decode(bytes), sha: file.sha, size: file.size, branch: body.branch });
        }

        if (body.action === "get_file") {
          if (!validBranch(body.branch) || !validPath(body.path)) return json({ error: "Nedopuštena grana ili putanja datoteke." }, 400);
          const file = await github("/repos/" + repo + "/contents/" + body.path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(body.branch));
          if (file.type !== "file" || !file.content) return json({ error: "Tražena putanja nije obična tekstualna datoteka." }, 400);
          const binary = atob(file.content.replace(/\s/g, ""));
          const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
          return json({ path: body.path, content: new TextDecoder().decode(bytes), sha: file.sha, size: file.size });
        }

        if (body.action === "write_file") {
          if (!validBranch(body.branch) || !validPath(body.path) || typeof body.content !== "string" ||
              body.content.length > 200000 || typeof body.message !== "string" || body.message.length > 160) {
            return json({ error: "Neispravni podaci ili putanja. Datoteka smije imati najviše 200 KB." }, 400);
          }
          let sha;
          try {
            const current = await github("/repos/" + repo + "/contents/" + body.path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(body.branch));
            if (current.type !== "file") return json({ error: "Putanja nije obična datoteka." }, 400);
            sha = current.sha;
          } catch (error) {
            if (error.status !== 404) throw error;
          }
          const bytes = new TextEncoder().encode(body.content);
          let binary = "";
          for (let offset = 0; offset < bytes.length; offset += 0x8000) {
            binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
          }
          const result = await github("/repos/" + repo + "/contents/" + body.path.split("/").map(encodeURIComponent).join("/"), "PUT", {
            message: body.message, content: btoa(binary), branch: body.branch, ...(sha ? { sha } : {})
          });
          return json({ ok: true, path: body.path, branch: body.branch, commit: result.commit?.sha || null }, 200);
        }

        if (body.action === "create_pr") {
          if (!validBranch(body.branch) || typeof body.title !== "string" || !body.title.trim() ||
              body.title.length > 180 || typeof body.description !== "string" || body.description.length > 12000) {
            return json({ error: "Neispravni podaci za Pull Request." }, 400);
          }
          const result = await github("/repos/" + repo + "/pulls", "POST", {
            title: body.title.trim(), head: body.branch, base: "main",
            body: body.description, draft: true, maintainer_can_modify: false
          });
          return json({ ok: true, number: result.number, url: result.html_url, state: result.state, draft: result.draft }, 201);
        }

        return json({ error: "Nepoznata GitHub radnja." }, 400);
      } catch (error) {
        const status = error.status === 404 ? 404 : error.status === 422 ? 409 : error.status === 403 ? 502 : 502;
        return json({
          error: status === 404 ? "GitHub resurs nije pronađen." :
            status === 409 ? "GitHub je odbio promjenu. Provjeri postoji li grana ili je li datoteka ažurna." :
            "GitHub trenutačno nije dovršio zahtjev."
        }, status);
      }
    }

    if (url.pathname === "/api/saint") {
      if (request.method !== "GET") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
      }

      const date = url.searchParams.get("date") || "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return Response.json({ error: "Neispravan datum sveca dana." }, { status: 400 });
      }

      try {
        const upstream = await fetch("https://katolicki-kalendar.verbum.hr/kalendar/" + date + "/", {
          headers: {
            "Accept": "text/html",
            "User-Agent": "Mozilla/5.0 (compatible; PatriaSoulCalendar/1.0)"
          },
          cf: { cacheTtl: 3600, cacheEverything: true }
        });
        if (!upstream.ok) throw new Error("Kalendar HTTP " + upstream.status);

        const body = htmlToText(await upstream.text());
        const sectionMatch = body.match(/Sveci i imendani\s*([\s\S]*?)(?=\n(?:####\s*)?Ukratko\b|$)/i);
        const section = sectionMatch?.[1]?.replace(/\s+/g, " ").trim() || "";
        const names = section.replace(/^(?:Koji se sveci slave i tko ima imendan[^?]*\?\s*)/i, "").replace(/\b(?:U kalendaru|Podijelite|Markdown)\b/gi, " ").replace(/\s+/g, " ").replace(/[|•·]+$/g, "").trim();
        if (names.length < 3 || names.length > 240) throw new Error("Kalendar ne sadrži očekivani popis svetaca.");

        return Response.json(
          { date, names, source: "Katolički kalendar Verbum", sourceUrl: "https://katolicki-kalendar.verbum.hr/kalendar/" + date + "/" },
          { headers: { "Cache-Control": "public, max-age=1800, s-maxage=3600", "X-Content-Type-Options": "nosniff" } }
        );
      } catch {
        return Response.json(
          { error: "Katolički kalendar trenutačno nije dostupan." },
          { status: 502, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    if (url.pathname === "/api/liturgy") {
      if (request.method !== "GET") {
        return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
      }

      const slug = url.searchParams.get("slug") || "";
      if (!/^(ponedjeljak|utorak|srijeda|četvrtak|cetvrtak|petak|subota|nedjelja)-\d{1,2}-\d{1,2}-\d{4}$/.test(slug)) {
        return Response.json({ error: "Neispravan datum liturgije." }, { status: 400 });
      }

      const page = "https://hilp.hr/liturgija-dana/" + slug + "/";
      const sources = [
        { url: page, html: true },
        { url: "https://r.jina.ai/https://hilp.hr/liturgija-dana/" + slug + "/", html: false },
        { url: "https://r.jina.ai/http://hilp.hr/liturgija-dana/" + slug + "/", html: false }
      ];

      for (const source of sources) {
        try {
          const upstream = await fetch(source.url, {
            headers: {
              "Accept": source.html ? "text/html, text/plain;q=0.9" : "text/plain",
              "User-Agent": "Mozilla/5.0 (compatible; PatriaSoulLiturgija/1.0)"
            },
            cf: { cacheTtl: 900, cacheEverything: true }
          });
          if (!upstream.ok) continue;

          const original = await upstream.text();
          const body = source.html ? htmlToText(original) : original;
          if (body.length < 500 || !/Evanđelje/i.test(body) || !/(Lk|Mt|Mk|Iv)\s*\d/i.test(body)) continue;

          return new Response(body, {
            status: 200,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "public, max-age=900, s-maxage=900",
              "X-Content-Type-Options": "nosniff"
            }
          });
        } catch {
          // Pokušaj sljedeći izvor prije prikaza poruke o nedostupnosti.
        }
      }

      return Response.json(
        { error: "Liturgijski izvor HILP trenutačno nije dostupan." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (url.pathname === "/api/youtube-search") {
      if (request.method !== "GET") {
        return Response.json({ error: "Dopuštena je samo GET metoda." }, { status: 405, headers: { Allow: "GET" } });
      }

      const query = (url.searchParams.get("q") || "").trim().slice(0, 160);
      const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers }
      });

      if (query.length < 2) return json({ error: "Upiši barem dva znaka za pretragu." }, 400);
      if (!env.YOUTUBE_API_KEY) return json({ error: "YouTube pretraga nije aktivirana: nedostaje Cloudflare tajna YOUTUBE_API_KEY." }, 503);

      const cache = typeof caches !== "undefined" ? caches.default : null;
      const cacheUrl = new URL("/api/youtube-search-cache", url.origin);
      cacheUrl.searchParams.set("q", query.toLocaleLowerCase("hr"));
      const cacheRequest = new Request(cacheUrl.toString(), { method: "GET" });
      if (cache) {
        const cached = await cache.match(cacheRequest);
        if (cached) return cached;
      }

      const apiUrl = new URL("https://www.googleapis.com/youtube/v3/search");
      apiUrl.searchParams.set("part", "snippet");
      apiUrl.searchParams.set("type", "video");
      apiUrl.searchParams.set("maxResults", "12");
      apiUrl.searchParams.set("safeSearch", "moderate");
      apiUrl.searchParams.set("relevanceLanguage", "hr");
      apiUrl.searchParams.set("regionCode", "HR");
      apiUrl.searchParams.set("q", query);
      apiUrl.searchParams.set("key", env.YOUTUBE_API_KEY);

      try {
        const upstream = await fetch(apiUrl.toString());
        let payload;
        try {
          payload = await upstream.json();
        } catch {
          return json({ error: "YouTube je vratio neispravan odgovor. Pokušaj ponovno kasnije." }, 502);
        }
        if (!upstream.ok) {
          const apiError = payload?.error || {};
          const reason = apiError.errors?.[0]?.reason || apiError.status || "";
          const detail = String(apiError.message || "").slice(0, 240);
          return json({
            error: upstream.status === 403
              ? "YouTube API je odbio zahtjev. Provjeri je li YouTube Data API v3 uključen, je li ključ valjan i odgovaraju li mu ograničenja."
              : "YouTube trenutačno nije vratio rezultate. Pokušaj ponovno kasnije.",
            ...(reason ? { reason } : {}),
            ...(detail ? { detail } : {})
          }, upstream.status === 403 ? 503 : upstream.status);
        }

        const items = (Array.isArray(payload.items) ? payload.items : []).map((item) => ({
          id: { videoId: item.id?.videoId || "" },
          snippet: {
            title: item.snippet?.title || "",
            description: item.snippet?.description || "",
            channelTitle: item.snippet?.channelTitle || "",
            publishedAt: item.snippet?.publishedAt || "",
            thumbnails: item.snippet?.thumbnails || {}
          }
        })).filter((item) => item.id.videoId);

        const response = json({ items }, 200, { "Cache-Control": "public, max-age=300, s-maxage=600" });
        if (cache) await cache.put(cacheRequest, response.clone());
        return response;
      } catch {
        return json({ error: "Povezivanje s YouTubeom trenutačno nije uspjelo." }, 502);
      }
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get("content-type") || "";
    const isHtml = contentType.includes("text/html");
    const isVideoArchive = url.pathname === "/video-arhiva.html" || url.pathname.startsWith("/video-arhiva/");
    const isDedicatedMusicPage = url.pathname === "/hrvatski-val.html";
    if (isHtml && !isVideoArchive && !isDedicatedMusicPage && request.method === "GET") {
      return new HTMLRewriter()
        .on("body", {
          element(element) {
            element.append('<script type="module" src="/assets/global-player.js"></script>', { html: true });
          }
        })
        .transform(assetResponse);
    }
    return assetResponse;
  }
};
