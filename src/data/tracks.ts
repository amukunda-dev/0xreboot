/* Track-level copy (title + description).
 *
 * The `tracks` content collection describes individual *modules*, so there is
 * no schema field for the track's own title/description. Rather than invent an
 * unapproved frontmatter field (and repeat it across all 8 files), track copy
 * lives here and is shared by the track index and the module pages.
 *
 * If a second track lands, promote this to a small `tracks` data collection —
 * the same way `courses` and `roadmaps` are modeled.
 */
export interface TrackMeta {
	title: string;
	description: string;
}

export const TRACK_META: Record<string, TrackMeta> = {
	'how-cpu-works': {
		title: 'How a CPU Actually Works',
		description:
			'Eight modules that build the mental model behind the pipeline — from the first address the fetch unit ever sees, through hazards and branch squashing, to the arithmetic inside Execute.',
	},
};

export function trackMeta(slug: string): TrackMeta {
	return TRACK_META[slug] ?? { title: slug, description: '' };
}
