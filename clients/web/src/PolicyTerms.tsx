import React from "react";

type Props = { onClose: () => void };

export default function PolicyTerms({ onClose }: Props) {
  return (
    <div className="yd-guide-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="yd-guide-dialog yd-policy-dialog" role="dialog" aria-modal="true" aria-labelledby="yd-policy-title">
        <div className="yd-guide-heading">
          <div><p className="eyebrow">YOM DENTAL · INFORMACIÓN LEGAL</p><h2 id="yd-policy-title">Políticas y términos de uso</h2><p>Versión de prueba · Actualizado el 31 de diciembre de 2026</p></div>
          <button type="button" className="secondary" onClick={onClose} aria-label="Cerrar políticas y términos">Cerrar</button>
        </div>
        <div className="yd-guide-content">
          <div className="yd-guide-intro"><strong>Importante:</strong> Yom Dental es una herramienta de apoyo educativo y de organización de mediciones. No es un dispositivo médico validado y no sustituye la valoración, diagnóstico ni criterio de un profesional de la salud.</div>
          <h3>1. Términos de uso</h3>
          <h4>Aceptación y alcance</h4><p>Al acceder o utilizar Yom Dental · Análisis Dentales aceptas estas condiciones. Si no estás de acuerdo, deja de utilizar la aplicación. Estas condiciones se aplican a la versión web de prueba y pueden actualizarse.</p>
          <h4>Uso permitido y responsabilidad profesional</h4><p>La aplicación permite organizar estudios odontológicos, colocar puntos, registrar mediciones, consultar material educativo y generar informes. El usuario debe comprobar la calidad y orientación de las imágenes, la ubicación de los puntos, la calibración, las unidades, las referencias y todos los resultados antes de utilizarlos.</p>
          <p>Los resultados pueden ser incompletos, aproximados o contener errores. No deben utilizarse de forma aislada para tomar decisiones clínicas, indicar tratamientos ni emitir diagnósticos. La decisión corresponde al profesional autorizado que evalúa al paciente.</p>
          <h4>Imágenes, datos y uso prohibido</h4><p>Solo carga imágenes y datos cuyo uso estés autorizado a realizar. En esta versión pública de prueba utiliza datos ficticios o debidamente desidentificados. No intentes acceder a información ajena, interferir con el servicio, vulnerar derechos de terceros ni presentar resultados automáticos como diagnósticos o validaciones profesionales.</p>
          <h4>Disponibilidad y propiedad intelectual</h4><p>La aplicación se ofrece en modalidad de prueba, puede cambiar o interrumpirse y no garantiza disponibilidad continua, conservación de archivos, exactitud ni aptitud para un propósito particular. Los nombres, logotipos, diseños y materiales de Yom Dental pertenecen a sus respectivos titulares. El uso de la aplicación no transfiere derechos sobre ellos.</p>
          <h3>2. Aviso de privacidad</h3>
          <h4>Responsable y contacto</h4><p>Proyecto: Yom Dental · Análisis Dentales. Contacto para dudas, comentarios o solicitudes relacionadas con esta versión: <a href="mailto:yomdental@gmail.com">yomdental@gmail.com</a>. El domicilio y la identidad legal completa de la persona responsable deberán incorporarse antes de iniciar un tratamiento de datos personales en producción.</p>
          <h4>Información que puede procesarse</h4><p>Según las funciones utilizadas, puedes seleccionar imágenes odontológicas o radiográficas, puntos anatómicos, mediciones, observaciones, datos escritos en informes y archivos exportados. La aplicación puede guardar preferencias de interfaz en el navegador. No incluyas nombres, teléfonos, direcciones, números de expediente ni otros identificadores de pacientes en esta versión de prueba.</p>
          <h4>Finalidad y transmisión</h4><p>La información se utiliza para ejecutar las funciones que solicitas, mostrar cálculos y generar archivos. La versión web se entrega mediante servicios de alojamiento web. Los archivos que descargues o guardes quedan sujetos a la ubicación y seguridad del dispositivo. No se debe asumir que la información está cifrada, respaldada o sincronizada de forma segura.</p>
          <h4>Datos sensibles y menores</h4><p>La información de salud y las imágenes que permitan identificar a una persona pueden ser datos personales sensibles. No introduzcas datos identificables de pacientes ni información de menores en la versión pública de prueba. Para un uso autorizado, la institución o responsable debe determinar la base legal, obtener los consentimientos aplicables y establecer controles adecuados.</p>
          <h4>Conservación, seguridad y derechos</h4><p>Los archivos exportados deben ser gestionados por quien los descarga. Esta versión no garantiza recuperación, eliminación remota, cifrado de extremo a extremo ni un sistema de expediente clínico. Para solicitudes de privacidad, escribe a yomdental@gmail.com e indica el motivo sin incluir datos clínicos sensibles en el mensaje.</p>
          <h3>3. Limitaciones y cambios</h3><p>La aplicación y este texto se proporcionan “tal cual” para una versión de prueba. No se excluyen derechos ni responsabilidades que la legislación aplicable no permita excluir. Las políticas pueden modificarse; la fecha de actualización que aparece al inicio identifica la versión publicada.</p>
          <div className="yd-guide-caution"><strong>Antes de usar con pacientes reales:</strong> se requiere completar la identificación y domicilio legal de la persona responsable, revisar este aviso conforme a la legislación mexicana vigente, definir conservación y eliminación, implementar controles de seguridad y validar clínicamente los algoritmos y referencias. Este documento es informativo y no constituye asesoría jurídica.</div>
          <p><a href="https://github.com/yomismtz/Yom_Dental_Analisis_Dentales/blob/fix/audit-stabilization-2026-12/docs/TERMINOS_DE_USO.md" target="_blank" rel="noreferrer">Consultar términos completos en GitHub</a> · <a href="https://github.com/yomismtz/Yom_Dental_Analisis_Dentales/blob/fix/audit-stabilization-2026-12/docs/AVISO_DE_PRIVACIDAD.md" target="_blank" rel="noreferrer">Consultar aviso de privacidad</a></p>
        </div>
      </section>
    </div>
  );
}
