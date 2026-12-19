import { useMemo, useState } from "react";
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
      map.set(entry.group, [...(map.get(entry.group) ?? []), entry]);
    }
    return [...map.entries()];
  }, [entries, search]);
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
        <div className="library-list book-list">
          {groups.length === 0 && (
            <p className="text-muted-foreground text-sm p-3">Nada encontrado.</p>
          )}
          {groups.map(([group, list]) => (
            <section key={group}>
              <h3 className="book-group">{group}</h3>
              {list.map((entry) => {
                const has = owned.has(entry.name);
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
