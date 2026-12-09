import { joinFields, resumeSections, type Resume } from "./resume";

const badge = "inline-flex rounded-full bg-[#eeedfc] px-2.5 py-1 text-xs font-bold text-[#3730a3]";

export default function ResumeCard({ cv }: { cv: Resume }) {
  const { datos } = cv.contenido;
  const sections = resumeSections(cv).filter(s => s.items.length);
  return (
    <article aria-labelledby="candidate-name" className="min-w-0 rounded-[14px] border border-[#e2e1f1] bg-white p-5 [overflow-wrap:anywhere] min-[901px]:col-start-1 min-[901px]:row-start-1 min-[901px]:row-span-2 min-[901px]:p-6">
      <header className="mb-4 border-b border-[#e2e1f1] pb-4">
        <h2 id="candidate-name" className="text-[23px] leading-tight font-bold">{datos.nombre || "Mi CV"}</h2>
        <p className="mt-2 text-sm text-[#535373]">{joinFields(datos.ubicacion, datos.correo)}</p>
      </header>
      {sections.map(section => (
        <section key={section.title} className="mt-3">
          <h3 className="mb-2 text-base font-bold uppercase text-[#3930aa]">{section.title}</h3>
          <ul className={section.chips ? "flex flex-wrap gap-2" : "grid gap-2"}>
            {section.items.map((item, i) => (
              <li key={i} className={section.chips ? badge : item.relevant ? "rounded-lg bg-[#fff5c5] p-2.5" : "text-sm"}>
                <p className="whitespace-pre-line">{item.text}</p>
                {item.detail && <p className="my-1 whitespace-pre-line text-sm text-[#535373]">{item.detail}</p>}
                {item.relevant && <span className={badge}>Relevante para la vacante</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!sections.length && <p className="text-sm text-[#535373]">Completa tu perfil para incluir tu formación y experiencia.</p>}
    </article>
  );
}
