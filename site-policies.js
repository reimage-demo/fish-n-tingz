(() => {
  const mobile = matchMedia("(max-width:700px), (max-height:500px) and (max-width:950px) and (pointer:coarse)");
  const header = document.querySelector(".site-header");
  const toggle = header.querySelector(".nav-toggle");
  const menu = document.createElement("dialog");
  // Row-top coordinates in CSS pixels, measured from the visible viewport.
  const rowPositions = [[667, 60], [750, 99], [812, 140], [844, 163], [932, 230]];
  function alignFirstMenuRow() {
    if (!menu.open) return;
    const area = menu.querySelector('.square-scroll');
    const height = menu.getBoundingClientRect().height;
    let top = rowPositions[0][1];
    for (let i = 1; i < rowPositions.length; i++) {
      const [low, start] = rowPositions[i - 1];
      const [high, end] = rowPositions[i];
      const fraction = Math.max(0, Math.min(1, (height - low) / (high - low)));
      top += fraction * (end - start);
    }
    const space = Math.max(0, top - area.getBoundingClientRect().top);
    area.style.setProperty('--menu-leading-space', space + 'px');
  }
  const rowObserver = new ResizeObserver(alignFirstMenuRow);
  rowObserver.observe(menu);
  menu.className = "square-menu";
  menu.id = "mobile-navigation";
  menu.setAttribute("aria-label", "Main navigation");
  menu.innerHTML = '<div class="square-top"><button class="square-close" type="button" aria-label="Close navigation"></button></div><div class="square-scroll"><nav class="square-links" aria-label="Main navigation"></nav><div class="square-social" role="group" aria-label="Social profiles"></div></div>';
  menu.insertAdjacentHTML('beforeend', '<p class="menu-credit"><span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a></p>');
  document.body.append(menu);
  toggle.setAttribute("aria-controls", menu.id);
  toggle.setAttribute("aria-haspopup", "dialog");
  const close = menu.querySelector("button");
  const logo = header.querySelector(".brand, .venue-brands");
  const menuLogo = logo.cloneNode(true);
  menuLogo.classList.add("square-identity");
  menu.querySelector(".square-top").prepend(menuLogo);
  function copyLinks(source, target) {
    target.replaceChildren(...Array.from(source, a => {
      const copy = a.cloneNode(true);
      copy.className = a.classList.contains("mobile-order-link") ? "menu-primary" : "";
      copy.removeAttribute("data-nav");
      return copy;
    }));
  }
  let position;
  function align() {
    const box = toggle.getBoundingClientRect();
    const mark = logo.getBoundingClientRect();
    close.style.left = box.left + box.width / 2 + "px";
    close.style.top = box.top + box.height / 2 + "px";
    Object.assign(menuLogo.style, {left:mark.left+"px", top:mark.top+"px", width:mark.width+"px", height:mark.height+"px"});
    menu.style.setProperty("--bar-bottom", header.getBoundingClientRect().bottom+"px");
  }
  function dismiss() {
    if (!menu.open) return;
    menu.close();
    document.documentElement.classList.remove("menu-locked");
    window.scrollTo({left:position.x,top:position.y,behavior:"instant"});
    toggle.setAttribute("aria-expanded","false");
    toggle.focus({preventScroll:true});
  }
  toggle.addEventListener("click", event => {
    if (!mobile.matches) return;
    position = {x:scrollX, y:scrollY};
    align();
    copyLinks(header.querySelectorAll("#main-navigation > a"), menu.querySelector("nav"));
    copyLinks(header.querySelectorAll(".header-social a"), menu.querySelector(".square-social"));
    menu.dataset.input = event.detail === 0 ? "keyboard" : "pointer";
    document.documentElement.classList.add("menu-locked");
    toggle.setAttribute("aria-expanded","true");
    menu.showModal();
    alignFirstMenuRow();
    rowObserver.observe(menu.querySelector('.square-scroll'), {box: 'border-box'});
    menu.querySelector('.square-scroll').scrollTop = 0;
    close.focus({preventScroll:true});
  });
  close.addEventListener("click", dismiss);
  menu.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
  menu.addEventListener("pointerdown", () => {menu.dataset.input="pointer"});
  menu.addEventListener("keydown", event => {
    menu.dataset.input="keyboard";
    if (event.key !== "Tab") return;
    const controls = menu.querySelectorAll("button,a[href]");
    const first=controls[0], last=controls[controls.length-1];
    if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  menu.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    dismiss();
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search && url.hash) {
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target) {
        event.preventDefault();
        if(location.hash !== url.hash) history.pushState(null,"",url.hash);
        target.scrollIntoView({behavior:"instant",block:"start"});
      }
    }
  });
  mobile.addEventListener("change", dismiss);
  window.addEventListener("resize", () => {if(menu.open) align()});
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--mobile-header-height",header.offsetHeight+"px");
  }).observe(header);

  const small = matchMedia("(max-width:640px)");
  function sizeFooter() {
    for (const group of document.querySelectorAll(".public-footer details")) group.open = !small.matches;
  }
  sizeFooter();
  small.addEventListener("change",sizeFooter);

  const key = "fnt-optional-consent-v1";
  const notice = document.createElement("section");
  notice.className = "cookie-notice";
  notice.setAttribute("aria-label","Cookie preferences");
  notice.innerHTML = '<div><p>We save your menu picks on this device. This site currently uses no optional analytics or advertising cookies.</p><a href="privacy.html#cookies">Cookie settings</a></div><div class="cookie-notice-actions"><button type="button" data-choice="accepted">Accept optional</button><button type="button" data-choice="rejected">Reject optional</button></div>';
  document.body.append(notice);
  const choices = notice.querySelectorAll("button");
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const valid = value => ["accepted","rejected"].includes(value);
  notice.hidden = valid(saved);
  let opener;
  function settings(event) {
    event.preventDefault();
    opener = event.currentTarget;
    notice.hidden=false;
    for(const button of choices) button.setAttribute("aria-pressed",String(saved===button.dataset.choice));
    (notice.querySelector('[aria-pressed="true"]') || choices[0]).focus({preventScroll:true});
  }
  for(const link of document.querySelectorAll("[data-cookie-settings]")) link.addEventListener("click",settings);
  notice.querySelector("a").addEventListener("click", event => {
    settings(event);
    let detail = notice.querySelector(".preference-detail");
    if (!detail) {
      detail=document.createElement("p");
      detail.className="preference-detail";
      notice.firstElementChild.append(detail);
    }
    detail.textContent = valid(saved) ? "Your saved choice is "+saved+". Choose either option to update it." : "Your choice applies across Fish N Tingz pages. You can change it anytime in the footer.";
  });
  for (const button of choices) button.addEventListener("click", () => {
    saved=button.dataset.choice;
    try { localStorage.setItem(key,saved); } catch {}
    notice.hidden=true;
    notice.querySelector(".preference-detail")?.remove();
    if (opener && !notice.contains(opener)) opener.focus({preventScroll:true});
    opener=null;
  });
  window.addEventListener("storage",event => {
    if(event.key===key || event.key===null){saved=event.newValue;notice.hidden=valid(saved);}
  });
  new ResizeObserver(() => document.body.style.setProperty("--notice-space",(notice.offsetHeight+32)+"px")).observe(notice);
})();
