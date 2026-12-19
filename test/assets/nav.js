const header = document.querySelector(".site-header");
const inner = header?.querySelector(".header-inner");
const menu = header?.querySelector(".site-menu");

if (header && inner && menu) {
  let wasWide = false;

  const updateLayout = () => {
    const wasOpen = menu.matches(":popover-open");
    header.classList.add("is-measuring", "is-wide");
    const wide = inner.scrollWidth <= inner.clientWidth;

    header.classList.toggle("is-wide", wide);
    if (wide) {
      menu.removeAttribute("popover");
    } else {
      menu.setAttribute("popover", "auto");
      if (wasOpen && !wasWide) {
        try {
          menu.showPopover();
        } catch {
          // Ignore if popover API is unsupported in this browser.
        }
      }
    }

    wasWide = wide;
    requestAnimationFrame(() => header.classList.remove("is-measuring"));
  };

  const observer = new ResizeObserver(() => updateLayout());
  observer.observe(header);
  observer.observe(menu);
  updateLayout();
}

const liveStatus = document.getElementById("copy-status");
for (const block of document.querySelectorAll(".code-block")) {
  const pre = block.querySelector("pre");
  if (!pre) continue;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-btn";
  button.textContent = "Copy";
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent ?? "");
      button.textContent = "Copied";
      if (liveStatus) liveStatus.textContent = "Code copied to clipboard.";
      setTimeout(() => {
        button.textContent = "Copy";
      }, 1500);
    } catch {
      button.textContent = "Select";
    }
  });
  block.append(button);
}
