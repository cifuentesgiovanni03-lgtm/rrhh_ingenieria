import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export const exportarExcel = (datos, nombreArchivo = 'reporte') => {
  if (!datos || datos.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(datos);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');

  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });

  const data = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
  });

  saveAs(data, `${nombreArchivo}.xlsx`);
};