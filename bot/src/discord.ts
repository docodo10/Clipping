/**
 * Passage des messages construits par les vues vers discord.js : réponse, modification, envoi dans un salon.
 * Le drapeau « éphémère » ne vaut qu'à la première réponse : on le retire partout ailleurs.
 */
import {
  ChannelType,
  MessageFlags,
  type Client,
  type InteractionEditReplyOptions,
  type InteractionReplyOptions,
  type InteractionUpdateOptions,
  type MessageCreateOptions,
  type MessageEditOptions,
} from "discord.js";
import type { MessageRef } from "./types";
import type { MessagePayload } from "./ui/kit";

const persistent = (flags: number) => flags & ~MessageFlags.Ephemeral;

export const asReply = (p: MessagePayload): InteractionReplyOptions => ({
  flags: p.flags as InteractionReplyOptions["flags"],
  components: p.components,
  files: p.files,
  allowedMentions: p.allowedMentions,
});

/** Modification d'un message existant : les anciennes images sont remplacées par les nouvelles. */
export const asEdit = (p: MessagePayload): InteractionEditReplyOptions & InteractionUpdateOptions & MessageEditOptions => ({
  flags: persistent(p.flags) as MessageEditOptions["flags"],
  components: p.components,
  files: p.files ?? [],
  attachments: [],
  allowedMentions: p.allowedMentions,
});

export const asSend = (p: MessagePayload): MessageCreateOptions => ({
  flags: persistent(p.flags) as MessageCreateOptions["flags"],
  components: p.components,
  files: p.files,
  allowedMentions: p.allowedMentions,
});

async function sendable(client: Client, channelId: string) {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  return channel?.isSendable() ? channel : null;
}

/** Publie dans un salon. null si le salon a disparu ou si le bot n'y a pas accès. */
export async function post(client: Client, channelId: string, payload: MessagePayload, opts: { crosspost?: boolean } = {}): Promise<MessageRef | null> {
  const channel = await sendable(client, channelId);
  if (!channel) return null;
  try {
    const msg = await channel.send(asSend(payload));
    if (opts.crosspost && channel.type === ChannelType.GuildAnnouncement) msg.crosspost().catch(() => {});
    return { channelId: channel.id, messageId: msg.id };
  } catch (err) {
    console.warn(`Envoi impossible dans ${channelId} :`, (err as Error).message);
    return null;
  }
}

/** Modifie un message déjà publié. false s'il n'existe plus (supprimé à la main, salon fermé). */
export async function editRef(client: Client, ref: MessageRef | undefined, payload: MessagePayload): Promise<boolean> {
  if (!ref) return false;
  const channel = await sendable(client, ref.channelId);
  if (!channel) return false;
  try {
    await channel.messages.edit(ref.messageId, asEdit(payload));
    return true;
  } catch (err) {
    console.warn(`Modification impossible (${ref.channelId}/${ref.messageId}) :`, (err as Error).message);
    return false;
  }
}

export async function deleteRef(client: Client, ref: MessageRef | undefined) {
  if (!ref) return;
  const channel = await sendable(client, ref.channelId);
  await channel?.messages.delete(ref.messageId).catch(() => {});
}
