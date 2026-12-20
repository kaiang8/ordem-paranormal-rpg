<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Keep game schemas and export format in `src/lib/game.ts`, server operations in `game.functions.ts`, and reusable views in `src/components/game`; this keeps route modules small and validation shared.
- All private game operations use authenticated server functions and database RLS; campaign master permissions are campaign-scoped and cannot be granted through editable profiles.
- Dice results are calculated with the dice-roller library in an authenticated server handler and inserted only after character ownership is verified; clients cannot forge or modify recorded outcomes.
- Character JSON uses a private, versioned export format without storage credentials or portrait URLs, so exported files remain independent of signed access links.
- Use private data-free realtime notifications for character sheets and RLS-filtered insert subscriptions for rolls; large sheet bodies never travel through realtime broadcasts.
- Portrait reads must bind the file folder to its owner; campaign masters may read only matching portraits owned by characters in their campaigns, so editable portrait references cannot grant access to another user's files.
- Automatic resource formulas and temporary-attribute rules stay in `src/lib/game.ts`; resource recalculation preserves the difference between current and maximum values and uses base attributes only.
- Campaign masters change resources through the dedicated authenticated server function and service-role-only RPC; it atomically updates only `sheet.resources` after verifying campaign ownership, never the whole sheet.
- Automatic defense is `10 + effective AGI + equipped-item defense bonuses + additional defense bonus`; keep its formula and equipment eligibility in `src/lib/game.ts`, with a manual mode for house rules.
- Item use is owner-only and atomic in the service-role-only `use_character_item` RPC: validate resources, deduct PV/SAN/PE, decrement consumables and insert an owner-plus-campaign-master-only `item_uses` record in one transaction.
- Campaign masters may roll attribute and skill tests for characters in their own campaigns through `createMasterRoll` (public and labeled as the master's on players' sheets, private on the master's own), and adjust current PV/SAN/PE by a delta through `adjustCharacterResource`; both verify campaign ownership server-side and never touch other sheet fields.
- Campaign members read teammates' sheets read-only through `getCharacter`/`getCampaign`, which verify membership server-side; the master's own sheets are never shared with players. `sheet.notes` is owner-only and is blanked for everyone else, the master included. Rolls on a teammate's sheet happen in the browser and are never recorded.
- Items move between sheets only through server functions (`giveItem` by the campaign master, `removeCharacterItem` by the master with an owner notice, `offerItem`/`respondOffer` between teammates with acceptance). They edit other people's sheets with the service role using an `updated_at` check (`mutateSheet`), copy item files into the new owner's folder, and the owner's save merges items, offers and notices by id (`mergeOwnerSheet`). Secret items are hidden from teammates but not from the master. Item photos and attachments are signed server-side (`signItemFiles`) after the same access checks.
- Creatures are private to their owner (`creatures` RLS). Combat (`combats`, `combatants`) is changed only by the campaign master through `updateCombat`; players read it through `getCombat`, which hides creature PV and creature sheets. The conditions library is shared by every user; saving someone else's condition creates an own copy (`source_id`). Only the campaign master applies/removes `applied_conditions`; their effects (±d20 per attribute, flat test/skill bonus, Defense, movement) are computed by `conditionModifiers` in `src/lib/game.ts` and applied only at display/roll time, never written into the sheet.
- Rank/prestige, item categories, PV/SAN states (Morrendo/Enlouquecendo counters), attack criticals (threat margin and multiplier), resistances, ritual DC and ritual versions live in `src/lib/game.ts`. Ritual Discente/Verdadeiro use goes through `useRitualVersion` (owner-only, `mutateSheet` + `item_uses` insert).
- Book content (Ordem Paranormal RPG básico) lives in `src/lib/catalog/` as static data with summaries in our own words: official conditions (served together with DB conditions; ids `oficial-*`, owner `livro`, copied on edit), origins, class abilities/powers/tracks, paranormal powers, equipment and rituals. Never paste book text verbatim. The sheet's "Do livro" dialog (`book-catalog.tsx`, entries built in `book-entries.ts`) only creates normal sheet items from them.
- The table's homebrew ("Ordem Símia v0.6") takes precedence over the book: `classes.ts`, `origins.ts` and `paranormal-powers.ts` are built from the homebrew (its own wording), and `equipment-homebrew.ts` adds homebrew gear that replaces book items with the same name. Rituals and conditions still come from the book (the homebrew's ritual chapter is unfinished).

## Organização da ficha (trilhas, sub-abas, uso de itens, turno)

- Inventário tem sub-abas por `itemSection(item)` (`section: "auto"` deduz pelo tipo); armas ficam em Combate.
- `onUse` descreve o que um item faz no botão Usar (recurso + quantidade/dados, temporário, efeitos e duração). O uso real passa por `useConsumable` no servidor (rola os dados, aplica em você ou num agente da mesma campanha).
- Sustentado/concentração (`isSustained`) vai para `activeEffects` e aparece no HUD de equipamentos; "Novo turno" cobra a manutenção e zera `turnSpent`.
- Versatilidade (NEX 50%): um poder de classe ou o primeiro poder de outra trilha da própria classe (`source: "versatilidade"`), uma vez só.

## Armas, melhorias e descrição

- Armas têm `proficiency`, `weaponType`, `grip` e dano secundário (`secondaryDamage`/`secondaryType`; no crítico só multiplica com `secondaryCritical`, como manda o livro para dados extras). O dano é rolado junto e separado por tipo com `splitDamageResult`.
- Melhorias ficam em `item.modifications` com efeitos numéricos; a ficha guarda os valores base e `effectiveItem()` aplica os efeitos (categoria +I por melhoria). Use `effectiveItem` sempre que mostrar ou calcular dano, crítico, Defesa, espaços ou categoria. Catálogo em `src/lib/catalog/modifications.ts` (homebrew).
- Sem proficiência (`lacksProficiency`, padrão da classe ou `sheet.proficiencyList`), o ataque perde 2 dados.
- `sheet.bio` (aparência, personalidade, histórico, objetivo, aliados, medos) é privado como `notes`.

## Criação passo a passo

- `/personagens/novo` (`new-agent.tsx`): NEX e atributos → origem → classe → trilha (só com NEX ≥ 10 e classe do catálogo) → toques finais. Regras de pontos só avisam, não travam. Cria a ficha com perícias e poder da origem, habilidades de classe e de trilha até o NEX escolhido (marcos como "Poder de X" ficam para a ficha). O botão "Novo agente" (ficha em branco) continua como atalho.
- Artes das classes em `src/assets/classes/*.webp` (recortadas e tratadas a partir da imagem enviada pelo usuário).
