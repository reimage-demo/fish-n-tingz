// Supply the desktop action on pages with a supplemental header.
const desktop = matchMedia("(min-width: 961px)");
let mounted;
function updateDesktopAction() {
  if (mounted) { mounted.remove(); mounted = null; }
  if (!desktop.matches) return;
  const actions = document.createElement("template");
  actions.innerHTML = "<div class=\"desktop-customer-actions\"><a href=\"https://www.instagram.com/fishntingz01/\" aria-label=\"Fish N Tingz on Instagram\" title=\"Instagram\"><img src=\"assets/brand/social-instagram.svg\" width=\"18\" height=\"18\" alt=\"\" loading=\"eager\" decoding=\"async\"></a><a href=\"https://www.facebook.com/fishntingz01\" aria-label=\"Fish N Tingz on Facebook\" title=\"Facebook\"><img src=\"assets/brand/social-facebook-f.svg\" width=\"18\" height=\"18\" alt=\"\" loading=\"eager\" decoding=\"async\"></a><a class=\"desktop-primary-action\" href=\"https://www.toasttab.com/fishntingzbarandgrill/v3/\">Order online</a></div>";
  const group = actions.content.firstElementChild;
  const primary = group.querySelector(".desktop-primary-action");
  const host = document.querySelector(".tour-header");
  if (host) {
    const booking = host.querySelector("a.book");
    if (booking) {
      primary.remove();
      booking.before(group);
      mounted = group;
      return;
    }
  }
  if (host) {
    host.append(group);
    mounted = group;
  } else {
    const header = document.createElement("header");
    header.className = "desktop-action-bar";
    const home = document.createElement("a");
    home.href = "index.html";
    home.textContent = "Fish N Tingz";
    header.append(home, group);
    document.body.prepend(header);
    mounted = header;
  }
}
updateDesktopAction();
desktop.addEventListener("change", updateDesktopAction);
