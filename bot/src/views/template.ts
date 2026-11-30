import { t } from "../i18n";
import { STYLES, TEMPLATE, categoryName, channelName, type TemplateResult } from "../features/template";
import type { TemplateStyle } from "../types";
import { accent } from "../ui/theme";
import { btn, card, divider, iconLine, message, row, stringSelect, text, title } from "../ui/kit";

/** Le serveur tel qu'il sera créé, dans le style choisi. */
function preview(style: TemplateStyle) {
  return TEMPLATE.map((group) => [categoryName(group), ...group.items.map((item) => `  ${channelName(item, style)}`)].join("\n")).join("\n\n");
}

/** /template : l'aperçu du serveur, le style des noms, et le bouton pour tout créer. */
export function templateView(style: TemplateStyle, exists: boolean) {
  const sample = TEMPLATE[0].items[1];
  return message(
    [
      card(null, [
        title("tile_flow", t.templateTitle),
        divider(),
        text("```", preview(style), "```"),
        text(t.templateStyleLabel),
        stringSelect(
          "template:style",
          t.templateStylePh,
          STYLES.map((s) => ({ value: s, label: channelName(sample, s), selected: s === style })),
        ),
        row(btn.go({ id: `template:create:${style}`, label: exists ? t.templateUpdate : t.templateCreate, emoji: "ic_check" })),
      ]),
    ],
    { ephemeral: true },
  );
}

/** Ce qui a été fait, et où le bot publie désormais. */
export function templateDoneView(r: TemplateResult) {
  const done = [
    r.created ? t.templateCreated(r.created) : null,
    r.renamed ? t.templateRenamed(r.renamed) : null,
    r.roleCreated && r.roleId ? t.templateRole(`<@&${r.roleId}>`) : null,
  ].filter((l): l is string => Boolean(l));
  return message(
    [
      card(accent.success, [
        title("tile_success", t.templateDoneTitle),
        divider(),
        text(...(done.length ? done : [t.templateUpToDate])),
        text(`**${t.templateBotChannels}**`, `<#${r.channels.announcements}>`, `<#${r.channels.stats}>`, `<#${r.channels.reports}>`),
        r.pending ? text(t.templateRenameLater(r.pending)) : null,
      ]),
    ],
    { ephemeral: true },
  );
}

/** Il manque au bot le droit de créer salons et rôles : un bouton pour le lui donner. */
export function templatePermsView(grantUrl: string) {
  return message([card(accent.danger, [text(iconLine("tile_warning", t.templateNeedsPerms)), row(btn.link(grantUrl, t.templateGrant))])], { ephemeral: true });
}
