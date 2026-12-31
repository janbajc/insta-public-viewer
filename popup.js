const target = document.getElementById("target");
const error = document.getElementById("error");

// Prefill with the current page when it is a profile or post.
chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
  if (!target.value && tab?.url && toEmbedUrl(tab.url)) {
    target.value = tab.url;
    target.select();
  }
});

document.getElementById("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const url = toEmbedUrl(target.value);
  error.hidden = Boolean(url);
  if (url) chrome.tabs.create({ url });
});
