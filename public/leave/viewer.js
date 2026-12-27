/* The Bible somebody left you. One plain script: it is put whole inside the
   file, so it needs nothing from the internet, and the site uses the same one
   to open a file for you. No words leave the page it runs on. */
(function () {
  "use strict";
  var MARKS = { amber: "#ffc53a", yellow: "#ffe45c", rose: "#f58a86", sky: "#7cc7ee", emerald: "#83cf8d", violet: "#bb9af0" };
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    for (var k in props || {}) {
      if (k === "text") n.textContent = props[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), props[k]);
      else if (k === "style") n.setAttribute("style", props[k]);
      else if (props[k] !== undefined && props[k] !== null && props[k] !== false) n.setAttribute(k, props[k] === true ? "" : props[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function bytes(b64) {
    var s = atob(b64), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  /** box: { salt, iv, turns, data } each in base64. Gives the Bible back, or throws when the words are wrong. */
  function unlock(box, words) {
    var subtle = window.crypto && window.crypto.subtle;
    if (!subtle || typeof DecompressionStream === "undefined") return Promise.reject(new Error("old"));
    return subtle.importKey("raw", new TextEncoder().encode(words.normalize("NFKC").trim()), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return subtle.deriveKey({ name: "PBKDF2", salt: bytes(box.salt), iterations: box.turns, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    }).then(function (key) {
      return subtle.decrypt({ name: "AES-GCM", iv: bytes(box.iv) }, key, bytes(box.data));
    }).then(function (plain) {
      return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
    });
  }

  function mount(root, file) {
    root.className = "lv";
    root.textContent = "";
    var say = el("p", { "class": "lv-say", role: "status" });
    var input = el("input", { type: "password", "aria-label": "The words that open it", autocomplete: "off", placeholder: "The words that open it" });
    var go = el("button", { "class": "lv-b is-main", type: "submit", text: "Open it" });
    var form = el("form", {
      onsubmit: function (e) {
        e.preventDefault();
        if (!input.value.trim()) return;
        go.disabled = true;
        say.textContent = "Opening";
        // let the word be drawn before the slow part begins
        setTimeout(function () {
          unlock(file.box, input.value).then(function (b) { open(root, file, b); }, function (err) {
            go.disabled = false;
            say.textContent = err && err.message === "old" ? "This browser is too old to open it. Try a newer phone or computer." : "Those are not the words. Try again.";
            input.select();
          });
        }, 30);
      }
    }, [input, go]);
    root.appendChild(el("main", { "class": "lv-cover" }, [
      file.picture ? el("img", { src: file.picture, alt: "" }) : null,
      el("div", {}, [
        el("h1", { text: file.to ? "For " + file.to : "A Bible, left for you" }),
        el("p", { text: (file.from ? "From " + file.from + ". " : "") + file.day }),
        form, say,
        file.hint ? el("p", { text: "Hint: " + file.hint }) : null
      ])
    ]));
  }

  /** A signature drawn with a finger: only lines, checked before they are drawn. */
  function signed(d) {
    if (typeof d !== "string" || !/^[ML0-9 .-]{4,60000}$/.test(d)) return null;
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 600 220");
    svg.setAttribute("class", "lv-sign");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Signature");
    path.setAttribute("d", d);
    svg.appendChild(path);
    return svg;
  }

  function open(root, file, b) {
    var notes = {}, books = {};
    b.books.forEach(function (x, i) { books[x[0]] = i; });
    b.notes = b.notes.filter(function (n) { return books[n.b] !== undefined; }).sort(function (x, y) { return books[x.b] - books[y.b] || x.c - y.c || x.v - y.v; });
    b.notes.forEach(function (n) { var k = n.b + "." + n.c; (notes[k] = notes[k] || []).push(n); });
    function name(n) { return b.books[books[n.b]][1].replace(/^Psalms$/, "Psalm") + " " + n.c + ":" + n.v; }
    function clear() { root.textContent = ""; window.scrollTo(0, 0); }

    function letter() {
      clear();
      root.appendChild(el("main", { "class": "lv-letter" }, [
        el("h1", { text: file.from ? "A letter from " + file.from : "A letter", style: "font-size:clamp(2.4rem,8vw,4rem)" }),
        b.letter ? el("p", { "class": "lv-hand", text: b.letter }) : null,
        b.voice ? el("audio", { controls: true, src: b.voice, "aria-label": "The letter, read aloud" }) : null,
        signed(b.sign) || (file.from ? el("p", { "class": "lv-hand", text: file.from }) : null),
        el("div", { "class": "lv-row" }, [
          b.notes.length ? el("button", { "class": "lv-b is-main", type: "button", text: b.notes.length === 1 ? "The one note in the margin" : "The " + b.notes.length + " notes in the margins", onclick: list }) : null,
          el("button", { "class": "lv-b", type: "button", text: "Open the Bible", onclick: function () { b.notes[0] ? page(books[b.notes[0].b], b.notes[0].c) : page(0, 1); } })
        ])
      ]));
    }

    function list() {
      clear();
      root.appendChild(el("main", { "class": "lv-list" }, [
        el("h1", { text: "In the margins", style: "font-size:clamp(2.2rem,7vw,3.4rem)" }),
        el("ol", {}, b.notes.map(function (n) {
          return el("li", {}, [el("button", { type: "button", style: "--mk:" + (MARKS[n.k] || MARKS.amber), onclick: function () { page(books[n.b], n.c, n); } }, [
            el("b", { text: name(n) }), (n.t || (n.s ? "Spoken" : "Marked")).slice(0, 120)
          ])]);
        })),
        el("div", { "class": "lv-row" }, [el("button", { "class": "lv-b", type: "button", text: "Back to the letter", onclick: letter })])
      ]));
    }

    function page(bi, ch, at) {
      clear();
      var book = b.books[bi], here = notes[book[0] + "." + ch] || [];
      var bookPick = el("select", { "aria-label": "Book", onchange: function () { page(+bookPick.value, 1); } }, b.books.map(function (x, i) { return el("option", { value: i, selected: i === bi, text: x[1] }); }));
      var chPick = el("select", { "aria-label": "Chapter", onchange: function () { page(bi, +chPick.value); } }, book[2].map(function (_, i) { return el("option", { value: i + 1, selected: i + 1 === ch, text: String(i + 1) }); }));
      function after(from) {
        for (var i = 0; i < b.notes.length; i++) { var n = b.notes[i], d = books[n.b] - bi || n.c - ch; if (from ? b.notes.indexOf(from) < i : d >= 0) return n; }
        return b.notes[0];
      }
      root.appendChild(el("div", { "class": "lv-bar" }, [
        bookPick, chPick,
        b.notes.length ? el("button", { "class": "lv-b is-main", type: "button", text: "Next note", onclick: function () { var n = after(at || here[here.length - 1]); page(books[n.b], n.c, n); } }) : null,
        b.notes.length ? el("button", { "class": "lv-b", type: "button", text: "All notes", onclick: list }) : null,
        el("button", { "class": "lv-b", type: "button", text: "Letter", onclick: letter })
      ]));
      var focus = null;
      var verses = book[2][ch - 1].map(function (words, i) {
        if (!words) return null;
        var mine = here.filter(function (n) { return n.v === i + 1; });
        var mk = mine.length ? MARKS[mine[0].k] || MARKS.amber : "";
        return el("div", { "class": "lv-v" + (mine.length ? " has" : ""), style: mk ? "--mk:" + mk : undefined }, [
          el("span", { lang: b.lang, dir: b.dir }, [el("sup", { text: String(i + 1) }), mine.length ? el("mark", { text: words }) : words]),
          mine.length ? el("span", {}, mine.map(function (n) {
            var box = el("span", { "class": "lv-m" + (n === at ? " is-on" : ""), tabindex: "-1" }, [
              n.t ? el("span", { "class": "lv-hand", text: n.t }) : null,
              n.s ? el("audio", { controls: true, src: n.s, "aria-label": "Spoken note on " + name(n) }) : null,
              !n.t && !n.s ? el("span", { "class": "lv-hand", text: "Marked" + (file.from ? " by " + file.from : "") }) : null
            ]);
            if (n === at) focus = box;
            return box;
          })) : null
        ]);
      });
      var last = ch >= book[2].length;
      root.appendChild(el("main", { "class": "lv-page" }, [el("div", { "class": "lv-in" }, [
        el("h2", { text: book[1] + " " + ch, lang: b.lang, dir: b.dir })
      ].concat(verses, [
        el("div", { "class": "lv-end" }, [
          bi || ch > 1 ? el("button", { "class": "lv-b", type: "button", text: "Before", onclick: function () { ch > 1 ? page(bi, ch - 1) : page(bi - 1, b.books[bi - 1][2].length); } }) : el("span"),
          !last || b.books[bi + 1] ? el("button", { "class": "lv-b", type: "button", text: "Next", onclick: function () { last ? page(bi + 1, 1) : page(bi, ch + 1); } }) : null
        ]),
        el("p", { "class": "lv-fine", text: b.attribution })
      ]))]));
      if (focus) { focus.scrollIntoView({ block: "center" }); focus.focus({ preventScroll: true }); }
    }
    letter();
  }

  window.LeftBible = { mount: mount, unlock: unlock };
  var own = document.getElementById("left-bible");
  if (own) mount(document.getElementById("left-bible-room"), JSON.parse(own.textContent));
})();
