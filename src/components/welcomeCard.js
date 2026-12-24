/** Cartão de boas-vindas com perguntas sugeridas. */
(function (global) {
  "use strict";
  var K = (global.Kiela = global.Kiela || {});
  K.components = K.components || {};
  var d = K.utils.dom;

  /** options: { questions: string[], onPick(question) } */
  K.components.createWelcomeCard = function (options) {
    var buttons = options.questions.map(function (q) {
      return d.el("button", { type: "button", className: "suggestion", onClick: function () { options.onPick(q); } },
        d.el("span", { text: q }), d.icon("arrow_forward", "icon--md"));
    });

    return d.el("div", { className: "welcome" },
      d.el("div", { className: "welcome__head" },
        d.el("div", { className: "icon-tile icon-tile--solid" }, d.icon("health_and_safety", "icon--lg")),
        d.el("div", {},
          d.el("span", { className: "welcome__name", text: "Olá, sou o Kiela AI" }),
          d.el("p", { className: "welcome__text", text: "Escreva a sua dúvida abaixo ou escolha um exemplo:" })
        )
      ),
      d.el("div", { className: "suggestions" }, buttons)
    );
  };
})(window);
