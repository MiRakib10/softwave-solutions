import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

export function SafeMarkdown({ content, className = "" }: { content: string; className?: string }) {
  if (!content) return null;
  return (
    <div
      className={`space-y-4 leading-relaxed text-slate-700 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#040e26] [&_h3]:mt-4 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#040e26] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-[#040e26] ${className}`}
    >
      <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{content}</ReactMarkdown>
    </div>
  );
}
