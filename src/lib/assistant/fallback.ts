export function buildLocalAssistantReply(question: string): string {
  const normalized = question.toLowerCase();

  const mentionsReminders = /recordatorio|examen|entrega|deadline|fecha|agenda|notificar/.test(normalized);
  const mentionsGrades = /nota|grade|ponder|aprobar|evaluacion|curva/.test(normalized);
  const mentionsNotion = /notion/.test(normalized);
  const mentionsOnedrive = /onedrive|one drive|microsoft|archivo|documento/.test(normalized);
  const mentionsTools = /herramienta|tool|subnet|mascara|mac|eui|verdad|base|binario|octal|hexadec/i.test(normalized);

  if (mentionsTools) {
    return "En Herramientas tienes la Calculadora de Subnetting IPv4, el Conversor MAC → IPv6 EUI-64 y las Tablas de Verdad con Conversor de Bases. Estas herramientas se ejecutan 100% en tu navegador, así que no gastan recursos del servidor. Pruébala desde el módulo /tools.";
  }

  if (mentionsNotion) {
    return "Para vincular Notion: ve a /resources y usa la conexión con Notion, o pega manualmente la URL de la página. Tus notas viven en Notion; SysHub solo guarda metadatos y enlaces. Con OAuth puedes conectar tu cuenta para listar páginas.";
  }

  if (mentionsOnedrive) {
    return "Para vincular OneDrive: en /resources usa la conexión OAuth con Microsoft (Files.Read.All, offline_access, User.Read) o pega manualmente un enlace de archivo/carpeta. Los documentos pesados no se suben a SysHub.";
  }

  if (mentionsReminders) {
    return "En /reminders puedes ver la agenda de entregas y exámenes, filtrar por estado/materia y activar las notificaciones del navegador. Recuerda pedir permiso de Notification API cuando quieras recibir avisos.";
  }

  if (mentionsGrades) {
    return "En /courses y /courses/[courseId] ves la tabla de evaluaciones con el cálculo en vivo de nota ponderada, porcentaje evaluado y cuánto necesitas en el porcentaje restante para llegar a la nota de aprobación.";
  }

  if (/hola|buenas|hey|saludos/i.test(normalized)) {
    return "¡Hola! Soy el Asistente Guía de EMI-SysHub. Puedo ayudarte con notas, evaluaciones, recordatorios, recursos vinculados y herramientas. ¿Qué tema te gustaría explorar?";
  }

  return "Puedo ayudarte con el dashboard, materias, evaluaciones con nota ponderada, recordatorios, recursos vinculados y herramientas de Ingeniería de Sistemas. Si quieres una respuesta con IA, configura tu API key gratuita en /settings o deja configurada la del servidor (AI_BASE_URL / AI_API_KEY).";
}
