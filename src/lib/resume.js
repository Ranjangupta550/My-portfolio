/* Turns the link you get from Google Drive's "Share" button into one that downloads the file.
   The id in it belongs to the file, not to its contents: upload a new version of the same
   file (right-click, Manage versions) and this link gives out the new one. Any other link,
   or a file in public/ such as /resume.pdf, is used as it is. */
export const resumeLink = (link) => {
  if (!link) return null
  const id = /drive\.google\.com|docs\.google\.com/.test(link) && link.match(/\/d\/([\w-]{10,})|[?&]id=([\w-]{10,})/)
  return id ? `https://drive.google.com/uc?export=download&id=${id[1] ?? id[2]}` : link
}
