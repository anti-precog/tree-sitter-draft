module.exports = grammar({
  name: "draft",
  extras: ($) => [],
  rules: {
    // ==========================================
    // 0. MAIN DOCUMENT ROOT
    // ==========================================
    document: ($) =>
      seq(
        repeat(
          choice(
            $.section, // meta
            $.context, // meta
            $.note,
            $.hide_note,
            $.title,
            $.asterisk,
            alias($.narration, $.paragraph),
            alias($.quotation, $.paragraph),
            alias($.dialog, $.paragraph),
            $._eol,
          ),
        ),
        optional($.footer),
      ),
    // ==========================================
    // 1. TITLE
    // ==========================================
    title: ($) => seq($.prefix, $.name, $._eol),

    prefix: ($) => "_",
    name: ($) => token.immediate(/[^\- \t\n][^\n]*/),

    // ==========================================
    // 2. SECTION
    // ==========================================
    section: ($) => prec(1, seq("<", $.info, $._eol)),
    context: ($) => prec(1, seq(">", $.info, $._eol)),
    note: ($) => prec(1, seq("/", $.info)),
    hide_note: ($) => prec(1, seq("//", $.info)),

    info: ($) => token.immediate(/[^„”\\\n]+/),

    // ==========================================
    // 3. ASTERISK
    // ==========================================
    asterisk: ($) => /\*{1,3}\n/,

    // ==========================================
    // 4. NARRATION
    // ==========================================
    narration: ($) =>
      seq(
        $.text,
        repeat($.anchor),
        optional(choice($.note, $.hide_note)),
        $._eol,
      ),

    // ==========================================
    // 5. QUOTATION
    // ==========================================
    quotation: ($) =>
      seq(
        choice(seq($.text, $.quote), $.quote),
        repeat(choice($.text, $.quote)),
        repeat($.anchor),
        optional(choice($.note, $.hide_note)),
        $._eol,
      ),

    quote: ($) =>
      choice(
        $._quote_9966,
        $._quote_9999,
        $._quote_6699,
        $._quote_9999_top,
        $._quote_guillemet_in,
        $._quote_guillemet_out,
      ),

    // ==========================================
    // 6. DIALOGS
    // ==========================================
    dialog: ($) =>
      seq(
        repeat(
          seq(alias($._open_speech, $.speech), alias($._open_text, $.text)),
        ),
        choice(
          seq(
            alias($._end_speech, $.speech),
            repeat($.anchor),
            optional(choice($.note, $.hide_note)),
            $._eol,
          ),
          seq(
            alias($._open_speech, $.speech),
            alias($._end_text, $.text),
            repeat($.anchor),
            optional(choice($.note, $.hide_note)),
            $._eol,
          ),
        ),
      ),

    // ==========================================
    // 7. FOOTER
    // ==========================================

    footer: ($) =>
      seq(
        "~",
        optional(seq(/[ \t]+/, alias(/[a-zA-Z0-9_-]+/, $.lang))),
        /[ \t]*\r?\n/,
        optional(alias(token(prec.left(repeat(/[\s\S]/))), $.content)),
      ),

    // ==========================================
    // 8. HIDDEN HELPERS
    // ==========================================

    _quote_9966: ($) => seq("„", /[^\[\]„“”«»/\n]+/, "“"),
    _quote_9999: ($) => seq("„", /[^\[\]„“”«»/\n]+/, "”"),
    _quote_6699: ($) => seq("“", /[^\[\]„“”«»/\n]+/, "”"),
    _quote_9999_top: ($) => seq("”", /[^\[\]„“”«»/\n]+/, "”"),
    _quote_guillemet_in: ($) => seq("«", /[^\[\]„“”«»/\n]+/, "»"),
    _quote_guillemet_out: ($) => seq("»", /[^\[\]„“”«»/\n]+/, "«"),

    anchor: ($) => seq("[", /[^\[\]„“”«»/\n]+/, "]"),

    text: ($) => /[^\-~\[\]—–/_><\*\t„“”«»\n][^„“”\[\]«»/\n]*/,

    _open_speech: ($) =>
      seq(choice("—", "–"), /[^\[\]„“”«»—–<\/\n]+/, choice("—", "–")),
    _end_speech: ($) => seq(choice("—", "–"), /[^\[\]„“”«»—–<\/\n]+/),

    _open_text: ($) => /[^\t\[\]„“”«»—–/\n]+/,
    _end_text: ($) => /[^\t\[\]„“”«»—–/\n]+/,

    _eol: ($) => "\n",
  },
});
