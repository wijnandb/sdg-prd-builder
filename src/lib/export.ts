import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  PageBreak,
  TableOfContents,
} from 'docx';
import { saveAs } from 'file-saver';
import { SECTIONS, SDG_DATA } from './sections';
import type { SectionState } from './store';

const HEADING_COLOR = '1B5E8C';
const FONT = 'Arial';

function createHeading(text: string, level: typeof HeadingLevel[keyof typeof HeadingLevel] = HeadingLevel.HEADING_1): Paragraph {
  return new Paragraph({
    heading: level,
    spacing: { before: 300, after: 200 },
    children: [
      new TextRun({
        text,
        font: FONT,
        color: HEADING_COLOR,
        bold: true,
        size: level === HeadingLevel.HEADING_1 ? 32 : level === HeadingLevel.HEADING_2 ? 26 : 22,
      }),
    ],
  });
}

function createBodyText(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 120 },
    children: [
      new TextRun({
        text: text || '[Not completed]',
        font: FONT,
        size: 22,
      }),
    ],
  });
}

function createLabeledField(label: string, value: string): Paragraph[] {
  return [
    new Paragraph({
      spacing: { before: 120, after: 40 },
      children: [
        new TextRun({
          text: label,
          font: FONT,
          bold: true,
          size: 22,
          color: HEADING_COLOR,
        }),
      ],
    }),
    createBodyText(value),
  ];
}

function createTable(headers: string[], rows: string[][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: headers.map(
          (h) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: h, bold: true, font: FONT, size: 20, color: 'FFFFFF' }),
                  ],
                }),
              ],
              shading: { fill: HEADING_COLOR },
            })
        ),
      }),
      ...rows.map(
        (row) =>
          new TableRow({
            children: row.map(
              (cell) =>
                new TableCell({
                  borders: {
                    top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
                    bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
                    left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
                    right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
                  },
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: cell || '—', font: FONT, size: 20 })],
                    }),
                  ],
                })
            ),
          })
      ),
    ],
  });
}

export async function exportPRD(
  sections: Record<string, SectionState>,
  selectedSDGs: number[]
) {
  const sdgNames = selectedSDGs
    .map((n) => SDG_DATA.find((s) => s.number === n))
    .filter(Boolean)
    .map((s) => `SDG ${s!.number}: ${s!.name}`)
    .join(', ');

  const docChildren: (Paragraph | Table | TableOfContents)[] = [];

  // Cover page
  docChildren.push(
    new Paragraph({ spacing: { before: 2000 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: 'SDG Business Plan',
          font: FONT,
          bold: true,
          size: 52,
          color: HEADING_COLOR,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: 'Product Requirements Document',
          font: FONT,
          size: 28,
          color: '666666',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          font: FONT,
          size: 24,
          color: '666666',
        }),
      ],
    })
  );

  if (sdgNames) {
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: `Aligned with: ${sdgNames}`,
            font: FONT,
            size: 22,
            italics: true,
            color: HEADING_COLOR,
          }),
        ],
      })
    );
  }

  docChildren.push(
    new Paragraph({
      children: [new PageBreak()],
    })
  );

  // Table of Contents
  docChildren.push(
    createHeading('Table of Contents'),
    new TableOfContents('Table of Contents', {
      hyperlink: true,
      headingStyleRange: '1-3',
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Section content
  for (const sectionDef of SECTIONS) {
    const sectionState = sections[sectionDef.id];
    const inputs = sectionState?.inputs || {};

    docChildren.push(
      createHeading(`${sectionDef.number}. ${sectionDef.title}`)
    );

    for (const field of sectionDef.fields) {
      if (field.type === 'sdg-picker') continue; // SDGs shown on cover

      if (field.type === 'repeating' && field.fields) {
        docChildren.push(
          createHeading(field.label, HeadingLevel.HEADING_2)
        );
        const items = inputs[field.key] as Record<string, string>[] | undefined;
        if (items && items.length > 0) {
          const headers = field.fields.map((f) => f.label);
          const rows = items.map((item) =>
            field.fields!.map((f) => String(item[f.key] || ''))
          );
          docChildren.push(createTable(headers, rows));
        } else {
          docChildren.push(createBodyText('[Not completed]'));
        }
      } else if (field.type === 'grid' && field.columns && field.rows) {
        docChildren.push(
          createHeading(field.label, HeadingLevel.HEADING_2)
        );
        const gridData = inputs[field.key] as Record<string, string> | undefined;
        const headers = ['', ...field.columns];
        const rows = field.rows.map((row) => [
          row,
          ...field.columns!.map((col) => gridData?.[`${row}-${col}`] || ''),
        ]);
        docChildren.push(createTable(headers, rows));
      } else {
        const value = inputs[field.key] as string | undefined;
        docChildren.push(...createLabeledField(field.label, value || ''));
      }
    }

    docChildren.push(new Paragraph({ spacing: { after: 200 } }));
  }

  // Appendix
  docChildren.push(
    new Paragraph({ children: [new PageBreak()] }),
    createHeading('Appendix'),
    createBodyText('References and supporting documentation to be added.')
  );

  const doc = new Document({
    features: {
      updateFields: true,
    },
    styles: {
      default: {
        heading1: {
          run: { font: FONT, color: HEADING_COLOR, bold: true, size: 32 },
        },
        heading2: {
          run: { font: FONT, color: HEADING_COLOR, bold: true, size: 26 },
        },
      },
    },
    sections: [
      {
        children: docChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, 'SDG_Business_Plan_PRD.docx');
}
