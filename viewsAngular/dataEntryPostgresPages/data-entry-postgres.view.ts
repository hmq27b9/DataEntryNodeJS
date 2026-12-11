//viewsAngular/dataEntryPostgresPages/data-entry-postgres.view.ts
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from "@angular/core";
import { Header } from "../components/header";
import { AuthService } from "../context/auth.service";

interface DataEntryPostgres {
  id: string;
  field_a: string;
  field_b: string;
  field_c: string | null;
  created_at: string;
  updated_at: string;
}

type FieldKey = "field_a" | "field_b" | "field_c";

interface DraftRow {
  uid: string; // stable client-side key; survives the new -> saved transition
  id: string | null;
  field_a: string;
  field_b: string;
  field_c: string;
  dirty: boolean;
}

const COLUMNS: { key: FieldKey; label: string; required: boolean }[] = [
  { key: "field_a", label: "field_a", required: true },
  { key: "field_b", label: "field_b", required: true },
  { key: "field_c", label: "field_c", required: false },
];

const API_ENDPOINT = "/api/data-entry-postgres";

let uidCounter = 0;
const newUid = () => `row-${++uidCounter}`;
const emptyRow = (): DraftRow => ({
  uid: newUid(),
  id: null,
  field_a: "",
  field_b: "",
  field_c: "",
  dirty: false,
});

@Component({
  selector: "app-data-entry-postgres-view",
  imports: [Header],
  template: `
    <app-header [showLogout]="true" />
    <main class="main">
      <div class="toolbar">
        <div>
          <p class="kicker">data entry</p>
          <h1 class="title">Postgres</h1>
        </div>
        <div class="actions">
          <button class="button" (click)="addRow()">+ row</button>
          <button
            class="button button-primary"
            [disabled]="!hasDirty()"
            (click)="saveAll()"
          >
            save
          </button>
        </div>
      </div>

      @if (error()) {
        <p class="error">{{ error() }}</p>
      }

      <div class="sheet-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="th th-row-num">#</th>
              <th class="th th-id">id</th>
              @for (c of columns; track c.key) {
                <th class="th">
                  {{ c.label }}@if (c.required) {<span class="req"> *</span>}
                </th>
              }
              <th class="th th-action"></th>
            </tr>
          </thead>
          <tbody>
            @if (loading()) {
              <tr>
                <td [attr.colspan]="columns.length + 3" class="empty-cell">loading…</td>
              </tr>
            } @else if (rows().length === 0) {
              <tr>
                <td [attr.colspan]="columns.length + 3" class="empty-cell">
                  no entries — click "+ row" to add one
                </td>
              </tr>
            } @else {
              @for (row of rows(); track row.uid; let rowIndex = $index) {
                <tr [class.dirty-row]="row.dirty">
                  <td class="td td-row-num">{{ rowIndex + 1 }}</td>
                  <td class="td td-id" [title]="row.id ?? 'unsaved'">
                    {{ row.id ? shortId(row.id) : "—" }}
                  </td>
                  @for (c of columns; track c.key) {
                    <td class="td">
                      <input
                        class="cell"
                        [attr.data-cell]="row.uid + ':' + c.key"
                        [value]="row[c.key]"
                        [disabled]="row.id !== null && savingUid() === row.uid"
                        (input)="updateCell(rowIndex, c.key, $event)"
                        (blur)="handleBlur($event, rowIndex)"
                        (keydown)="handleKeyDown($event, rowIndex, c.key)"
                      />
                    </td>
                  }
                  <td class="td td-action">
                    <button
                      class="icon-button"
                      title="delete row"
                      (click)="removeRow(rowIndex)"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>

      <p class="hint">
        enter to move right · tab / shift+tab to navigate · esc to blur · blur saves
      </p>
    </main>
  `,
  styles: `
    .main {
      padding: 2.5rem 1.5rem 4rem;
      max-width: 1100px;
      margin: 0 auto;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 1.5rem;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .kicker {
      font-size: 0.7rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      margin-bottom: 0.35rem;
    }
    .title {
      font-size: 1.5rem;
      font-weight: 400;
      letter-spacing: -0.01em;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .button {
      padding: 0.5rem 0.9rem;
      background: transparent;
      color: #000;
      border: 1px solid #000;
      font-size: 0.75rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .button-primary {
      background: #000;
      color: #fff;
    }
    .error {
      font-size: 0.8rem;
      border-left: 2px solid #000;
      padding-left: 0.75rem;
      margin-bottom: 1rem;
    }
    .sheet-wrap {
      border: 1px solid #000;
      overflow-x: auto;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.85rem;
      table-layout: fixed;
    }
    .th {
      text-align: left;
      padding: 0.6rem 0.75rem;
      border-bottom: 1px solid #000;
      border-right: 1px solid #000;
      font-weight: 400;
      font-size: 0.7rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: #fff;
      white-space: nowrap;
    }
    .th-row-num {
      width: 48px;
      text-align: right;
    }
    .th-id {
      width: 100px;
      font-variant-numeric: tabular-nums;
    }
    .th-action {
      width: 40px;
      border-right: none;
    }
    .td {
      padding: 0;
      border-bottom: 1px solid #000;
      border-right: 1px solid #000;
      vertical-align: middle;
    }
    .td-row-num {
      padding: 0.5rem 0.75rem;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
    .td-id {
      padding: 0.5rem 0.75rem;
      font-variant-numeric: tabular-nums;
      font-size: 0.75rem;
      opacity: 0.6;
    }
    .td-action {
      border-right: none;
      text-align: center;
      width: 40px;
    }
    .cell {
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: none;
      background: transparent;
      font-size: 0.85rem;
      font-family: inherit;
      outline: none;
    }
    .icon-button {
      background: transparent;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      padding: 0.25rem 0.5rem;
      line-height: 1;
    }
    .dirty-row {
      background: #f5f5f5;
    }
    .empty-cell {
      padding: 2rem;
      text-align: center;
      font-size: 0.8rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .hint {
      margin-top: 0.75rem;
      font-size: 0.7rem;
      letter-spacing: 0.05em;
      opacity: 0.6;
    }
    .req {
      opacity: 0.6;
    }
  `,
})
export class DataEntryPostgresView {
  protected readonly columns = COLUMNS;

