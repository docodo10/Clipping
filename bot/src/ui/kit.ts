/**
 * Briques d'interface : composants V2 de Discord (conteneur, section, texte, séparateur, galerie, boutons).
 * On produit directement le JSON de l'API : discord.js l'accepte tel quel, et l'aperçu local le lit aussi.
 */
import {
  ButtonStyle,
  ComponentType,
  MessageFlags,
  SeparatorSpacingSize,
  type APIActionRowComponent,
  type APIButtonComponent,
  type APIChannelSelectComponent,
  type APIComponentInContainer,
  type APIComponentInMessageActionRow,
  type APIContainerComponent,
  type APIFileComponent,
  type APIMediaGalleryComponent,
  type APIMessageTopLevelComponent,
  type APISectionComponent,
  type APISeparatorComponent,
  type APIStringSelectComponent,
  type APITextDisplayComponent,
  type APIThumbnailComponent,
  type ChannelType,
  SelectMenuDefaultValueType,
} from "discord.js";
import { e, emojiRef } from "./emoji";
import type { EmojiName } from "./emoji-manifest";

export type Block = APIComponentInContainer;
type Maybe<T> = T | false | null | undefined;

export function text(...lines: Maybe<string>[]): APITextDisplayComponent {
  return { type: ComponentType.TextDisplay, content: lines.filter((l): l is string => typeof l === "string").join("\n") };
}

/** Ligne fine entre deux blocs. */
export function divider(large = false): APISeparatorComponent {
  return { type: ComponentType.Separator, divider: true, spacing: large ? SeparatorSpacingSize.Large : SeparatorSpacingSize.Small };
}

/** Espace vide entre deux blocs. */
export function gap(large = false): APISeparatorComponent {
  return { type: ComponentType.Separator, divider: false, spacing: large ? SeparatorSpacingSize.Large : SeparatorSpacingSize.Small };
}

export function thumbnail(url: string, description?: string): APIThumbnailComponent {
  return { type: ComponentType.Thumbnail, media: { url }, description };
}

/** Texte à gauche, bouton ou vignette à droite. */
export function section(content: string, accessory: APIButtonComponent | APIThumbnailComponent): APISectionComponent {
  return { type: ComponentType.Section, components: [text(content)], accessory };
}

/** Fichier joint affiché dans la carte (téléchargeable). */
export function file(name: string): APIFileComponent {
  return { type: ComponentType.File, file: { url: `attachment://${name}` } };
}

/** Image pleine largeur (une ou plusieurs). `url` : https://… ou attachment://fichier.png */
export function gallery(...items: { url: string; alt?: string }[]): APIMediaGalleryComponent {
  return { type: ComponentType.MediaGallery, items: items.map((i) => ({ media: { url: i.url }, description: i.alt })) };
}

type ButtonOpts = { id: string; label?: string; emoji?: EmojiName; disabled?: boolean };

function button(style: ButtonStyle.Primary | ButtonStyle.Secondary | ButtonStyle.Success | ButtonStyle.Danger, o: ButtonOpts): APIButtonComponent {
  return { type: ComponentType.Button, style, custom_id: o.id, label: o.label, emoji: o.emoji ? emojiRef(o.emoji) : undefined, disabled: o.disabled };
}

export const btn = {
  /** Bouton gris : l'action courante. Glyphes colorés. */
  plain: (o: ButtonOpts) => button(ButtonStyle.Secondary, o),
  /** Bouton vert : confirmer. Glyphes blancs. */
  go: (o: ButtonOpts) => button(ButtonStyle.Success, o),
  /** Bouton rouge : action destructive. Glyphes blancs. */
  danger: (o: ButtonOpts) => button(ButtonStyle.Danger, o),
  link: (url: string, label: string, emoji?: EmojiName): APIButtonComponent => ({
    type: ComponentType.Button,
    style: ButtonStyle.Link,
    url,
    label,
    emoji: emoji ? emojiRef(emoji) : undefined,
  }),
};

