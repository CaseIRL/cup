/*
    Notes:
    Display component for single images or galleries (ID cards, properties, vehicles).
    Supports single `src` or an `images` array of strings or { src, caption, alt } objects.

    Example:
    { type = 'image', id = 'house_photo', src = 'img/house1.png', caption = 'Vinewood Villa', aspect = '16/9', fit = 'cover' }
*/

import { Component } from '../../core/Component.js';

function normalize_images(d) {
    if (Array.isArray(d.images) && d.images.length) {
        return d.images.map((item, idx) => {
            if (item && typeof item === 'object') {
                return {
                    src: item.src ?? item.url ?? '',
                    caption: item.caption ?? item.label ?? '',
                    alt: item.alt ?? item.caption ?? item.label ?? `Image ${idx + 1}`
                };
            }
            const s = String(item ?? '');
            return { src: s, caption: '', alt: `Image ${idx + 1}` };
        });
    }

    if (d.src) {
        return [{
            src: String(d.src),
            caption: d.caption ?? '',
            alt: d.alt ?? d.caption ?? 'Image'
        }];
    }

    return [];
}

export class Image extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'image' });

        this.items = [];
        this.index = 0;
        this.fit = d.fit || 'cover';
        this.aspect = d.aspect || '';

        this.$stage = $('<div class="c_image_stage"></div>');
        this.$img = $('<img class="c_image_img" />');
        this.$fallback = $('<div class="c_image_fallback">No image</div>');
        this.$stage.append(this.$img, this.$fallback);

        this.$prev = $('<button type="button" class="c_image_nav is_prev" aria-label="Previous image">‹</button>');
        this.$next = $('<button type="button" class="c_image_nav is_next" aria-label="Next image">›</button>');
        this.$counter = $('<span class="c_image_counter"></span>');
        this.$caption = $('<div class="c_image_caption"></div>');

        const $bar = $('<div class="c_image_bar"></div>').append(this.$caption, this.$counter);
        this.$el = $('<div class="c_image"></div>').append(this.$stage, this.$prev, this.$next, $bar);

        this.ready(d);
        this.configure(d);
        this.render_item();

        this.$img.on('error', () => {
            this.$el.addClass('is_broken');
        });

        this.$img.on('load', () => {
            this.$el.removeClass('is_broken');
        });

        this.$stage.on('click', () => {
            const current = this.items[this.index];
            if (!current) return;
            this.trigger('action', { index: this.index, item: current, src: current.src });
        });

        this.$prev.on('click', (e) => {
            e.stopPropagation();
            if (this.items.length < 2) return;
            this.index = (this.index - 1 + this.items.length) % this.items.length;
            this.render_item();
        });

        this.$next.on('click', (e) => {
            e.stopPropagation();
            if (this.items.length < 2) return;
            this.index = (this.index + 1) % this.items.length;
            this.render_item();
        });
    }

    configure(d) {
        if ('fit' in d) {
            this.fit = d.fit || 'cover';
            this.$el.removeClass('is_cover is_contain is_fill').addClass(`is_${this.fit}`);
        }
        if ('aspect' in d) {
            this.aspect = d.aspect || '';
            this.$stage.css('aspect-ratio', this.aspect || '');
        }
        if ('images' in d || 'src' in d || 'caption' in d || 'alt' in d) {
            this.items = normalize_images({
                images: 'images' in d ? d.images : this.items,
                src: 'src' in d ? d.src : (this.items[0]?.src ?? ''),
                caption: 'caption' in d ? d.caption : (this.items[this.index]?.caption ?? ''),
                alt: 'alt' in d ? d.alt : (this.items[this.index]?.alt ?? '')
            });
            if (this.index >= this.items.length) this.index = 0;
        }
        if ('index' in d && typeof d.index === 'number') {
            this.index = Math.max(0, Math.min(d.index, Math.max(0, this.items.length - 1)));
        }
    }

    render_item() {
        const has_gallery = this.items.length > 1;
        this.$el.toggleClass('is_gallery', has_gallery);

        const item = this.items[this.index];
        if (!item || !item.src) {
            this.$img.removeAttr('src').attr('alt', '');
            this.$el.addClass('is_broken');
            this.$caption.text('').toggle(false);
            this.$counter.text('');
            return;
        }

        this.$el.removeClass('is_broken');
        this.$img.attr('src', item.src).attr('alt', item.alt || '');

        const cap = item.caption || '';
        this.$caption.text(cap).toggle(!!cap);
        this.$counter.text(has_gallery ? `${this.index + 1} / ${this.items.length}` : '');
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        this.render_item();
    }

    destroy() {
        this.$img.off('error load');
        this.$stage.off('click');
        this.$prev.off('click');
        this.$next.off('click');
        super.destroy();
    }
}