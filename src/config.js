import settings from './themes.json' with { type: 'json' }
import demo from './demo.json' with { type: 'json' }

// The panel keeps to what changes the look without changing the layout: Ghost's brand color and fonts (in the
// panel itself), the theme's color settings, and per theme the settings listed in `show` (backgrounds, patterns,
// font weights, card styles: values the theme's CSS reads, not ones that switch partials).
// Per theme: show (setting keys), hide (keys, e.g. a color setting), labels (key → label), covers (Ghost's site cover),
// read (key → reader, see src/read.js) where `npm run sync` can't work out how to read a setting from the page.
export const overrides = {
  bright: {
    show: ['color_scheme', 'ui_font_family', 'heading_font_weight', 'show_excerpts', 'show_subscribe', 'show_start_here', 'show_shelf', 'show_related', 'hide_feature_image'],
    labels: { show_excerpts: 'Excerpts in post lists', show_subscribe: 'Subscribe box', show_start_here: 'Start here', show_shelf: 'Topic shelf', show_related: 'Related posts' },
    read: { heading_font_weight: { css: '--heading-weight', values: { 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold' } } },
  },
  grasp: {
    show: ['color_scheme', 'ui_font_family', 'heading_font_weight', 'annotation_font_family', 'number_of_courses', 'number_of_teachers', 'portrait_shape', 'course_card_style', 'show_journal_on_home'],
    labels: { annotation_font_family: 'Annotation font' },
    read: { heading_font_weight: { css: '--heading-weight', values: { 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold' } } },
  },
  glass: {
    show: ['ui_font_family', 'headings_font_weight', 'site_background', 'site_background_overlay', 'hero_subscribe_form', 'tag_list_style', 'show_featured_article'],
    labels: { ui_font_family: 'UI font' },
    read: { ui_font_family: { css: '--font-ui', scale: '--font-' } },
    covers: [1, 2, 6, 7, 8, 9, 10, 11, 12].map((index) =>
      'https://glass.brightthemes.com/content/images/2026/10/glass-bg-' + index + '.jpg'
    ),
  },
  prose: {
    show: ['ui_font_family', 'heading_font_weight', 'divider_style', 'first_letter_drop_cap', 'color_scheme', 'color_scheme_toggle_position', 'header_search'],
    labels: { ui_font_family: 'UI font' },
    read: { ui_font_family: { css: '--font-ui', scale: '--font-' } },
  },
  gazet: {
    show: ['headings_font_weight', 'post_title_alignment', 'enable_dropcaps', 'hero_posts_layout', 'hero_posts_filter', 'topic_section_layout', 'members_posts_filter', 'show_podcasts', 'show_writers', 'show_newsletters', 'show_events', 'header_logo_position', 'post_card_comment_count', 'ui_font_family'],
    read: { post_title_alignment: { match: { center: '[data-post-hero-content].text-center' }, scope: '[data-post-hero-content]', otherwise: 'left' } },
  },
  brief: {
    show: ['hero_text_alignment', 'hero_cover_image_style', 'hero_subscribe_style', 'show_latest_issues', 'show_link_to_archive', 'post_feed_style', 'color_scheme', 'color_scheme_toggle_position', 'ui_font_family'],
    read: { hero_text_alignment: { match: { left: '[data-hero] > div.items-start' }, scope: '[data-hero] > div', otherwise: 'center' } },
  },
  pulse: { show: ['hero_style', 'hero_action', 'featured_episodes_slider', 'header_action', 'color_scheme', 'ui_font_family'] },
  array: { show: ['header_last_nav_item_styled', 'hero_background', 'post_feed', 'post_feed_layout', 'tags_layout', 'tag_card_background', 'hero_subscribe', 'show_post_card_images', 'header_primary_navigation', 'ui_font_family'] },
  flair: {
    show: ['hero_background_style', 'post_card_style', 'post_feed_layout', 'featured_tags_layout', 'hero_action', 'post_card_access', 'header_action', 'color_scheme'],
    read: { post_card_style: { match: { bordered: '[data-post-card].border', shadowed: '[data-post-card].shadow-theme' }, scope: '[data-post-card]', otherwise: 'minimal' } },
  },
  bokeh: {
    show: ['grain_background', 'post_card_image_aspect_ratio', 'post_feed_style', 'post_card_content', 'post_card_show_tags', 'featured_tags_style', 'featured_posts_section', 'hero_image_format', 'header_navigation', 'color_scheme'],
    read: { grain_background: { has: '[class*="before:bg-grain"]' } },
  },
  saaga: {
    show: ['post_card_image_aspect_ratio', 'hero_style', 'featured_stories', 'post_feed_style', 'post_feed_toggle', 'color_scheme', 'ui_font_family'],
    read: { post_card_image_aspect_ratio: { match: { hidden: '[data-images="hidden"]' }, then: { attr: 'data-aspect-ratio' } } },
  },
  curie: {
    show: ['styled_header_nav_items', 'post_card_image_aspect_ratio', 'post_feed_style', 'hero_image_style', 'color_scheme', 'ui_font_family'],
    read: { styled_header_nav_items: { attr: 'data-nav-items', values: { 'last-two': 'Last two items', 'last-one': 'Last item', none: 'None' } } },
  },
  maali: { show: ['enable_drop_caps', 'hero_layout', 'topic_section_layout', 'show_post_card_excerpts', 'post_card_tags_limit', 'post_card_comment_count', 'color_scheme', 'ui_font_family'] },
  tuuli: { show: ['portrait_shape', 'portrait_size', 'start_here', 'post_list_images', 'show_search', 'color_scheme', 'ui_font_family'] },
  fumio: { show: ['background_pattern', 'project_card_color', 'hero_image_style', 'hero_cta', 'project_feed_layout', 'header_position', 'color_scheme', 'ui_font_family'] },
  joben: { show: ['show_comment_count', 'color_scheme', 'ui_font_family'] },
  yoffa: {
    show: ['hero_cover_image_aspect_ratio', 'header_subscribe_button'],
    read: {
      hero_cover_image_aspect_ratio: {
        match: Object.fromEntries(['hidden', '1/1', '16/9', '4/3', '3/4'].map((option) => [option,
          option === 'hidden' ? 'figure[class*="max-w-[400px]"].hidden' : `figure[class*="max-w-[400px]"][class*="aspect-[${option}]"]`])),
      },
    },
  },
  dashi: { show: ['post_feed_style', 'color_scheme', 'ui_font_family'], read: { secondary_color: { css: '--color-secondary' } } },
  voice: { show: ['featured_posts_slider'] },
  auden: { show: ['homepage_featured_on_top', 'color_scheme', 'ui_font_family'] },
  nikko: { show: ['hero_style', 'hero_form', 'sidebar_position', 'header_position', 'color_scheme', 'ui_font_family'] },
  rinne: { show: ['hero_image_style', 'resources_filter_position', 'resources_feed_layout', 'resources_card_image', 'header_position', 'color_scheme', 'ui_font_family'] },
  lumen: { show: ['hero_cover_image_style', 'hero_action', 'job_feed_layout', 'header_action', 'header_search', 'color_scheme', 'ui_font_family'] },
  thred: { show: ['hero_action', 'hero_image_position', 'content_feed_layout', 'post_feed_style', 'color_scheme', 'left_sidebar', 'right_sidebar'] },
}

// Labels and readers for settings several themes share.
const labels = { ui_font_family: 'UI font', hero_cta: 'Hero call to action', post_card_access: 'Access labels on cards' }
const shared = { read: { ui_font_family: { css: '--font-ui', scale: '--font-' } } }

const included = (key, setting, extra) =>
  !(extra.hide || []).includes(key) && (setting.type === 'color' || (extra.show || []).includes(key))

const humanize = (value) => {
  const text = String(value).replace(/[_-]+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// The page decides which groups apply, as in Ghost Admin: homepage settings on the home page (/ only: the demo's
// other home pages, /home-2/ and on, fix their layout and get neither group), post settings on posts and pages.
export function pageGroup(body = document.body, path = window.location.pathname) {
  if (/^\/home-[\w-]+\/?$/.test(path)) return null
  if (body.classList.contains('home-template') && path === '/') return 'homepage'
  if (body.classList.contains('post-template') || body.classList.contains('page-template')) return 'post'
  return null
}

const headings = { homepage: 'Homepage', post: 'Posts' }

// The panel's controls: settings for every page first, then the group's own under its heading. A setting's starting
// value is the demo's, as `npm run demo` recorded it; otherwise read from the page; otherwise the theme's default.
export function controlsFor(themeId, group) {
  const extra = overrides[themeId] || {}
  const list = Object.entries(settings[themeId] || {})
    .filter(([key, setting]) => included(key, setting, extra))
    .filter(([, setting]) => !setting.group || setting.group === group)
    .sort(([, a], [, b]) => Number(Boolean(a.group)) - Number(Boolean(b.group)))
    .map(([key, setting], index, all) => ({
      key,
      type: setting.type,
      label: extra.labels?.[key] || labels[key] || humanize(key),
      heading: setting.group && all[index - 1]?.[1].group !== setting.group ? headings[setting.group] : '',
      demo: demo[themeId]?.[key],
      default: setting.default,
      read: extra.read?.[key] || setting.read || shared.read[key],
      options: setting.type === 'boolean'
        ? [{ value: 'true', label: 'On' }, { value: 'false', label: 'Off' }]
        : (setting.options || []).map((value) => ({ value, label: humanize(value) })),
    }))
  return { settings: list, covers: extra.covers || [] }
}
