import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const NOMBRE_EMPRESA = 'RRHH Ingeniería';
const COLOR_PRIMARIO = '19456C';
const COLOR_FONDO_ENCABEZADO = '193F78';

const formatearFechaHora = () => {
  const ahora = new Date();
  return ahora.toLocaleString('es-GT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const exportarExcel = (datos, nombreArchivo = 'reporte', titulo = '') => {
  if (!datos || datos.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  const wb = XLSX.utils.book_new();
  const hoja = 'Reporte';

  const headers = Object.keys(datos[0]);
  const headerRow = headers.map((h) =>
    h
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );

  const dataRows = datos.map((row) => headers.map((h) => row[h] ?? ''));

  const tituloReporte = titulo || nombreArchivo.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  const hojaData = [
    [NOMBRE_EMPRESA],
    [tituloReporte],
    [`Generado: ${formatearFechaHora()}`],
    [],
    headerRow,
    ...dataRows
  ];

  const ws = XLSX.utils.aoa_to_sheet(hojaData);

  const colWidths = headers.map(() => ({ wch: 18 }));
  ws['!cols'] = colWidths;

  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');

  for (let C = range.s.c; C <= range.e.c; C++) {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: C });
    if (!ws[cellRef]) ws[cellRef] = { t: 's', v: '' };
    ws[cellRef].s = {
      font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: COLOR_PRIMARIO } }
    };
  }

  for (let C = range.s.c; C <= range.e.c; C++) {
    const cellRef = XLSX.utils.encode_cell({ r: 1, c: C });
    if (!ws[cellRef]) ws[cellRef] = { t: 's', v: '' };
    ws[cellRef].s = {
      font: { name: 'Calibri', sz: 12, bold: true, color: { rgb: '333333' } }
    };
  }

  for (let C = range.s.c; C <= range.e.c; C++) {
    const cellRef = XLSX.utils.encode_cell({ r: 2, c: C });
    if (!ws[cellRef]) ws[cellRef] = { t: 's', v: '' };
    ws[cellRef].s = {
      font: { name: 'Calibri', sz: 9, italic: true, color: { rgb: '888888' } }
    };
  }

  const headerStart = 4;
  for (let C = range.s.c; C <= range.e.c; C++) {
    const cellRef = XLSX.utils.encode_cell({ r: headerStart, c: C });
    if (ws[cellRef]) {
      ws[cellRef].s = {
        font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: COLOR_FONDO_ENCABEZADO } },
        alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
        border: {
          top: { style: 'thin', color: { rgb: '193F78' } },
          bottom: { style: 'thin', color: { rgb: '193F78' } },
          left: { style: 'thin', color: { rgb: '193F78' } },
          right: { style: 'thin', color: { rgb: '193F78' } }
        }
      };
    }
  }

  for (let R = headerStart + 1; R <= range.e.r; R++) {
    const filaColor = (R - headerStart) % 2 === 0 ? 'F5F7FA' : 'FFFFFF';

    for (let C = range.s.c; C <= range.e.c; C++) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      if (ws[cellRef]) {
        ws[cellRef].s = {
          font: { name: 'Calibri', sz: 10, color: { rgb: '333333' } },
          fill: { fgColor: { rgb: filaColor } },
          alignment: { vertical: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: 'D0D0D0' } },
            bottom: { style: 'thin', color: { rgb: 'D0D0D0' } },
            left: { style: 'thin', color: { rgb: 'D0D0D0' } },
            right: { style: 'thin', color: { rgb: 'D0D0D0' } }
          }
        };
      }
    }
  }

  ws['!pageSetup'] = { orientation: 'landscape', fitToPage: true };

  XLSX.utils.book_append_sheet(wb, ws, hoja);

  const excelBuffer = XLSX.write(wb, {
    bookType: 'xlsx',
    type: 'array'
  });

  const data = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
  });

  saveAs(data, `${nombreArchivo}.xlsx`);
};
