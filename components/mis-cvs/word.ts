import { gzipSync } from "node:zlib";
import { joinFields, resumeSections, type Resume } from "./resume";

// Un DOCX es un ZIP. Estas tres partes son suficientes para un documento de texto.
function packageParts(parts: Record<string, string>): Buffer {
  const files: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [path, contents] of Object.entries(parts)) {
    const name = Buffer.from(path);
    const data = Buffer.from(contents);
    // El tráiler de gzip incluye el CRC-32 que también usa ZIP.
    const gzip = gzipSync(data);
    const crc = gzip.readUInt32LE(gzip.length - 8);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(33, 12); // 1980-01-01, fecha mínima de ZIP.
    header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(data.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(name.length, 26);
    files.push(header, name, data);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(20, 4);
    header.copy(entry, 6, 4, 30);
    entry.writeUInt32LE(offset, 42);
    directory.push(entry, name);
    offset += header.length + name.length + data.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(Object.keys(parts).length, 8);
  end.writeUInt16LE(Object.keys(parts).length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...files, central, end]);
}

function paragraph(text: string, bold = false) {
  const safe = Array.from(text).filter(c => {
    const n = c.codePointAt(0)!;
    return n === 9 || n === 10 || n === 13 || (n >= 32 && n < 0xd800) ||
      (n >= 0xe000 && n <= 0xfffd) || n >= 0x10000;
  }).join("").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return safe.split(/\r?\n/).map(line => `<w:p><w:r>${bold ? "<w:rPr><w:b/></w:rPr>" : ""}<w:t xml:space="preserve">${line}</w:t></w:r></w:p>`).join("");
}

export function resumeDocx(cv: Resume) {
  const { datos, vacante } = cv.contenido;
  const body = [paragraph(datos.nombre || "Mi CV", true), paragraph(joinFields(datos.ubicacion, datos.correo))];
  if (vacante) body.push(paragraph(joinFields(vacante.titulo, vacante.empresa)));
  if (cv.estado === "borrador") body.push(paragraph("BORRADOR"));
  for (const section of resumeSections(cv)) {
    if (!section.items.length) continue;
    body.push(paragraph(section.title, true));
    for (const item of section.items) {
      body.push(paragraph(item.text));
      if (item.detail) body.push(paragraph(item.detail));
    }
  }
  const ns = "http://schemas.openxmlformats.org";
  return packageParts({
    "[Content_Types].xml": `<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
    "_rels/.rels": `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `<w:document xmlns:w="${ns}/wordprocessingml/2006/main"><w:body>${body.join("")}<w:sectPr/></w:body></w:document>`,
  });
}