export function row(...components: APIComponentInMessageActionRow[]): APIActionRowComponent<APIComponentInMessageActionRow> {
  return { type: ComponentType.ActionRow, components };
}

export function channelSelect(id: string, placeholder: string, types: ChannelType[], selected?: string): APIActionRowComponent<APIChannelSelectComponent> {
  return {
    type: ComponentType.ActionRow,
    components: [
      {
        type: ComponentType.ChannelSelect,
        custom_id: id,
        placeholder,
        channel_types: types,
        min_values: 1,
        max_values: 1,
        default_values: selected ? [{ id: selected, type: SelectMenuDefaultValueType.Channel }] : undefined,
      },
    ],
  };
}

export function stringSelect(
  id: string,
  placeholder: string,
  options: { value: string; label: string; description?: string; emoji?: EmojiName; selected?: boolean }[],
): APIActionRowComponent<APIStringSelectComponent> {
  return {
    type: ComponentType.ActionRow,
    components: [
      {
        type: ComponentType.StringSelect,
        custom_id: id,
        placeholder,
        options: options.map((o) => ({
          value: o.value,
          label: o.label,
          description: o.description,
          emoji: o.emoji ? emojiRef(o.emoji) : undefined,
          default: o.selected,
        })),
      },
    ],
  };
}

/** Carte : un conteneur, avec une barre de couleur pour l'état (en direct, danger…) ou sans. */
export function card(accent: number | null, blocks: Maybe<Block>[]): APIContainerComponent {
  return {
    type: ComponentType.Container,
    ...(accent === null ? {} : { accent_color: accent }),
    components: blocks.filter((b): b is Block => Boolean(b)),
  };
}

/** Titre de carte : l'icône de la fonction, le titre, puis une ligne d'infos. Bouton optionnel à droite. */
export function title(icon: EmojiName | null, heading: string, body?: Maybe<string>, accessory?: APIButtonComponent): Block {
  const content = [`## ${icon ? `${e(icon)} ` : ""}${heading}`.replace("##  ", "## "), body || null].filter(Boolean).join("\n");
  return accessory ? section(content, accessory) : text(content);
}

/** Lignes « **Libellé** valeur », plus lisibles sur téléphone qu'une longue ligne. Les valeurs vides sont ignorées. */
export function fields(pairs: Maybe<[string, Maybe<string>]>[]): APITextDisplayComponent {
  return text(
    ...pairs
      .filter((p): p is [string, string] => Boolean(p && p[1]))
      .map(([label, value]) => `**${label}**\u2002${value}`),
  );
}

/** Une ligne précédée de son icône (sans icône tant que les emojis ne sont pas envoyés à Discord). */
export const iconLine = (icon: EmojiName, content: string) => `${e(icon)} ${content}`.trimStart();

/** Une ligne d'infos : « 500 gems · ends in 2 days · 128 uses ». */
export const line = (...parts: Maybe<string>[]) => parts.filter((p): p is string => typeof p === "string" && p.length > 0).join(" · ");

export type OutFile = { attachment: Buffer; name: string };
export type MessagePayload = {
  flags: number;
  components: APIMessageTopLevelComponent[];
  files?: OutFile[];
  allowedMentions: { parse: [] };
};

/** Message complet. Les mentions ne notifient personne : on affiche des noms, on ne ping pas. */
export function message(components: Maybe<APIMessageTopLevelComponent>[], opts: { ephemeral?: boolean; files?: OutFile[] } = {}): MessagePayload {
  return {
    flags: MessageFlags.IsComponentsV2 | (opts.ephemeral ? MessageFlags.Ephemeral : 0),
    components: components.filter((c): c is APIMessageTopLevelComponent => Boolean(c)),
    files: opts.files?.length ? opts.files : undefined,
    allowedMentions: { parse: [] },
  };
}
