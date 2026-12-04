module.exports = grammar({
  name: "draft",
  extras: ($) => [],
  rules: {
    // ==========================================
    // 0. MAIN DOCUMENT ROOT
    // ==========================================
    document: ($) =>
      repeat(
        choice(
          $.header,
          $.context,
          $.sub_context,
          alias($.narration, $.paragraph),
          alias($.quotation, $.paragraph),
          alias($.dialog, $.paragraph),
          $.asterisk,
          $.comment,
          $._eol,
        ),
      ),

    // ==========================================
    // 1. HEADER
    // ==========================================
    header: ($) => seq($.prefix, $.name, $._eol),

    prefix: ($) => "_",
    name: ($) => token.immediate(/[^\- \t\n][^\n]*/),

    // ==========================================
    // 2. COMMENT
    // ==========================================
    comment: ($) => /[ \t]+[^\n]*\n/,

    // ==========================================
    // 3. CONTEXT
    // ==========================================
    context: ($) => prec(1, seq("--", $.info, "--", $._eol)),

    sub_context: ($) => seq("--", optional($.info), optional($.label), $._eol),

    info: ($) => token.immediate(/ [^\[\]\-\n]+/),
    label: ($) => seq("[", token.immediate(/[^\[\]\n]+/), "]"),

    // ==========================================
    // 4. ASTERISK
    // ==========================================
    asterisk: ($) => /\*{1,3}\n/,

    // ==========================================
    // 5. NARRATION
    // ==========================================
    narration: ($) => seq($.text, $._eol),

    // ==========================================
    // 6. QUOTATION
    // ==========================================
    quotation: ($) =>
      seq(
        choice(
          seq($.text, alias($._open_quote, $.quote)),
          alias($._open_quote, $.quote),
        ),
        repeat(choice($.text, alias($._open_quote, $.quote))),
        $._eol,
      ),

    // ==========================================
    // 7. DIALOGS
    // ==========================================
    dialog: ($) =>
      seq(
        repeat(
          seq(alias($._open_speech, $.speech), alias($._open_text, $.text)),
        ),
        choice(
          alias($._end_speech, $.speech),
          seq(alias($._open_speech, $.speech), alias($._end_text, $.text)),
        ),
      ),

    // ==========================================
    // 8. HIDDEN HELPERS
    // ==========================================
    _open_quote: ($) => seq("„", /[^„”\n]+/, "”"),
    text: ($) => /[^\-—_\*\[\]\t„”\n][^„”\n]*/,

    _open_speech: ($) => seq("—", /[^„”—\n]+/, "—"),
    _end_speech: ($) => seq("—", /[^„”—\n]+/, $._eol),

    _open_text: ($) => /[^\t„”—\n]+/,
    _end_text: ($) => seq(/[^\t„”—\n]+/, $._eol),

    _eol: ($) => "\n",
  },
});
