/**
 * Mentions de commandes : dans Discord, « </code create:123> » s'affiche en bleu et ouvre la commande quand on clique dessus.
 * Les identifiants viennent de Discord au démarrage (setCommandIds) ; avant cela, ou dans l'aperçu local, le texte reste « `/code create` ».
 */
import { ApplicationCommandOptionType } from "discord.js";
import { COMMANDS } from "../commands";

const ids = new Map<string, string>();

/** Commandes et sous-commandes qui existent vraiment : on ne transforme que celles-là. */
const known = new Set(
  COMMANDS.flatMap((c) => [
    c.name,
    ...(c.options ?? []).filter((o) => o.type === ApplicationCommandOptionType.Subcommand).map((o) => `${c.name} ${o.name}`),
  ]),
);

export function setCommandIds(list: Iterable<{ name: string; id: string }>) {
  ids.clear();
  for (const c of list) ids.set(c.name, c.id);
}

/** « `/code create` » devient une mention cliquable quand la commande existe et que son identifiant est connu. */
export function linkCommands(content: string) {
  return content.replace(/`\/([a-z][a-z-]*)( [a-z][a-z-]*)?`/g, (whole, name: string, sub = "") => {
    const id = ids.get(name);
    const full = `${name}${sub}`;
    return id && known.has(full) ? `</${full}:${id}>` : whole;
  });
}
