(() => {
  const LOGIN_SELECTOR =
    'a[href*="/accounts/login"], a[href*="/accounts/emailsignup"], input[name="password"]';
  const BANNER_ID = "ipv-banner";

  // ds_user_id is only set while logged in; leave the site alone in that case.
  const isLoggedIn = () => /(?:^|;\s*)ds_user_id=\d/.test(document.cookie);
  const isLoginPage = () => location.pathname.startsWith("/accounts/login");

  const label = (el) => el.textContent.trim().toLowerCase();

  // The popup uses plain buttons, so also compare their text with the page's
  // own login links. That keeps detection working in other languages.
  function isLoginDialog(dialog) {
    // An opened post is also a dialog and may contain a "log in" link.
    if (dialog.querySelector("article, time, main")) return false;
    if (dialog.querySelector(LOGIN_SELECTOR)) return true;
    const labels = new Set(["log in", "sign up"]);
    for (const link of document.querySelectorAll(LOGIN_SELECTOR)) {
      if (label(link)) labels.add(label(link));
    }
    return [...dialog.querySelectorAll('button, a, [role="button"]')].some(
      (el) => labels.has(label(el))
    );
  }

  // Keep the popup mounted but hidden: closing it makes the site open a new one
  // on the next scroll, which moves the page to the top every time.
  function hideLoginDialogs() {
    // The site may reuse a layer for another dialog, such as the cookie prompt.
    for (const root of document.querySelectorAll("[data-ipv-hidden]")) {
      const dialogs = [...root.querySelectorAll('[role="dialog"]')];
      if (root.matches('[role="dialog"]')) dialogs.push(root);
      if (!dialogs.some(isLoginDialog)) root.removeAttribute("data-ipv-hidden");
    }
    // Without page content behind it, hiding the dialog leaves a blank page.
    const main = document.querySelector("main");
    if (!main) return;
    for (const dialog of document.querySelectorAll('[role="dialog"]')) {
      if (dialog.closest("[data-ipv-hidden]") || !isLoginDialog(dialog)) continue;
      let root = dialog;
      for (
        let el = dialog.parentElement;
        el && el !== document.body && !el.contains(main);
        el = el.parentElement
      ) {
        root = el;
      }
      root.setAttribute("data-ipv-hidden", "");
    }
  }

  // While a popup is open the site turns the page into a fixed #scrollview box
  // and scrolls to 0. content.css cancels the box; this restores the position.
  let lastY = 0;
  let lastPath = location.pathname;
  let locked = false;
  let lockChangedAt = -Infinity;
  let userJumpAt = -Infinity;

  for (const type of ["keydown", "pointerdown", "pointerup"]) {
    window.addEventListener(
      type,
      (event) => {
        if (type !== "keydown" || ["Home", "PageUp", "ArrowUp"].includes(event.key)) {
          userJumpAt = performance.now();
        }
      },
      true
    );
  }

  function keepScroll() {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      lastY = 0;
      lockChangedAt = -Infinity;
    }
    const justChanged = performance.now() - lockChangedAt < 1000;
    // Further popups also scroll to 0 while the page is already locked. A user
    // cannot cover that distance in one step except with the keys or scrollbar.
    const forced = locked && lastY > 300 && performance.now() - userJumpAt > 1000;
    if (window.scrollY < 5 && ((justChanged && lastY > 100) || forced)) {
      window.scrollTo({ top: lastY, behavior: "instant" });
    } else {
      lastY = window.scrollY;
    }
  }

  function checkLock() {
    const now = Boolean(document.getElementById("scrollview"));
    if (now === locked) return;
    locked = now;
    lockChangedAt = performance.now();
    keepScroll();
  }

  window.addEventListener("scroll", () => {
    if (!isLoggedIn()) keepScroll();
  });

  // Clicking a post while logged out only opens the login popup, so go to the
  // public view instead. Modified clicks (new tab etc.) keep working normally.
  document.addEventListener(
    "click",
    (event) => {
      if (isLoggedIn() || event.button !== 0) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (location.pathname.includes("/embed")) return;
      const link = event.target.closest?.("main a[href]");
      if (!link || !/\/(p|reel|tv)\/[\w-]+\/?$/.test(new URL(link.href).pathname)) return;
      const url = toEmbedUrl(link.href);
      if (!url) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(url);
    },
    true
  );

  function updateBanner() {
    const next = new URLSearchParams(location.search).get("next");
    const target = isLoginPage() ? toEmbedUrl(next) : null;
    const existing = document.getElementById(BANNER_ID);
    if (!target) {
      existing?.remove();
      return;
    }
    if (existing) return;
    const link = document.createElement("a");
    link.id = BANNER_ID;
    link.href = target;
    link.textContent = "Open public view without logging in";
    document.body.append(link);
  }

  function update() {
    const active = !isLoggedIn() && !isLoginPage();
    document.documentElement.toggleAttribute("data-ipv-on", active);
    if (active) {
      checkLock();
      hideLoginDialogs();
    }
    if (!isLoggedIn()) updateBanner();
  }

  // Runs before the browser paints, so the popup and the jump are not visible.
  new MutationObserver(update).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["id"],
  });

  update();
})();
