(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var KEY = "gh-lang";
  var PLACEHOLDER = "[يحتاج تأكيد / NEEDS INFO]";
  var PROGRAM_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSc6wz5qsPcbROKQ4hYcHjliRAFYQXdZxeuDvpbtY_o7bwwkTg/viewform";
  var TRAINING_FORM = "https://docs.google.com/forms/d/1rzq42H8cZC4evw84bb1HfDOmO1MHjzbCMQwfYsQpe8g/viewform";

  function currentLang() {
    return document.documentElement.lang === "en" ? "en" : "ar";
  }

  function textOf(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    var lang = currentLang();
    return obj[lang] || obj.ar || obj.en || "";
  }

  function setText(el, value) {
    el.textContent = "";
    var str = value == null ? "" : String(value);
    var idx = str.indexOf(PLACEHOLDER);
    if (idx === -1) {
      el.textContent = str;
      return;
    }
    if (idx > 0) el.appendChild(document.createTextNode(str.slice(0, idx)));
    var mark = document.createElement("span");
    mark.className = "needs-info";
    mark.dir = "ltr";
    mark.textContent = PLACEHOLDER;
    el.appendChild(mark);
    var rest = str.slice(idx + PLACEHOLDER.length);
    if (rest) el.appendChild(document.createTextNode(rest));
  }

  function applyLang(lang) {
    var isEn = lang === "en";
    document.documentElement.lang = isEn ? "en" : "ar";
    document.documentElement.dir = isEn ? "ltr" : "rtl";
    var attr = isEn ? "data-en" : "data-ar";
    document.querySelectorAll("[" + attr + "]").forEach(function (el) {
      var value = el.getAttribute(attr);
      if (value == null) return;
      if (el.hasAttribute("data-html")) el.innerHTML = value;
      else setText(el, value);
    });
    document.querySelectorAll("[data-ar-placeholder]").forEach(function (el) {
      el.placeholder = el.getAttribute(isEn ? "data-en-placeholder" : "data-ar-placeholder") || "";
    });
    document.querySelectorAll("[data-ar-aria]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute(isEn ? "data-en-aria" : "data-ar-aria") || "");
    });
    document.querySelectorAll("[data-ar-alt]").forEach(function (el) {
      el.alt = el.getAttribute(isEn ? "data-en-alt" : "data-ar-alt") || "";
    });
    var body = document.body;
    if (body && body.dataset.titleAr) {
      document.title = isEn ? body.dataset.titleEn : body.dataset.titleAr;
    }
    var meta = document.querySelector('meta[name="description"]');
    if (meta && body && body.dataset.descAr) {
      meta.setAttribute("content", isEn ? body.dataset.descEn : body.dataset.descAr);
    }
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", isEn ? "en_US" : "ar_AE");
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === (isEn ? "en" : "ar");
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    try { localStorage.setItem(KEY, isEn ? "en" : "ar"); } catch (e) {}
    updateWaLinks();
    document.dispatchEvent(new CustomEvent("gh-langchange"));
  }

  function waMessages() {
    var en = currentLang() === "en";
    return {
      rpl: en
        ? "Hello, I would like to ask about a Cambridge professional Bachelor's, Master's or Doctorate based on my work experience (RPL). There is no studying, and payment is arranged directly with the team."
        : "مرحباً، أود السؤال عن مؤهل مهني من كامبريدج (بكالوريوس أو ماجستير أو دكتوراه مهنية) عبر تقييم خبرتي العملية، من دون دراسة. والدفع يُرتَّب مباشرة مع الفريق.",
      training: en
        ? "Hello, I would like to ask about a GovernHealth training. I am a client in the GCC."
        : "مرحباً، أود السؤال عن تدريب من GovernHealth. أنا عميل في دول مجلس التعاون.",
      consulting: en
        ? "Hello, I would like to ask about healthcare consulting and governance for an organisation in the GCC."
        : "مرحباً، أود السؤال عن استشارات الحوكمة الصحية لجهة في دول مجلس التعاون.",
      ohs: en
        ? "Hello, I would like to ask about occupational health and safety."
        : "مرحباً، أود السؤال عن السلامة والصحة المهنية.",
      digital: en
        ? "Hello, I would like to ask about AI and digital training."
        : "مرحباً، أود السؤال عن تدريب الذكاء الاصطناعي والحلول الرقمية.",
      events: en
        ? "Hello, I would like to ask about a healthcare event."
        : "مرحباً، أود السؤال عن فعالية صحية.",
      podcast: en
        ? "Hello, I would like to book an episode on the Future Pulse podcast (نبض المستقبل)."
        : "مرحباً، أود حجز حلقة في بودكاست نبض المستقبل.",
      speaker: en
        ? "Hello, I would like to ask about joining as a speaker or trainer."
        : "مرحباً، أود السؤال عن الانضمام كمتحدث أو مدرب.",
      partnership: en
        ? "Hello, I would like to discuss a partnership or a corporate inquiry."
        : "مرحباً، أود الحديث عن شراكة أو استفسار مؤسسي.",
      general: en
        ? "Hello, I would like to speak with GovernHealth Partners."
        : "مرحباً، أود التواصل مع GovernHealth Partners."
    };
  }

  function updateWaLinks() {
    var messages = waMessages();
    function apply(nodes, key) {
      var href = "https://wa.me/971563888097?text=" + encodeURIComponent(messages[key] || messages.general);
      nodes.forEach(function (a) { a.href = href; });
    }
    apply(document.querySelectorAll("[data-wa-rpl]"), "rpl");
    apply(document.querySelectorAll("[data-wa-podcast]"), "podcast");
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      apply([a], a.getAttribute("data-wa") || "general");
    });
  }

  function initLang() {
    var stored = "ar";
    try { stored = localStorage.getItem(KEY) || "ar"; } catch (e) {}
    if (stored !== "en" && stored !== "ar") stored = "ar";
    applyLang(stored);
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"));
        var nav = document.getElementById("site-nav");
        var toggle = document.querySelector(".nav-toggle");
        if (nav && nav.classList.contains("is-open") && window.matchMedia("(max-width: 1280px)").matches) {
          toggle.focus();
        }
      });
    });
  }

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    function close() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    function open() {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    }
    toggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) close();
      else open();
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 1100px)").matches) close();
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      close();
    });
  }

  function safeUrl(url) {
    if (!url || typeof url !== "string") return "";
    var value = url.trim();
    if (/^https:\/\/[^\s]+$/i.test(value)) return value;
    if (/^mailto:[^\s]+$/i.test(value)) return value;
    if (/^(index|services|courses|work|podcast|about|contact|thanks)\.html([?#][^\s]*)?$/.test(value)) return value;
    return "";
  }

  function safeImg(src) {
    if (!src || typeof src !== "string") return "";
    if (/^assets\/[A-Za-z0-9_./-]+$/.test(src)) return src;
    if (/^https:\/\/[^\s]+$/i.test(src)) return src;
    return "";
  }

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function badge(example) {
    if (!example) return null;
    var b = el("span", "badge");
    setText(b, currentLang() === "en" ? "EXAMPLE" : "مثال");
    return b;
  }

  function renderCourses(host, items) {
    host.textContent = "";
    if (!items.length) {
      var empty = el("p", "empty");
      setText(empty, currentLang() === "en" ? "No courses are published yet." : "لا توجد دورات منشورة حالياً.");
      host.appendChild(empty);
      return;
    }
    var grid = el("div", "course-grid");
    items.forEach(function (item) {
      var card = el("article", "card course-card");
      var body = el("div");
      var b = badge(item.example);
      if (b) body.appendChild(b);
      var h = el("h3");
      setText(h, textOf(item.title));
      body.appendChild(h);
      if (item.summary) {
        var summary = el("p");
        setText(summary, textOf(item.summary));
        body.appendChild(summary);
      }
      var meta = el("ul", "meta-row");
      [
        [currentLang() === "en" ? "Audience" : "الجمهور", textOf(item.audience)]
      ].forEach(function (pair) {
        if (!pair[1] || pair[1].indexOf("NEEDS INFO") !== -1 || pair[1].indexOf("يحتاج تأكيد") !== -1) return;
        var li = el("li");
        var strong = el("b");
        strong.textContent = pair[0] + ": ";
        li.appendChild(strong);
        var span = el("span");
        setText(span, pair[1]);
        li.appendChild(span);
        meta.appendChild(li);
      });
      if (meta.childNodes.length) body.appendChild(meta);
      var topics = textOf(item.topics);
      if (Array.isArray(item.topics)) topics = item.topics;
      var list = item.topics && (item.topics[currentLang()] || item.topics.ar);
      if (Array.isArray(list) && list.length) {
        var ul = el("ul", "topics");
        list.forEach(function (topic) {
          var li = el("li");
          setText(li, topic);
          ul.appendChild(li);
        });
        body.appendChild(ul);
      }
      card.appendChild(body);
      var link = el("a", "btn btn-primary");
      var custom = safeUrl(item.registration_url || "");
      link.href = (custom && /^https:\/\//i.test(custom)) ? custom : PROGRAM_FORM;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      var training = link.href.indexOf("1rzq42H8") !== -1;
      setText(link, training
        ? (currentLang() === "en" ? "Register your interest" : "سجّل اهتمامك")
        : (currentLang() === "en" ? "Register" : "سجّل"));
      card.appendChild(link);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  function renderWork(host, items) {
    host.textContent = "";
    if (!items.length) {
      var empty = el("p", "empty");
      setText(empty, currentLang() === "en" ? "No work is published yet." : "لا توجد أعمال منشورة حالياً.");
      host.appendChild(empty);
      return;
    }
    var grid = el("div", "work-grid");
    items.forEach(function (item) {
      var card = el("article", "card work-card");
      var imgSrc = safeImg(item.image);
      if (imgSrc) {
        var img = el("img");
        img.src = imgSrc;
        img.alt = textOf(item.imageAlt);
        card.appendChild(img);
      }
      var body = el("div", "card-body");
      var b = badge(item.example);
      if (b) body.appendChild(b);
      var h = el("h3");
      setText(h, textOf(item.title));
      body.appendChild(h);
      var label = el("p", "role-label");
      setText(label, currentLang() === "en" ? "GovernHealth’s role" : "دور GovernHealth");
      body.appendChild(label);
      var role = el("p");
      setText(role, textOf(item.role));
      body.appendChild(role);
      if (item.note) {
        var note = el("p", "meta");
        setText(note, textOf(item.note));
        body.appendChild(note);
      }
      card.appendChild(body);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  function renderEpisodes(host, items) {
    host.textContent = "";
    if (!items.length) {
      var empty = el("p", "empty");
      setText(empty, currentLang() === "en" ? "Episodes are published here as they are released." : "تُنشر الحلقات هنا عند صدورها.");
      host.appendChild(empty);
      return;
    }
    var grid = el("div", "episode-grid");
    items.forEach(function (item) {
      var card = el("article", "card episode-card");
      var img = el("img");
      img.src = safeImg(item.image) || "assets/placeholders/episode.svg";
      img.alt = textOf(item.imageAlt);
      card.appendChild(img);
      var body = el("div", "card-body");
      var b = badge(item.example);
      if (b) body.appendChild(b);
      var h = el("h3");
      setText(h, textOf(item.title));
      body.appendChild(h);
      var guest = el("p");
      var guestLabel = currentLang() === "en" ? "Guest: " : "الضيف: ";
      guest.appendChild(document.createTextNode(guestLabel));
      var guestValue = el("span");
      setText(guestValue, textOf(item.guest));
      guest.appendChild(guestValue);
      body.appendChild(guest);
      var desc = el("p");
      setText(desc, textOf(item.description));
      body.appendChild(desc);
      var watch = safeUrl(item.watchUrl);
      if (watch && !item.example) {
        var a = el("a", "btn btn-accent");
        a.href = watch;
        if (/^https:\/\//i.test(watch)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        setText(a, currentLang() === "en" ? "Watch" : "شاهد الحلقة");
        body.appendChild(a);
      } else {
        var pending = el("p");
        var wlabel = el("b");
        wlabel.textContent = currentLang() === "en" ? "Watch link: " : "رابط المشاهدة: ";
        pending.appendChild(wlabel);
        var mark = el("span");
        setText(mark, textOf(item.watchLabel) || PLACEHOLDER);
        pending.appendChild(mark);
        body.appendChild(pending);
      }
      card.appendChild(body);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  var cache = {};

  function load(file) {
    if (cache[file]) return Promise.resolve(cache[file]);
    return fetch(file, { headers: { "Accept": "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error(file);
        return res.json();
      })
      .then(function (data) {
        cache[file] = Array.isArray(data) ? data : [];
        return cache[file];
      });
  }

  function renderHost(host) {
    var kind = host.getAttribute("data-render");
    var limit = host.getAttribute("data-limit");
    var file = kind === "courses" ? "data/courses.json" : kind === "work" ? "data/work.json" : "data/episodes.json";
    load(file).then(function (items) {
      var published = items.filter(function (item) { return !item.example; });
      var slice = limit ? published.slice(0, Number(limit)) : published;
      if (kind === "courses") renderCourses(host, slice);
      else if (kind === "work") renderWork(host, slice);
      else renderEpisodes(host, slice);
    }).catch(function () {
      host.textContent = "";
      var p = el("p", "notice");
      setText(p, currentLang() === "en"
        ? "This section could not be loaded. Refresh the page."
        : "تعذّر تحميل هذا القسم. حدّثوا الصفحة.");
      host.appendChild(p);
    });
  }

  function initData() {
    var hosts = document.querySelectorAll("[data-render]");
    if (!hosts.length) return;
    function run() { hosts.forEach(renderHost); }
    run();
    document.addEventListener("gh-langchange", run);
  }

  function initContact() {
    var form = document.getElementById("request-form");
    if (!form) return;
    var params = new URLSearchParams(window.location.search);
    var type = params.get("type");
    var select = form.querySelector('[name="request_type"]');
    if (type && select && select.querySelector('option[value="' + type.replace(/"/g, "") + '"]')) {
      select.value = type;
    }
    var item = params.get("item");
    var message = form.querySelector('[name="message"]');
    if (item && message && !message.value) {
      var line = currentLang() === "en"
        ? "Regarding: " + item + "\n"
        : "بخصوص: " + item + "\n";
      message.value = line;
    }
    var fallback = document.getElementById("mailto-fallback");
    if (fallback) {
      fallback.addEventListener("click", function () {
        var data = new FormData(form);
        var labels = currentLang() === "en"
          ? ["Name", "Organization", "Email", "Phone", "Request type", "Message"]
          : ["الاسم", "الجهة", "البريد", "الهاتف", "نوع الطلب", "الرسالة"];
        var keys = ["name", "organization", "email", "phone", "request_type", "message"];
        var body = keys.map(function (key, i) {
          return labels[i] + ": " + (data.get(key) || "");
        }).join("\n");
        var subject = currentLang() === "en"
          ? "Training / consultancy request — GovernHealth Partners"
          : "طلب تدريب أو استشارة — GovernHealth Partners";
        window.location.href = "mailto:governhealthpartners@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      });
    }
  }

  function initMotion() {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    document.querySelectorAll(".reveal").forEach(function (el) {
      if (reduce || !("IntersectionObserver" in window)) {
        el.classList.add("is-in");
        return;
      }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      io.observe(el);
    });
    if (!reduce) {
      var layers = document.querySelectorAll("[data-parallax]");
      if (layers.length) {
        window.addEventListener("scroll", function () {
          var y = window.scrollY || 0;
          layers.forEach(function (layer) {
            var speed = Number(layer.getAttribute("data-parallax")) || 12;
            layer.style.transform = "translate3d(0," + (y * speed / 80) + "px,0)";
          });
        }, { passive: true });
      }
    }
    if (!reduce && fine) {
      document.querySelectorAll(".tilt-card").forEach(function (card) {
        card.addEventListener("mousemove", function (event) {
          var r = card.getBoundingClientRect();
          var px = (event.clientX - r.left) / r.width - 0.5;
          var py = (event.clientY - r.top) / r.height - 0.5;
          card.style.transform = "rotateX(" + (-py * 6) + "deg) rotateY(" + (px * 8) + "deg) translateY(-2px)";
        });
        card.addEventListener("mouseleave", function () { card.style.transform = ""; });
      });
    }
  }

  function initPodcastForm() {
    var form = document.getElementById("podcast-form");
    var fallback = document.getElementById("podcast-mailto");
    if (!form || !fallback) return;
    fallback.addEventListener("click", function () {
      var data = new FormData(form);
      var labels = currentLang() === "en"
        ? ["Full name", "Email", "Mobile / WhatsApp", "Request type", "Story or request"]
        : ["الاسم", "البريد", "الجوال / واتساب", "نوع الطلب", "القصة أو الطلب"];
      var keys = ["name", "email", "phone", "podcast_request_type", "message"];
      var body = keys.map(function (key, i) {
        return labels[i] + ": " + (data.get(key) || "");
      }).join("\n");
      var subject = "Podcast guest request";
      window.location.href = "mailto:governhealthpartners@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  function initSlider() {
    var root = document.querySelector("[data-slider]");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll(".slide"));
    var dots = root.querySelector(".slider-dots");
    if (!slides.length || !dots) return;
    var index = 0;
    var timer = null;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var on = i === index;
        slide.classList.toggle("is-active", on);
        slide.setAttribute("aria-hidden", on ? "false" : "true");
      });
      Array.prototype.forEach.call(dots.querySelectorAll("button"), function (button, i) {
        button.setAttribute("aria-current", i === index ? "true" : "false");
      });
    }
    slides.forEach(function (_, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", String(i + 1));
      button.addEventListener("click", function () { show(i); restart(); });
      dots.appendChild(button);
    });
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    if (prev) prev.addEventListener("click", function () { show(index - 1); restart(); });
    if (next) next.addEventListener("click", function () { show(index + 1); restart(); });
    function restart() {
      if (timer) window.clearInterval(timer);
      timer = null;
      if (!reduce) timer = window.setInterval(function () { show(index + 1); }, 5000);
    }
    root.addEventListener("mouseenter", function () { if (timer) window.clearInterval(timer); });
    root.addEventListener("mouseleave", restart);
    root.addEventListener("focusin", function () { if (timer) window.clearInterval(timer); });
    root.addEventListener("focusout", restart);
    var startX = 0;
    root.addEventListener("touchstart", function (event) {
      startX = event.changedTouches[0].clientX;
    }, { passive: true });
    root.addEventListener("touchend", function (event) {
      var dx = event.changedTouches[0].clientX - startX;
      if (Math.abs(dx) < 40) return;
      if (document.documentElement.dir === "rtl") dx = -dx;
      show(dx < 0 ? index + 1 : index - 1);
      restart();
    }, { passive: true });
    show(0);
    restart();
  }

  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll("[role='tab']"));
      var panels = Array.prototype.slice.call(root.querySelectorAll("[role='tabpanel']"));
      function select(index) {
        tabs.forEach(function (tab, i) {
          var on = i === index;
          tab.setAttribute("aria-selected", on ? "true" : "false");
          tab.tabIndex = on ? 0 : -1;
          if (panels[i]) panels[i].hidden = !on;
        });
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(i); });
      });
      select(0);
    });
  }

  function initGallery() {
    document.querySelectorAll(".program-gallery").forEach(setupGallery);
  }

  function setupGallery(gallery) {
    var buttons = Array.prototype.slice.call(gallery.querySelectorAll(".gallery-open"));
    if (!buttons.length) return;

    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="إغلاق">×</button>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="الصورة السابقة"><span class="chev" aria-hidden="true">‹</span></button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="الصورة التالية"><span class="chev" aria-hidden="true">›</span></button>';
    document.body.appendChild(dialog);

    var img = dialog.querySelector("img");
    var cap = dialog.querySelector("figcaption");
    var index = 0;

    function captionOf(btn) {
      var fig = btn.closest("figure");
      var node = fig ? fig.querySelector("figcaption") : null;
      return node ? node.textContent : "";
    }

    function show(i) {
      index = (i + buttons.length) % buttons.length;
      var photo = buttons[index].querySelector("img");
      img.src = photo.currentSrc || photo.src;
      img.alt = photo.alt || "";
      cap.textContent = captionOf(buttons[index]);
    }

    function syncLabels() {
      var en = currentLang() === "en";
      dialog.querySelector(".lightbox-close").setAttribute("aria-label", en ? "Close" : "إغلاق");
      dialog.querySelector(".lightbox-prev").setAttribute("aria-label", en ? "Previous photo" : "الصورة السابقة");
      dialog.querySelector(".lightbox-next").setAttribute("aria-label", en ? "Next photo" : "الصورة التالية");
      buttons.forEach(function (btn) {
        var word = en ? "Open photo" : "افتح الصورة";
        btn.setAttribute("aria-label", word + ": " + captionOf(btn));
      });
      if (dialog.open) show(index);
    }

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        show(i);
        if (!dialog.open) dialog.showModal();
      });
    });
    dialog.querySelector(".lightbox-close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lightbox-prev").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector(".lightbox-next").addEventListener("click", function () { show(index + 1); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("keydown", function (event) {
      var rtl = document.documentElement.dir === "rtl";
      if (event.key === "ArrowRight") show(rtl ? index - 1 : index + 1);
      else if (event.key === "ArrowLeft") show(rtl ? index + 1 : index - 1);
    });
    document.addEventListener("gh-langchange", syncLabels);
    syncLabels();
  }

  function initAnnounce() {
    var bar = document.querySelector(".announce");
    if (!bar) return;
    try {
      if (localStorage.getItem("gh-announce-mentor") === "off") {
        bar.remove();
        return;
      }
    } catch (e) {}
    var close = bar.querySelector(".announce-close");
    if (close) {
      close.addEventListener("click", function () {
        bar.remove();
        try { localStorage.setItem("gh-announce-mentor", "off"); } catch (e) {}
      });
    }
    var rot = bar.querySelector("[data-rotate]");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!rot || reduce) return;
    var lines = rot.querySelectorAll("span");
    if (lines.length < 2) return;
    var i = 0;
    setInterval(function () {
      lines[i].hidden = true;
      i = (i + 1) % lines.length;
      lines[i].hidden = false;
    }, 4200);
  }

  initLang();
  initNav();
  initData();
  initContact();
  initPodcastForm();
  initSlider();
  initTabs();
  initMotion();
  initGallery();
  initAnnounce();
})();
