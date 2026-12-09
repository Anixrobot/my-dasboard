import { supabase } from '../lib/supabase';
import type {
  StudyWebModule,
  UpsertWebModuleInput,
  WebModuleCollectionGroup,
} from '../types/study';

/**
 * q_listWebModules — Fetch all hybrid web modules ordered by course, collection, and meeting number
 */
export async function q_listWebModules(userId: string): Promise<StudyWebModule[]> {
  const { data, error } = await supabase
    .from('study_web_modules')
    .select('*')
    .eq('user_id', userId)
    .order('course_name', { ascending: true })
    .order('collection_title', { ascending: true })
    .order('meeting_number', { ascending: true });

  if (error) throw error;
  return (data ?? []) as StudyWebModule[];
}

/**
 * q_upsertWebModule — Create or update a hybrid web module (raw_html or embed_url)
 */
export async function q_upsertWebModule(
  userId: string,
  input: UpsertWebModuleInput
): Promise<StudyWebModule> {
  const payload = {
    user_id: userId,
    course_name: input.course_name.trim(),
    collection_title: input.collection_title.trim(),
    description: input.description?.trim() || null,
    meeting_number: input.meeting_number,
    meeting_title: input.meeting_title.trim(),
    source_type: input.source_type,
    raw_html: input.source_type === 'raw_html' ? input.raw_html || '' : null,
    embed_url: input.source_type === 'embed_url' ? input.embed_url?.trim() || '' : null,
    accent_color: input.accent_color || 'cyan',
  };

  if (input.id) {
    const { data, error } = await supabase
      .from('study_web_modules')
      .update(payload)
      .eq('id', input.id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as StudyWebModule;
  }

  const { data, error } = await supabase
    .from('study_web_modules')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data as StudyWebModule;
}

/**
 * q_deleteWebModule — Delete a web module
 */
export async function q_deleteWebModule(
  userId: string,
  moduleId: string
): Promise<void> {
  const { error } = await supabase
    .from('study_web_modules')
    .delete()
    .eq('id', moduleId)
    .eq('user_id', userId);

  if (error) throw error;
}

/**
 * Groups modules client-side by collection_title, sorted by meeting_number
 */
export function groupWebModulesByCollection(
  modules: StudyWebModule[]
): WebModuleCollectionGroup[] {
  const map = new Map<string, WebModuleCollectionGroup>();

  for (const mod of modules) {
    const key = mod.collection_title;
    if (!map.has(key)) {
      map.set(key, {
        collection_title: mod.collection_title,
        course_name: mod.course_name,
        description: mod.description,
        accent_color: mod.accent_color,
        modules: [],
      });
    }
    map.get(key)!.modules.push(mod);
  }

  const groups = Array.from(map.values());
  for (const group of groups) {
    group.modules.sort((a, b) => a.meeting_number - b.meeting_number);
  }
  return groups;
}
