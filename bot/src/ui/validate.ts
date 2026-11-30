/**
 * Contrôle un message contre les limites des composants V2 de Discord, avant de l'envoyer.
 * Renvoie la liste des problèmes (vide si tout va bien).
 */
import { ComponentType } from "discord.js";
import type { MessagePayload } from "./kit";

type AnyComponent = { type: number; [key: string]: unknown };

export function validateMessage(payload: MessagePayload): string[] {
  const problems: string[] = [];
  let count = 0;
  let textLength = 0;
  const ids = new Set<string>();

  const visit = (c: AnyComponent, path: string) => {
    count++;
    const id = c.custom_id as string | undefined;
    if (id) {
      if (id.length > 100) problems.push(`${path} : custom_id de plus de 100 caractères`);
      if (ids.has(id)) problems.push(`${path} : custom_id en double « ${id} »`);
      ids.add(id);
    }
    switch (c.type) {
      case ComponentType.Container: {
        const kids = (c.components as AnyComponent[]) ?? [];
        if (!kids.length) problems.push(`${path} : conteneur vide`);
        kids.forEach((k, i) => visit(k, `${path}.${i}`));
        break;
      }
      case ComponentType.Section: {
        const kids = (c.components as AnyComponent[]) ?? [];
        if (kids.length < 1 || kids.length > 3) problems.push(`${path} : une section contient 1 à 3 textes`);
        kids.forEach((k, i) => visit(k, `${path}.${i}`));
        if (!c.accessory) problems.push(`${path} : section sans accessoire`);
        else visit(c.accessory as AnyComponent, `${path}.accessory`);
        break;
      }
      case ComponentType.TextDisplay: {
        const content = (c.content as string) ?? "";
        if (!content.trim()) problems.push(`${path} : texte vide`);
        textLength += content.length;
        break;
      }
      case ComponentType.MediaGallery: {
        const items = (c.items as unknown[]) ?? [];
        if (items.length < 1 || items.length > 10) problems.push(`${path} : une galerie contient 1 à 10 images`);
        break;
      }
      case ComponentType.ActionRow: {
        const kids = (c.components as AnyComponent[]) ?? [];
        const buttons = kids.filter((k) => k.type === ComponentType.Button).length;
        if (buttons > 5) problems.push(`${path} : plus de 5 boutons dans une rangée`);
        if (kids.length !== buttons && kids.length !== 1) problems.push(`${path} : un menu déroulant doit être seul dans sa rangée`);
        kids.forEach((k, i) => visit(k, `${path}.${i}`));
        break;
      }
      case ComponentType.Button: {
        const label = (c.label as string | undefined) ?? "";
        if (label.length > 80) problems.push(`${path} : libellé de bouton de plus de 80 caractères`);
        if (!label && !c.emoji) problems.push(`${path} : bouton sans libellé ni emoji`);
        break;
      }
      default: {
        const placeholder = (c.placeholder as string | undefined) ?? "";
        if (placeholder.length > 150) problems.push(`${path} : texte d'aide de menu de plus de 150 caractères`);
      }
    }
  };

  payload.components.forEach((c, i) => visit(c as unknown as AnyComponent, `#${i}`));
  if (count > 40) problems.push(`${count} composants : Discord en accepte 40 au maximum`);
  if (textLength > 4000) problems.push(`${textLength} caractères de texte : Discord en accepte 4000 au maximum`);
  const files = new Set((payload.files ?? []).map((f) => f.name));
  JSON.stringify(payload.components).replace(/attachment:\/\/([^"]+)/g, (_, name: string) => {
    if (!files.has(name)) problems.push(`image « ${name} » référencée mais pas jointe`);
    return "";
  });
  return problems;
}
