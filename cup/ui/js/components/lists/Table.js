/*
    Notes:
    Sortable table with optional paging for rosters, leaderboards, admin views, and logs.
    columns: [{ key, label, sortable, align, width }]
    rows: array of objects keyed by column `key` (supports optional `_row` or `id` metadata).

    Example:
    { type = 'table', id = 'roster', page_size = 5, columns = { { key = 'name', label = 'Name', sortable = true }, ... }, rows = { ... } }
*/

import { Component } from '../../core/Component.js';

function compare_values(a, b, dir = 'asc') {
    const mult = dir === 'desc' ? -1 : 1;

    if (a === b) return 0;
    if (a === undefined || a === null) return 1 * mult;
    if (b === undefined || b === null) return -1 * mult;

    const numA = typeof a === 'number' ? a : (typeof a === 'string' && a.trim() !== '' && !Number.isNaN(Number(a)) ? Number(a) : NaN);
    const numB = typeof b === 'number' ? b : (typeof b === 'string' && b.trim() !== '' && !Number.isNaN(Number(b)) ? Number(b) : NaN);

    if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
        return (numA - numB) * mult;
    }

    return String(a).localeCompare(String(b), undefined, { sensitivity: 'base' }) * mult;
}

export class Table extends Component {
    constructor(d = {}) {
        super({ ...d, type: 'table' });

        this.columns = [];
        this.rows = [];
        this.sort_key = d.sort_key || d.sort_by || null;
        this.sort_dir = d.sort_dir === 'desc' ? 'desc' : 'asc';
        this.page_size = Math.max(1, Number(d.page_size) || 10);
        this.page = Math.max(1, Number(d.page) || 1);
        this.paged = d.paged !== undefined ? !!d.paged : true;

        this.$table =$('<table class="c_table_grid"></table>');
        this.$thead =$('<thead></thead>');
        this.$tbody =$('<tbody></tbody>');
        this.$table.append(this.$thead, this.$tbody);

        this.$wrap = $('<div class="c_table_wrap"></div>').append(this.$table);

        this.$prev =$('<button type="button" class="c_table_btn is_prev">Prev</button>');
        this.$info =$('<span class="c_table_page_info"></span>');
        this.$next =$('<button type="button" class="c_table_btn is_next">Next</button>');
        this.$pager = $('<div class="c_table_pager"></div>').append(this.$prev, this.$info, this.$next);

        this.$el =$('<div class="c_table"></div>').append(this.$wrap, this.$pager);

        this.ready(d);
        this.configure(d);
        this.render();

        this.$thead.on('click', 'th.is_sortable', (e) => {
            const key = $(e.currentTarget).attr('data-key');
            if (!key) return;
            this.set_sort(key);
        });

        this.$tbody.on('click', 'tr[data-row-index]', (e) => {
            const idx = Number($(e.currentTarget).attr('data-row-index'));
            const row = this._visible_rows[idx];
            if (!row) return;
            this.trigger('action', { row, index: idx });
        });

        this.$prev.on('click', () => {
            this.set_page(this.page - 1);
        });

        this.$next.on('click', () => {
            this.set_page(this.page + 1);
        });
    }

    configure(d) {
        if ('columns' in d && Array.isArray(d.columns)) {
            this.columns = d.columns.map((col) => ({
                key: String(col.key ?? ''),
                label: col.label ?? String(col.key ?? ''),
                sortable: col.sortable !== undefined ? !!col.sortable : true,
                align: col.align || 'left',
                width: col.width || ''
            }));
        }

        if ('rows' in d && Array.isArray(d.rows)) {
            this.rows = d.rows.map((r) => (r && typeof r === 'object' ? { ...r } : {}));
        }

        if ('sort_key' in d || 'sort_by' in d) {
            this.sort_key = d.sort_key ?? d.sort_by ?? null;
        }

        if ('sort_dir' in d) {
            this.sort_dir = d.sort_dir === 'desc' ? 'desc' : 'asc';
        }

        if ('page_size' in d) {
            this.page_size = Math.max(1, Number(d.page_size) || 10);
        }

        if ('paged' in d) {
            this.paged = !!d.paged;
        }

        if ('page' in d) {
            this.page = Math.max(1, Number(d.page) || 1);
        }
    }

