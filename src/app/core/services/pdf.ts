import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  exportarTabla(titulo: string, columnas: string[], filas: any[][]): void {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('ConnectWork', 14, 15);
    doc.setFontSize(13);
    doc.text(titulo, 14, 25);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleDateString()}`, 14, 32);

    autoTable(doc, {
      head: [columnas],
      body: filas,
      startY: 38,
      theme: 'grid',
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [245, 245, 255]
      }
    });

    doc.save(`${titulo.toLowerCase().replace(/ /g, '_')}.pdf`);
  }
}