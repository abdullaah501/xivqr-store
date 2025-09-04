export default function SectionBox({children, className = ""}) {
  return (
    <div className={className + " max-w-2xl mx-auto pb-9"}>
      {children}
    </div>
  );
}