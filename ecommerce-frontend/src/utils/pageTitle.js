import { CONFIG } from '../constants/config';

/**
 * Sets the document title.
 * If a title is provided, it formats as "Title | App Name".
 * Otherwise, it falls back to the default configured page title.
 * 
 * @param {string} [title] - The specific page title
 */
export const setPageTitle = (title) => {
  if (title) {
    document.title = `${title} | ${CONFIG.APP_NAME}`;
  } else {
    document.title = CONFIG.DEFAULT_PAGE_TITLE;
  }
};
