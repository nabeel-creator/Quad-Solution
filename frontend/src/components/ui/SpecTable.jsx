import React from 'react';

export default function SpecTable({ columns, data, onRowClick, className = '' }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th 
                key={i} 
                className="bg-surface-3 text-ink3 font-medium text-[10px] uppercase tracking-[0.07em] px-4 py-3 text-left border-b-[0.5px] border-border2"
                style={col.width ? { width: col.width } : {}}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              className={`group border-b-[0.5px] border-border2 last:border-b-0 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-surface-2' : ''}`}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((col, colIndex) => {
                const value = typeof col.accessor === 'function' 
                  ? col.accessor(row) 
                  : row[col.accessor];

                return (
                  <td 
                    key={colIndex} 
                    className={`px-4 py-3 align-middle ${col.isBold ? 'font-medium text-ink' : 'text-ink2'} ${col.isMono ? 'font-mono' : ''}`}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
