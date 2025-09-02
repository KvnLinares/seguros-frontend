import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import axios from "axios";
import logo from "../assets/logo.png";

const API_URL = process.env.REACT_APP_API_URL;

// 🔹 Extender el tipo jsPDF para soportar lastAutoTable
declare module "jspdf" {
  interface jsPDF {
    lastAutoTable?: {
      finalY: number;
    };
  }
}

export interface OperacionPayload {
  id?: number;
  nro_poliza?: string;
  nombre_completo?: string;
  producto?: string;
  estado?: number;
  fecha_creacion?: string;
  primernombre?: string;
  segundonombre?: string;
  primerapellido?: string;
  segundoapellido?: string;
}

// Ahora la función recibe el ID de la operación
export const generarCertificado = async (operacion: OperacionPayload) => {
  try {
    // 🔹 Llamada a la API para obtener datos de la operación
    const { data } = await axios.get<OperacionPayload>(`${API_URL}/operaciones/${operacion.id}`);
    const op = data;

    const doc = new jsPDF();

    // ========================
    // HEADER
    // ========================
    doc.addImage(logo, "PNG", 14, 10, 40, 20);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("CERTIFICADO DE SEGURO", 105, 25, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(
      "La presente certifica que el asegurado cuenta con cobertura vigente según los siguientes detalles:",
      14,
      40
    );

    // ========================
    // TABLA DE INFORMACIÓN
    // ========================
    autoTable(doc, {
      startY: 50,
      head: [["Campo", "Detalle"]],
      body: [
        ["Número de Póliza", op.nro_poliza || "-"],
        ["Asegurado", op.primernombre + " " + (op.segundonombre ?? "") + " " + (op.primerapellido ?? "") + " " + (op.segundoapellido ?? "") || "-"],
        ["Producto", op.producto || "-"],
        ["Estado", op.estado === 1 ? "Generado" : "Vigente"],
        ["Fecha de Emisión", op.fecha_creacion ? new Date(op.fecha_creacion).toLocaleDateString() : new Date().toLocaleDateString()],
      ],
      theme: "grid",
      headStyles: {
        fillColor: [0, 97, 146],
        textColor: [255, 255, 255],
        halign: "center",
      },
      bodyStyles: {
        halign: "left",
      },
    });

    // ========================
    // TEXTO LEGAL
    // ========================
    const finalY = doc.lastAutoTable?.finalY || 120;

    doc.setFontSize(10);
    doc.setFont("times", "italic");
    doc.text(
      "Este certificado es emitido por la compañía aseguradora con fines exclusivamente informativos.\n" +
        "No reemplaza la póliza ni constituye prueba de pago. La validez del seguro está sujeta a las condiciones del contrato.",
      14,
      finalY + 15
    );

    // ========================
    // FIRMA
    // ========================
    doc.setFont("helvetica", "bold");
    doc.text("______________________________", 105, finalY + 50, { align: "center" });
    doc.setFontSize(11);
    doc.text("Firma Autorizada", 105, finalY + 57, { align: "center" });

    // ========================
    // FOOTER
    // ========================
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Compañía de Seguros - Dirección: Calle Falsa 123, Ciudad", 105, 285, {
      align: "center",
    });

    // ========================
    // GUARDAR
    // ========================
    doc.save(`Certificado_${op.nro_poliza || "sin_numero"}.pdf`);
  } catch (error) {
    console.error("Error generando el certificado:", error);
    alert("No se pudo generar el certificado. Intente nuevamente.");
  }
};