    set_sort(key) {
        if (this.sort_key === key) {
            this.sort_dir = this.sort_dir === 'asc' ? 'desc' : 'asc';
        } else {
            this.sort_key = key;
            this.sort_dir = 'asc';
        }
        this.page = 1;
        this.render();
    }

    set_page(nextPage) {
        const total_pages = this.get_total_pages();
        this.page = Math.max(1, Math.min(Number(nextPage) || 1, total_pages));
        this.render_body();
        this.render_pager();
    }

    get_sorted_rows() {
        const list = [...this.rows];
        if (!this.sort_key) return list;

        const key = this.sort_key;
        const dir = this.sort_dir;
        return list.sort((a, b) => compare_values(a[key], b[key], dir));
    }

    get_total_pages() {
        if (!this.paged) return 1;
        return Math.max(1, Math.ceil(this.rows.length / this.page_size));
    }

    render() {
        this.render_head();
        this.render_body();
        this.render_pager();
    }

    render_head() {
        this.$thead.empty();
        const $tr =$('<tr></tr>');

        this.columns.forEach((col) => {
            const is_sorted = this.sort_key === col.key;
            const indicator = col.sortable ? (is_sorted ? (this.sort_dir === 'asc' ? '▲' : '▼') : '⇅') : '';

            const $th =$('<th></th>')
                .attr('data-key', col.key)
                .toggleClass('is_sortable', col.sortable)
                .toggleClass('is_sorted', is_sorted)
                .toggleClass('is_asc', is_sorted && this.sort_dir === 'asc')
                .toggleClass('is_desc', is_sorted && this.sort_dir === 'desc')
                .css('text-align', col.align);

            if (col.width) $th.css('width', col.width);

            $th.append($('<span class="c_table_th_label"></span>').text(col.label)
            );

            if (indicator) {
                $th.append($('<span class="c_table_sort_icon"></span>').text(indicator));
            }

            $tr.append($th);
        });

        this.$thead.append($tr);
    }

    render_body() {
        this.$tbody.empty();
        const sorted = this.get_sorted_rows();
        const total_pages = this.get_total_pages();
        if (this.page > total_pages) this.page = total_pages;

        const slice = this.paged
            ? sorted.slice((this.page - 1) * this.page_size, this.page * this.page_size)
            : sorted;

        this._visible_rows = slice;

        if (!slice.length) {
            const colSpan = Math.max(1, this.columns.length);
            const $empty =$('<tr class="c_table_empty_row"></tr>').append(
                $('<td class="c_table_empty"></td>').attr('colspan', colSpan).text('No records')
            );
            this.$tbody.append($empty);
            return;
        }

        slice.forEach((row, idx) => {
            const $tr =$('<tr class="c_table_row"></tr>').attr('data-row-index', idx);
            if (row.id !== undefined) $tr.attr('data-id', String(row.id));

            this.columns.forEach((col) => {
                const val = row[col.key];
                const $td =$('<td></td>')
                    .css('text-align', col.align)
                    .text(val !== undefined && val !== null ? String(val) : '');
                $tr.append($td);
            });

            this.$tbody.append($tr);
        });
    }

    render_pager() {
        const show_pager = this.paged && this.rows.length > this.page_size;
        this.$pager.toggle(show_pager);
        if (!show_pager) return;

        const total_pages = this.get_total_pages();
        this.$prev.prop('disabled', this.page <= 1);
        this.$next.prop('disabled', this.page >= total_pages);
        this.$info.text(`Page ${this.page} / ${total_pages}`);
    }

    update(data = {}) {
        super.update(data);
        this.configure(data);
        this.render();
    }

    destroy() {
        this.$thead.off('click');
        this.$tbody.off('click');
        this.$prev.off('click');
        this.$next.off('click');
        super.destroy();
    }
}