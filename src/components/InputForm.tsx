import { SECTIONS } from '../lib/sections';
import type { FieldDef } from '../lib/sections';
import { useStore } from '../lib/store';
import { SDGPicker } from './SDGPicker';

function RepeatingField({ field, sectionId }: { field: FieldDef; sectionId: string }) {
  const inputs = useStore((s) => s.sections[sectionId]?.inputs || {});
  const updateInput = useStore((s) => s.updateInput);

  const items = (inputs[field.key] as Record<string, string>[]) || [];

  const addItem = () => {
    const newItem: Record<string, string> = {};
    field.fields?.forEach((f) => (newItem[f.key] = ''));
    updateInput(sectionId, field.key, [...items, newItem]);
  };

  const updateItem = (index: number, subKey: string, value: string) => {
    const updated = items.map((item, i) =>
      i === index ? { ...item, [subKey]: value } : item
    );
    updateInput(sectionId, field.key, updated);
  };

  const removeItem = (index: number) => {
    updateInput(sectionId, field.key, items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-4 bg-white/50 relative">
          <button
            onClick={() => removeItem(i)}
            className="absolute top-2 right-2 text-gray-400 hover:text-warning text-lg leading-none"
            aria-label="Remove entry"
          >
            ×
          </button>
          <div className="text-xs font-medium text-text-light mb-2 uppercase tracking-wide">
            Entry {i + 1}
          </div>
          <div className="space-y-2">
            {field.fields?.map((subField) => (
              <div key={subField.key}>
                <label className="block text-sm font-medium text-text mb-1">
                  {subField.label}
                </label>
                {subField.type === 'textarea' ? (
                  <textarea
                    value={item[subField.key] || ''}
                    onChange={(e) => updateItem(i, subField.key, e.target.value)}
                    placeholder={subField.placeholder}
                    className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-y min-h-[60px]"
                    rows={2}
                  />
                ) : (
                  <input
                    type="text"
                    value={item[subField.key] || ''}
                    onChange={(e) => updateItem(i, subField.key, e.target.value)}
                    placeholder={subField.placeholder}
                    className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        onClick={addItem}
        className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-accent border border-accent rounded-lg hover:bg-accent hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Entry
      </button>
    </div>
  );
}

function GridField({ field, sectionId }: { field: FieldDef; sectionId: string }) {
  const inputs = useStore((s) => s.sections[sectionId]?.inputs || {});
  const updateInput = useStore((s) => s.updateInput);

  const gridData = (inputs[field.key] as Record<string, string>) || {};

  const updateCell = (row: string, col: string, value: string) => {
    updateInput(sectionId, field.key, { ...gridData, [`${row}-${col}`]: value });
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>
            <th className="text-left p-2 bg-primary/10 text-primary font-medium rounded-tl-md"></th>
            {field.columns?.map((col) => (
              <th key={col} className="text-left p-2 bg-primary/10 text-primary font-medium">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {field.rows?.map((row) => (
            <tr key={row} className="border-b border-gray-100">
              <td className="p-2 font-medium text-text">{row}</td>
              {field.columns?.map((col) => (
                <td key={col} className="p-1">
                  <input
                    type="text"
                    value={gridData[`${row}-${col}`] || ''}
                    onChange={(e) => updateCell(row, col, e.target.value)}
                    className="w-full rounded border border-gray-200 px-2 py-1 text-sm bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                    placeholder="—"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InputForm({ sectionIndex }: { sectionIndex: number }) {
  const section = SECTIONS[sectionIndex];
  const inputs = useStore((s) => s.sections[section.id]?.inputs || {});
  const updateInput = useStore((s) => s.updateInput);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-primary font-heading">{section.title}</h2>
        <p className="text-sm text-text-light mt-1">{section.purpose}</p>
      </div>

      {section.fields.map((field) => (
        <div key={field.key}>
          <label className="block text-sm font-semibold text-text mb-2">
            {field.label}
          </label>
          {field.hint && (
            <p className="text-xs text-text-light mb-2 italic">{field.hint}</p>
          )}

          {field.type === 'sdg-picker' && <SDGPicker />}

          {field.type === 'textarea' && (
            <textarea
              value={(inputs[field.key] as string) || ''}
              onChange={(e) => updateInput(section.id, field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-y min-h-[100px] leading-relaxed"
              rows={4}
            />
          )}

          {field.type === 'text' && (
            <input
              type="text"
              value={(inputs[field.key] as string) || ''}
              onChange={(e) => updateInput(section.id, field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none"
            />
          )}

          {field.type === 'repeating' && (
            <RepeatingField field={field} sectionId={section.id} />
          )}

          {field.type === 'grid' && (
            <GridField field={field} sectionId={section.id} />
          )}
        </div>
      ))}
    </div>
  );
}
