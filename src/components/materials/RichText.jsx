// عرض النص المنسّق بدون HTML: **bold** و *italic* و __underline__ بتتحوّل لعناصر React.
// مش بنستخدم dangerouslySetInnerHTML أبداً، فأي نص مكتوب يتعرض كنص عادي ومفيش خطر XSS.
// السطور اللي بتبدأ بـ "- " بتتعرض كقائمة نقط (زي محتوى Special Needs والمواد النصية).
const TOKEN = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g;

const inline = (line) => line.split(TOKEN).map((part, i) => {
  if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
  if (/^__[^_]+__$/.test(part)) return <u key={i}>{part.slice(2, -2)}</u>;
  if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
  return part;
});

export default function RichText({ text }) {
  const blocks = [];
  let list = null;   // القائمة الحالية: السطور المتتالية اللي بتبدأ بشرطة بتتجمع في <ul> واحدة

  String(text ?? '').split('\n').forEach((line, i) => {
    // السطور الفاضية مش بتتعرض كـ <p> فاضي (كانت بتعمل فراغ كبير تحت المحتوى)
    if (!line.trim()) { list = null; return; }
    const bullet = line.match(/^\s*[-•]\s+(.*)$/);
    if (bullet) {
      if (!list) { list = []; blocks.push({ key: `ul-${i}`, list }); }
      list.push(bullet[1]);
    } else {
      list = null;
      blocks.push({ key: `p-${i}`, line });
    }
  });

  return blocks.map((b) => (b.list
    ? <ul key={b.key}>{b.list.map((item, i) => <li key={i} dir="auto">{inline(item)}</li>)}</ul>
    : <p key={b.key} dir="auto">{inline(b.line)}</p>));
}