  private readonly auth = inject(AuthService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly rows = signal<DraftRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal("");
  protected readonly savingUid = signal<string | null>(null);
  protected readonly hasDirty = computed(() => this.rows().some((r) => r.dirty));

  constructor() {
    void this.load();
  }

  protected shortId(id: string): string {
    return id.slice(0, 8);
  }

  private authHeader(): Record<string, string> {
    return { Authorization: `Bearer ${this.auth.token()}` };
  }

  private async load(): Promise<void> {
    try {
      const res = await fetch(API_ENDPOINT, { headers: this.authHeader() });
      if (!res.ok) throw new Error("Failed to load");
      const data = (await res.json()) as { entries: DataEntryPostgres[] };
      this.rows.set(
        data.entries.map((r) => ({
          uid: newUid(),
          id: r.id,
          field_a: r.field_a,
          field_b: r.field_b,
          field_c: r.field_c ?? "",
          dirty: false,
        })),
      );
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : "Error");
    } finally {
      this.loading.set(false);
    }
  }

  protected updateCell(rowIndex: number, field: FieldKey, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.rows.update((prev) => {
      const next = [...prev];
      next[rowIndex] = { ...next[rowIndex], [field]: value, dirty: true };
      return next;
    });
  }

  private focusCell(rowIndex: number, field: FieldKey): void {
    const row = this.rows()[rowIndex];
    if (!row) return;
    this.host.nativeElement
      .querySelector<HTMLInputElement>(`[data-cell="${row.uid}:${field}"]`)
      ?.focus();
  }

