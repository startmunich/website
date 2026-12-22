/**
 * `/members` and `/members/[batch]` share this segment, and both are dynamic. Without a loading
 * boundary of its own, the prefetch for `/members` made from a batch page carries no loading
 * state below the shared segment, and the client navigation back to `/members` never commits
 * (Next 15.5: the URL and the page stay on the batch). The boundary here gives that navigation
 * something to show at once while the members platform answers.
 */
export { default } from '../loading';
