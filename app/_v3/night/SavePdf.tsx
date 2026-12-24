'use client'
// The browser's own "Save as PDF", so the file always carries today's figures (night.css has the print
// rules). Pictures further down load as you scroll, so fetch them all before printing.
async function save() {
  const imgs = [...document.querySelectorAll<HTMLImageElement>('.ng img')]
  imgs.forEach(i => { i.loading = 'eager' })
  const slow = new Promise(r => setTimeout(r, 6000))
  await Promise.race([Promise.allSettled(imgs.map(i => i.decode())), slow])
  window.print()
}

export default function SavePdf() {
  return <button type="button" className="ng-link" data-t="pdf" onClick={save}>Save as PDF</button>
}