  protected addRow(): void {
    this.rows.update((prev) => [...prev, emptyRow()]);
    const lastIndex = this.rows().length - 1;
    afterNextRender(() => this.focusCell(lastIndex, "field_a"), {
      injector: this.injector,
    });
  }

  protected handleKeyDown(
    e: KeyboardEvent,
    rowIndex: number,
    field: FieldKey,
  ): void {
    const fieldIdx = COLUMNS.findIndex((c) => c.key === field);
    const rowCount = this.rows().length;

    if (e.key === "Enter") {
      e.preventDefault();
      if (fieldIdx < COLUMNS.length - 1) {
        this.focusCell(rowIndex, COLUMNS[fieldIdx + 1].key);
      } else if (rowIndex < rowCount - 1) {
        this.focusCell(rowIndex + 1, COLUMNS[0].key);
      } else {
        this.addRow();
      }
    } else if (e.key === "Tab" && e.shiftKey && fieldIdx === 0 && rowIndex > 0) {
      e.preventDefault();
      this.focusCell(rowIndex - 1, COLUMNS[COLUMNS.length - 1].key);
    } else if (
      e.key === "Tab" &&
      !e.shiftKey &&
      fieldIdx === COLUMNS.length - 1 &&
      rowIndex < rowCount - 1
    ) {
      e.preventDefault();
      this.focusCell(rowIndex + 1, COLUMNS[0].key);
    } else if (e.key === "Escape") {
      (e.target as HTMLInputElement).blur();
    }
  }

  // Save when focus leaves the row, not on every cell-to-cell move.
  protected handleBlur(e: FocusEvent, rowIndex: number): void {
    const next = e.relatedTarget as HTMLElement | null;
    const tr = (e.currentTarget as HTMLElement).closest("tr");
    if (next && tr?.contains(next)) return;
    void this.saveRow(rowIndex);
  }

  protected async removeRow(rowIndex: number): Promise<void> {
    const row = this.rows()[rowIndex];
    if (row.id !== null) {
      const res = await fetch(`${API_ENDPOINT}/${row.id}`, {
        method: "DELETE",
        headers: this.authHeader(),
      });
      if (!res.ok) {
        this.error.set("Delete failed");
        return;
      }
    }
    this.rows.update((prev) => prev.filter((r) => r.uid !== row.uid));
  }

  protected async saveRow(rowIndex: number): Promise<void> {
    const row = this.rows()[rowIndex];
    if (!row || !row.dirty) return;

    if (!row.field_a || !row.field_b) {
      this.error.set("field_a and field_b are required to save");
      return;
    }

    this.savingUid.set(row.uid);
    this.error.set("");

    const body = JSON.stringify({
      field_a: row.field_a,
      field_b: row.field_b,
      field_c: row.field_c || null,
    });

    try {
      const res = await fetch(
        row.id === null ? API_ENDPOINT : `${API_ENDPOINT}/${row.id}`,
        {
          method: row.id === null ? "POST" : "PUT",
          headers: { "Content-Type": "application/json", ...this.authHeader() },
          body,
        },
      );

      if (!res.ok) throw new Error("Save failed");

      const data = (await res.json()) as { entry: DataEntryPostgres };
      // Match by uid: the array may have changed while the request was in flight.
      this.rows.update((prev) =>
        prev.map((r) =>
          r.uid === row.uid
            ? {
                uid: row.uid,
                id: data.entry.id,
                field_a: data.entry.field_a,
                field_b: data.entry.field_b,
                field_c: data.entry.field_c ?? "",
                dirty: false,
              }
            : r,
        ),
      );
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : "Save failed");
    } finally {
      this.savingUid.set(null);
    }
  }

  protected async saveAll(): Promise<void> {
    const dirtyUids = this.rows()
      .filter((r) => r.dirty)
      .map((r) => r.uid);
    for (const uid of dirtyUids) {
      const idx = this.rows().findIndex((r) => r.uid === uid);
      if (idx >= 0) await this.saveRow(idx);
    }
  }
}
