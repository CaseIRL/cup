/*
    Notes:
    The small box that follows the mouse. Slots, cards and rows use it for item details.
    tooltip.show(content, x, y) takes text, or { title, sub, text, lines = { { label, value } } }.
    It is built from plain text, so it is safe to show anything a player typed.
*/

let $tip = null;

function ensure() {
    if (!$tip) {
        $tip = $('<div class="ui_tooltip" style="display: none;"></div>');
        $('body').append($tip);
    }
    return $tip;
}

export const tooltip = {
    show(content, x, y) {
        if (!content) return;

        const $t = ensure().empty();

        if (typeof content === 'string') {
            $t.text(content);
        } else {
            if (content.title) $t.append($('<div class="tip_title"></div>').text(content.title));
            if (content.sub) $t.append($('<div class="tip_sub"></div>').text(content.sub));
            if (content.text) $t.append($('<div class="tip_text"></div>').text(content.text));

            if (content.lines && content.lines.length) {
                const $lines = $('<div class="tip_lines"></div>');
                content.lines.forEach(([label, value]) => {
                    $lines.append(
                        $('<div class="tip_line"></div>').append(
                            $('<span class="tip_label"></span>').text(label),
                            $('<span class="tip_value"></span>').text(value)
                        )
                    );
                });
                $t.append($lines);
            }
        }

        $t.show();
        this.move(x, y);
    },

    move(x, y) {
        if (!$tip) return;

        const w = $tip.outerWidth();
        const h = $tip.outerHeight();
        const left = Math.min(x + 14, window.innerWidth - w - 4);
        const top = Math.min(y + 14, window.innerHeight - h - 4);

        $tip.css({ left: Math.max(4, left), top: Math.max(4, top) });
    },

    hide() {
        if ($tip) $tip.hide();
    }
};