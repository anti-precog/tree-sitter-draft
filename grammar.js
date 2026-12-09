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
    section: ($) => prec(1, seq("<", $.info, repeat($.label), $._eol)),
    context: ($) => prec(1, seq(">", $.info, repeat($.label), $._eol)),
    note: ($) => prec(1, seq("/", $.info)),
    hide_note: ($) => prec(1, seq("//", $.info)),

    label: ($) => seq("[", optional(token.immediate(/[^\[\]\n\s]+/)), "]"),
    info: ($) => token.immediate(/[^„”\\\[\]\n]+/),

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
        optional(choice($.note, $.hide_note)),
        repeat($.label),
        $._eol,
      ),

    // ==========================================
    // 5. QUOTATION
    // ==========================================
    quotation: ($) =>
      seq(
        choice(
          seq($.text, alias($._open_quote, $.quote)),
          alias($._open_quote, $.quote),
        ),
        repeat(choice($.text, alias($._open_quote, $.quote))),
        optional(choice($.note, $.hide_note)),
        repeat($.label),
        $._eol,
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
            optional(choice($.note, $.hide_note)),
            repeat($.label),
            $._eol,
          ),
          seq(
            alias($._open_speech, $.speech),
            alias($._end_text, $.text),
            optional(choice($.note, $.hide_note)),
            repeat($.label),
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
    _open_quote: ($) => seq("„", /[^„”/\[\]\n]+/, "”"),
    text: ($) => /[^\-~—/_><\*\[\]\t„”\n][^„”/\[\]\n]*/,

    _open_speech: ($) => seq("—", /[^„”—<\/\[\]\n]+/, "—"),
    _end_speech: ($) => seq("—", /[^„”—<\/\[\]\n]+/),

    _open_text: ($) => /[^\t„”—/\[\]\n]+/,
    _end_text: ($) => /[^\t„”—/\[\]\n]+/,

    _eol: ($) => "\n",
  },
});
