// عرض النص المنسّق بدون HTML: **bold** و *italic* و __underline__ بتتحوّل لعناصر React.
// مش بنستخدم dangerouslySetInnerHTML أبداً، فأي نص مكتوب يتعرض كنص عادي ومفيش خطر XSS.
const TOKEN = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g;

export default function RichText({ text }) {
  return text.split('\n').map((line, li) => (
    <p key={li}>
      {line.split(TOKEN).map((part, i) => {
        if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^__[^_]+__$/.test(part)) return <u key={i}>{part.slice(2, -2)}</u>;
        if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
        return part;
      })}
    </p>
  ));
}
