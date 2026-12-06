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

    footer: ($) =>
      choice(
        $._footer_org,
        $._footer_norg,
        $._footer_markdown,
        $._footer_djot,
        $._footer_mediawiki,
        $._footer_default,
      ),

    _footer_djot: ($) =>
      seq(
        token(/~[ \t]*djot[ \t]*\r?\n/),
        alias(token(prec.left(repeat(/[\s\S]/))), $.djot),
      ),

    _footer_org: ($) =>
      seq(
        token(/~[ \t]*org[ \t]*\r?\n/),
        alias(token(prec.left(repeat(/[\s\S]/))), $.org),
      ),

    _footer_norg: ($) =>
      seq(
        token(/~[ \t]*norg[ \t]*\r?\n/),
        alias(token(prec.left(repeat(/[\s\S]/))), $.norg),
      ),

    _footer_markdown: ($) =>
      seq(
        token(/~[ \t]*(md|markdown)[ \t]*\r?\n/),
        alias(token(prec.left(repeat(/[\s\S]/))), $.markdown),
      ),

    _footer_mediawiki: ($) =>
      seq(
        token(/~[ \t]*(wiki|mediawiki)[ \t]*\r?\n/),
        alias(token(prec.left(repeat(/[\s\S]/))), $.mediawiki),
      ),

    _footer_default: ($) =>
      seq(
        token("~"),
        optional(/\r?\n/),
        alias(token(prec.left(repeat(/[\s\S]/))), $.none),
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
    section: ($) => prec(1, seq(">", $.info, repeat($.label), $._eol)),
    context: ($) => repeat1(prec(1, seq("|", $.info))),

    label: ($) => seq("[", optional(token.immediate(/[^\[\]\n\s]+/)), "]"),
    info: ($) => token.immediate(/[^„”\[\]\-\n]+/),

    // ==========================================
    // 3. ASTERISK
    // ==========================================
    asterisk: ($) => /\*{1,3}\n/,

    // ==========================================
    // 4. NARRATION
    // ==========================================
    narration: ($) => seq($.text, optional($.context), repeat($.label), $._eol),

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
        optional($.context),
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
            optional($.context),
            repeat($.label),
            $._eol,
          ),
          seq(
            alias($._open_speech, $.speech),
            alias($._end_text, $.text),
            optional($.context),
            repeat($.label),
            $._eol,
          ),
        ),
      ),

    // ==========================================
    // 7. HIDDEN HELPERS
    // ==========================================
    _open_quote: ($) => seq("„", /[^„”|\[\]\n]+/, "”"),
    text: ($) => /[^\-~—|_><\*\[\]\t„”\n][^„”|\[\]\n]*/,

    _open_speech: ($) => seq("—", /[^„”—<\|\[\]\n]+/, "—"),
    _end_speech: ($) => seq("—", /[^„”—<\|\[\]\n]+/),

    _open_text: ($) => /[^\t„”—|\[\]\n]+/,
    _end_text: ($) => /[^\t„”—|\[\]\n]+/,

    _eol: ($) => "\n",
  },
});
