import { useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Item } from "@/lib/game";

export type BookEntry = {
  key: string;
  /** Grupo mostrado como título (ex.: "Liberados pelo seu NEX", "Armas simples"). */
  group: string;
  name: string;
  /** Linha curta de dados (custo, dano, categoria…). */
  meta?: string;
  description: string;
  /** Campos do item criado na ficha. */
  item: Partial<Item> & { kind: Item["kind"] };
  /** Esmaecido (ex.: NEX ainda não alcançado). */
  muted?: boolean;
  /** Só para consulta (sem botão Adicionar), como modificações. */
  readOnly?: boolean;
  /** Etiquetas para filtrar (ex.: elementos dos rituais). */
  tags?: string[];
};

/** Lista pesquisável de entradas do livro; "Adicionar" cria o item na ficha. */
export function BookCatalogDialog({
  open,
  onOpenChange,
  title,
  description,
  entries,
  owned,
  onAdd,
  header,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  entries: BookEntry[];
  /** Nomes que a ficha já tem (mostra "na ficha"). */
  owned: Set<string>;
  onAdd: (entry: BookEntry) => void;
  header?: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [tag, setTag] = useState("");
  // Cada abertura começa limpa (a busca de um catálogo não vaza para o outro).
  useEffect(() => {
    if (!open) return;
    setSearch("");
    setTag("");
    setExpanded(null);
  }, [open, title]);
  const tags = useMemo(() => [...new Set(entries.flatMap((entry) => entry.tags ?? []))], [entries]);
  const groups = useMemo(() => {
    const term = search
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const plain = (text: string) =>
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    const map = new Map<string, BookEntry[]>();
    for (const entry of entries) {
      if (term && !plain(`${entry.name} ${entry.meta ?? ""} ${entry.group}`).includes(term))
        continue;
      if (tag && !(entry.tags ?? []).includes(tag)) continue;
      map.set(entry.group, [...(map.get(entry.group) ?? []), entry]);
    }
    return [...map.entries()];
  }, [entries, search, tag]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="editor-modal library-modal wide">
        <DialogTitle>
          <BookOpen size={16} className="inline -mt-1 mr-2" />
          {title}
        </DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        {header}
        <Input
          aria-label="Buscar no livro"
          placeholder="Buscar pelo nome…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {tags.length > 1 && (
          <div className="filter-chips" role="group" aria-label="Filtrar">
            {["", ...tags].map((value) => (
              <button
                key={value || "todos"}
                type="button"
                className={tag === value ? "active" : ""}
                aria-pressed={tag === value}
                onClick={() => setTag(value)}
              >
                {value || "Todos"}
              </button>
            ))}
          </div>
        )}
        <div className="library-list book-list">
          {groups.length === 0 && (
            <p className="text-muted-foreground text-sm p-3">Nada encontrado.</p>
          )}
          {groups.map(([group, list]) => (
            <section key={group}>
              <h3 className="book-group">{group}</h3>
              {list.map((entry) => {
                // Poderes com o mesmo nome em listas diferentes (ex.: Resoluto de classe e o
                // paranormal) só contam como "na ficha" se vieram da mesma origem.
                const has =
                  entry.item.source &&
                  entries.some((other) => other !== entry && other.name === entry.name)
                    ? owned.has(`${entry.name}|${entry.item.source}`)
                    : owned.has(entry.name);
                const open = expanded === entry.key;
                return (
                  <div
                    key={entry.key}
                    className={`library-row book-row ${entry.muted ? "muted" : ""}`}
                  >
                    <button
                      type="button"
                      className="book-row-text"
                      aria-expanded={open}
                      onClick={() => setExpanded(open ? null : entry.key)}
                    >
                      <strong>
                        {entry.name}
                        {has && (
                          <small className="book-owned">
                            <Check size={11} /> na ficha
                          </small>
                        )}
                      </strong>
                      {entry.meta && <span>{entry.meta}</span>}
                      <span className={open ? "book-desc open" : "book-desc"}>
                        {entry.description}
                      </span>
                    </button>
                    {!entry.readOnly && (
                      <Button size="sm" variant="outline" onClick={() => onAdd(entry)}>
                        <Plus /> Adicionar
                      </Button>
                    )}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
