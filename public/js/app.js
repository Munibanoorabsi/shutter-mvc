// Shutter dynamic front end. Added to the original pages with one <script> line.
(function () {
  const api = async (url, opts = {}) => {
    const res = await fetch(url, {
      ...opts,
      headers: { "Content-Type": "application/json", "X-Client-Id": clientId(), ...(opts.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
  };
  function clientId() {
    let id = localStorage.getItem("shutterClientId");
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2));
      localStorage.setItem("shutterClientId", id);
    }
    return id;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);

  function toast(msg) {
    const el = document.createElement("div");
    el.textContent = msg;
    el.setAttribute("role", "status");
    el.className = "fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 rounded bg-[#333] px-4 py-2 text-sm text-white shadow-lg";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  const tile = (p) =>
    `<a href="${esc(p.fullUrl)}" target="_blank" data-id="${esc(p._id)}" class="relative block">` +
    `<img src="${esc(p.thumbUrl)}" alt="${esc(p.title)}" class="h-64 w-full object-cover"></a>`;

  // ---------- Wedding / Couples gallery pages ----------
  const gallery = document.getElementById("gallery");
  if (gallery && gallery.tagName === "SECTION") {
    const category = /Couples/i.test(location.pathname) ? "couples" : "wedding";
    const selectToggle = document.getElementById("select-toggle");
    const counter = [...document.querySelectorAll("div")].find((d) => /of \d+ selected/.test(d.textContent) && !d.children.length);
    const favBox = document.getElementById("favorites");
    let photos = [];
    const selected = new Set();

    const paintSelection = () => {
      gallery.querySelectorAll("a[data-id]").forEach((a) => {
        const on = selected.has(a.dataset.id);
        a.classList.toggle("ring-4", on);
        a.classList.toggle("ring-[#5fa8ad]", on);
        a.setAttribute("aria-pressed", selectToggle && selectToggle.checked ? String(on) : "");
      });
      if (counter) counter.textContent = `${selected.size} of ${photos.length} selected`;
    };

    async function load(q) {
      try {
        photos = await api(`/api/photos?category=${category}&q=${encodeURIComponent(q || "")}`);
        gallery.innerHTML = photos.length
          ? photos.map(tile).join("")
          : `<p class="col-span-full py-10 text-center text-sm">No photos match "${esc(q)}".</p>`;
        selected.clear();
        paintSelection();
      } catch (e) { toast(e.message); }
    }

    async function loadFavorites() {
      if (!favBox) return;
      try {
        const favs = await api("/api/favorites");
        const body = favs.length
          ? `<div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">` +
            favs.map((f) =>
              `<div class="relative"><a href="${esc(f.photo.fullUrl)}" target="_blank"><img src="${esc(f.photo.thumbUrl)}" alt="${esc(f.photo.title)}" class="h-28 w-full object-cover"></a>` +
              `<button type="button" data-remove="${esc(f.photo._id)}" aria-label="Remove ${esc(f.photo.title)} from favorites" class="absolute right-1 top-1 bg-white/90 px-2 text-sm">×</button></div>`).join("") +
            `</div>`
          : `<p class="mt-2 text-sm">Your favorite photos will appear here.</p>`;
        favBox.innerHTML = `<h2 class="text-lg font-bold">Favorites</h2>` + body;
      } catch (e) { toast(e.message); }
    }

    // Click a photo while "SELECT PHOTOS" is on -> select it instead of opening it
    gallery.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-id]");
      if (!a || !selectToggle || !selectToggle.checked) return;
      e.preventDefault();
      selected.has(a.dataset.id) ? selected.delete(a.dataset.id) : selected.add(a.dataset.id);
      paintSelection();
    });
    if (selectToggle) selectToggle.addEventListener("change", () => { selected.clear(); paintSelection(); });

    // Buttons/links shown in select mode
    document.querySelectorAll("main a, main label:not([for]), main span.underline").forEach((a) => {
      let t = a.textContent.trim();
      if (t === "Select All") t = "All";
      a.style.cursor = "pointer";
      if (t === "ADD TO FAVORITES") a.addEventListener("click", async (e) => {
        e.preventDefault();
        if (!selected.size) return toast("Click photos to select them first");
        try {
          const r = await api("/api/favorites", { method: "POST", body: JSON.stringify({ photoIds: [...selected] }) });
          toast(`${r.added} photo(s) added to favorites`);
          await loadFavorites();
          favBox && favBox.scrollIntoView({ behavior: "smooth" });
        } catch (err) { toast(err.message); }
      });
      if (t === "DOWNLOAD") a.addEventListener("click", (e) => {
        e.preventDefault();
        if (!selected.size) return toast("Click photos to select them first");
        photos.filter((p) => selected.has(p._id)).forEach((p) => window.open(p.fullUrl, "_blank"));
      });
      if (t === "All" || t === "None") a.addEventListener("click", (e) => {
        e.preventDefault();
        selected.clear();
        if (t === "All") photos.forEach((p) => selected.add(p._id));
        paintSelection();
      });
    });

    if (favBox) favBox.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-remove]");
      if (!b) return;
      try { await api(`/api/favorites/${b.dataset.remove}`, { method: "DELETE" }); loadFavorites(); }
      catch (err) { toast(err.message); }
    });

    // Header search box searches the database
    document.querySelectorAll('form input[name="q"]').forEach((input) => {
      input.value = params.get("q") || "";
      input.form.addEventListener("submit", (e) => {
        e.preventDefault();
        load(input.value.trim());
        history.replaceState(null, "", input.value.trim() ? `?q=${encodeURIComponent(input.value.trim())}#gallery` : location.pathname);
        gallery.scrollIntoView({ behavior: "smooth" });
      });
    });

    load(params.get("q") || "");
    loadFavorites();
  }

  // ---------- Client Access page ----------
  const galleryInput = document.querySelector('input[name="gallery"]');
  if (galleryInput) {
    const msg = document.createElement("p");
    msg.setAttribute("role", "alert");
    msg.className = "mt-3 text-[12px] text-[#b42318]";
    galleryInput.form.appendChild(msg);
    galleryInput.form.addEventListener("submit", async (e) => {
      e.preventDefault();
      msg.textContent = "";
      try {
        const g = await api(`/api/galleries/${encodeURIComponent(galleryInput.value.trim())}`);
        location.href = g.page;
      } catch (err) { msg.textContent = err.message; }
    });

    // "Search photos" boxes in the header/footer: show results from the database
    const search = params.get("search");
    if (search) {
      const main = document.querySelector("main");
      const box = document.createElement("section");
      box.className = "mt-10 w-full max-w-5xl text-left";
      main.insertBefore(box, main.lastElementChild);
      api(`/api/photos?q=${encodeURIComponent(search)}`).then((list) => {
        box.innerHTML = `<h2 class="mb-4 text-[14px] text-[#555]">${list.length} photo(s) for "${esc(search)}"</h2>` +
          `<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">${list.map(tile).join("")}</div>`;
      }).catch((e) => toast(e.message));
      document.querySelectorAll('input[name="search"]').forEach((i) => (i.value = search));
    }
  }
})();
