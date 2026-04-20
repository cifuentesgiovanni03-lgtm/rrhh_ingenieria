import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportarPDFPlanillas = (datos) => {
  if (!datos || datos.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('Reporte de Planillas', 14, 15);

  autoTable(doc, {
    startY: 22,
    head: [[
      'ID',
      'Fecha',
      'Tipo',
      'Colaborador',
      'Devengado',
      'Bonificación',
      'IGSS',
      'ISR',
      'Neto'
    ]],
    body: datos.map((p) => [
      p.id_planilla,
      p.fecha_pago?.slice(0, 10) || '',
      p.tipo_nomina,
      p.nombre,
      `Q ${Number(p.salario_devengado || 0).toFixed(2)}`,
      `Q ${Number(p.bonificacion_incentivo || 0).toFixed(2)}`,
      `Q ${Number(p.descuento_igss || 0).toFixed(2)}`,
      `Q ${Number(p.descuento_isr || 0).toFixed(2)}`,
      `Q ${Number(p.salario_neto || 0).toFixed(2)}`
    ]),
    styles: {
      fontSize: 9
    },
    headStyles: {
      fillColor: [52, 58, 64]
    }
  });

  doc.save('planillas.pdf');
};