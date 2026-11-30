/** Resposta do assistente (à esquerda), com fontes e botões de feedback. */
(function (global) {
  "use strict";
  var K = (global.Kiela = global.Kiela || {});
  K.components = K.components || {};
  var d = K.utils.dom;

  function createSources(sources) {
    var chips = sources.map(function (s) {
      if (s.url) {
        return d.el("a", { className: "chip", href: s.url, target: "_blank", rel: "noopener noreferrer" },
          d.icon("open_in_new", "icon--sm"), d.el("span", { text: s.titulo }));
      }
      return d.el("span", { className: "chip" }, d.el("span", { text: s.titulo }));
    });
    return d.el("div", { className: "sources" },
      d.el("span", { className: "sources__title" }, d.icon("library_books", "icon--sm"), "Fontes consultadas:"),
      d.el("div", { className: "sources__list" }, chips)
    );
  }

  function createFeedback(onRate) {
    var actions = d.el("div", { className: "feedback__actions" });

    function button(helpful, iconName, label, extraClass) {
      return d.el("button", {
        type: "button",
        className: "feedback__button " + extraClass,
        onClick: function () {
          Array.prototype.forEach.call(actions.querySelectorAll("button"), function (b) { b.disabled = true; });
          Promise.resolve(onRate(helpful)).then(function () {
            d.clear(actions);
            actions.appendChild(
              d.el("div", { className: "feedback__thanks", role: "status" },
                d.icon("check_circle", "icon--sm"), d.el("span", { text: "Obrigado pelo seu feedback" }))
            );
          });
        },
      }, d.icon(iconName, "icon--md"), d.el("span", { text: label }));
    }

    actions.appendChild(button(true, "thumb_up", "Foi útil", ""));
    actions.appendChild(button(false, "thumb_down", "Não foi útil", "feedback__button--no"));
    return d.el("div", { className: "feedback" },
      d.el("span", { className: "feedback__label", text: "Esta orientação foi útil?" }), actions);
  }

  function copyText(text) {
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      return global.navigator.clipboard.writeText(text);
    }
    try {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok ? Promise.resolve() : Promise.reject(new Error("Falha ao copiar"));
    } catch (e) {
      return Promise.reject(e);
    }
  }

  function formatPlainForCopy(raw) {
    if (!raw) return "";
    return String(raw)
      .replace(/^#{1,6}\s*(.+)$/gm, "$1")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)/g, "$1 ($2)")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/^\|?\s*:?-{2,}:?\s*(\|\s*:?-+:?\s*)+\|?$/gm, "")
      .replace(/^\|(.+)\|$/gm, function (_, content) {
        var cells = content.split("|").map(function (c) { return c.trim(); }).filter(Boolean);
        if (!cells.length) return "";
        if (cells.length === 1) return "• " + cells[0];
        return "• " + cells[0] + ": " + cells.slice(1).join(" — ");
      })
      .replace(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function formatForWhatsApp(raw) {
    if (!raw) return "";
    var text = String(raw)
      .replace(/^#{1,6}\s*(.+)$/gm, "*$1*")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)/g, "$1 ($2)")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/^\|?\s*:?-{2,}:?\s*(\|\s*:?-+:?\s*)+\|?$/gm, "")
      .replace(/^\|(.+)\|$/gm, function (_, content) {
        var cells = content.split("|").map(function (c) { return c.trim(); }).filter(Boolean);
        if (!cells.length) return "";
        if (cells.length === 1) return "• " + cells[0];
        return "• *" + cells[0] + ":* " + cells.slice(1).join(" — ");
      })
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    var link = global.location ? global.location.origin + global.location.pathname : "";
    return "🏥 *Kiela AI — Orientação de Saúde (Uíge)*\n\n" +
      text +
      "\n\n---\n_Esta orientação de triagem não substitui a consulta médica presencial._" +
      (link ? "\n" + link : "");
  }

  function createMessageActions(message) {
    var copyBtn = d.el("button", {
      type: "button",
      className: "action-chip",
      title: "Copiar resposta",
      "aria-label": "Copiar resposta",
      onClick: function () {
        var plain = formatPlainForCopy(message.content);
        copyText(plain).then(function () {
          copyBtn.classList.add("action-chip--success");
          d.clear(copyBtn);
          d.append(copyBtn, [d.icon("done", "icon--sm"), d.el("span", { text: "Copiado!" })]);
          setTimeout(function () {
            copyBtn.classList.remove("action-chip--success");
            d.clear(copyBtn);
            d.append(copyBtn, [d.icon("content_copy", "icon--sm"), d.el("span", { text: "Copiar" })]);
          }, 2000);
        });
      },
    }, d.icon("content_copy", "icon--sm"), d.el("span", { text: "Copiar" }));

    var shareBtn = d.el("button", {
      type: "button",
      className: "action-chip action-chip--whatsapp",
      title: "Partilhar no WhatsApp",
      "aria-label": "Partilhar no WhatsApp",
      onClick: function () {
        var waText = formatForWhatsApp(message.content);
        var waUrl = "https://api.whatsapp.com/send?text=" + encodeURIComponent(waText);
        global.open(waUrl, "_blank", "noopener,noreferrer");
      },
    }, d.icon("share", "icon--sm"), d.el("span", { text: "WhatsApp" }));

    return d.el("div", { className: "msg__actions" }, copyBtn, shareBtn);
  }

  function createSpeechButton(message) {
    if (!K.services || !K.services.speech || !K.services.speech.isSupported()) return null;

    var iconSpan = d.icon("volume_up", "icon--sm");
    var labelSpan = d.el("span", { className: "speech-btn__label", text: "Ouvir" });
    var btn = d.el("button", {
      type: "button",
      className: "speech-btn",
      title: "Ouvir orientação em voz alta",
      "aria-label": "Ouvir orientação em voz alta",
      onClick: function () {
        K.services.speech.speak(message.id, message.content, function (isPlaying) {
          if (isPlaying) {
            btn.classList.add("speech-btn--active");
            iconSpan.textContent = "stop";
            labelSpan.textContent = "Parar";
            btn.setAttribute("aria-label", "Parar leitura em voz alta");
            btn.title = "Parar leitura";
          } else {
            btn.classList.remove("speech-btn--active");
            iconSpan.textContent = "volume_up";
            labelSpan.textContent = "Ouvir";
            btn.setAttribute("aria-label", "Ouvir orientação em voz alta");
            btn.title = "Ouvir orientação em voz alta";
          }
        });
      },
    }, iconSpan, labelSpan);

    return btn;
  }

  /** options.onRate(helpful): se não vier, não mostra os botões de feedback. */
  K.components.createAssistantBubble = function (message, options) {
    var onRate = options && options.onRate;
    var speechBtn = createSpeechButton(message);
    return d.el("div", { className: "msg msg--assistant fade-in" },
      d.el("div", { className: "msg__avatar" }, d.icon("medical_services", "icon--md")),
      d.el("div", { className: "msg__bubble" },
        d.el("div", { className: "msg__header" },
          d.el("div", { className: "msg__header-title" },
            d.el("span", { className: "msg__name", text: "Kiela AI" }),
            speechBtn
          ),
          d.el("span", { className: "msg__time", text: d.formatTime(message.createdAt) })
        ),
        d.renderMarkdown(message.content),
        message.sources.length ? createSources(message.sources) : null,
        createMessageActions(message),
        onRate ? createFeedback(onRate) : null
      )
    );
  };
})(window);
