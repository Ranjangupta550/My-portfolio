/* Turns the link you get from Google Drive's "Share" button into one that shows the file and
   one that downloads it. The id in it belongs to the file, not to its contents: upload a new
   version of the same file (right-click, Manage versions) and both give out the new one. Any
   other link, or a file in public/ such as /resume.pdf, is used as it is. */
const idOf = (link) => {
  const m = /drive\.google\.com|docs\.google\.com/.test(link) && link.match(/\/d\/([\w-]{10,})|[?&]id=([\w-]{10,})/)
  return m ? m[1] ?? m[2] : null
}
const either = (link, drive) => {
  if (!link) return null
  const id = idOf(link)
  return id ? drive(id) : link
}
export const resumeDownload = (link) => either(link, (id) => `https://drive.google.com/uc?export=download&id=${id}`)
export const resumeView = (link) => either(link, (id) => `https://drive.google.com/file/d/${id}/preview`)
