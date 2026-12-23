import { createCn } from "cn/config"

/**
 * START Munich UI's type scale (`text-heading-32`, `text-copy-14`,
 * `text-label-13-mono`, …) are font sizes. Without this, class merging would
 * read them as text colours and drop them next to `text-muted-foreground`.
 */
const isTypeRole = (value: string) =>
  /^(?:heading|display|copy|label|button)-\d+(?:-mono)?$/.test(value)

export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: [isTypeRole] }] } },
})
